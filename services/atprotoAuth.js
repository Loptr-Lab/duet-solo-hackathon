const crypto = require('crypto');
const { Agent } = require('@atproto/api');
const { JoseKey } = require('@atproto/jwk-jose');
const { NodeOAuthClient } = require('@atproto/oauth-client-node');
const { createDomainVerifier } = require('./domainVerification.js');
const { createInvitationService } = require('./invitations.js');

const SESSION_COOKIE = 'duet_at_session';
const FLOW_COOKIE = '__Host-duet_at_flow';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;
const STATE_TTL_MS = 1000 * 60 * 60;

function baseUrlFromEnv() {
  const value = process.env.ATPROTO_BASE_URL;
  if (!value) throw new Error('ATPROTO_BASE_URL is required for AT Protocol OAuth');
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.origin + '/' !== url.href) {
    throw new Error('ATPROTO_BASE_URL must be an HTTPS origin');
  }
  return url.origin;
}

function parseCookie(header, name) {
  if (!header) return null;
  const match = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  const value = match?.slice(name.length + 1);
  return value && /^[a-zA-Z0-9_-]{43}$/.test(value) ? value : null;
}

function appendSetCookie(res, value) {
  const current = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', current ? [...current, value] : [value]);
}

function setSessionCookie(res, token) {
  appendSetCookie(res, `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL_MS / 1000}`);
}

function clearSessionCookie(res) {
  appendSetCookie(res, `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}

function browserKey(sessionId) {
  return `browser_${crypto.createHash('sha256').update(sessionId).digest('hex')}`;
}

function setFlowCookie(res, token, maxAge) {
  appendSetCookie(res, `${FLOW_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`);
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required for production AT Protocol OAuth`);
  return value;
}

async function createAtprotoAuth({ store }) {
  const baseUrl = baseUrlFromEnv();
  const privateKey = requireEnv('ATPROTO_OAUTH_PRIVATE_KEY');
  const keyset = [await JoseKey.fromImportable(privateKey, process.env.ATPROTO_OAUTH_KEY_ID || 'duet-key-1')];
  const domainVerifier = createDomainVerifier(store);
  const invitations = createInvitationService(store);

  const stateStore = {
    async set(key, value) {
      store.set(`state_${key}`, { value, expiresAt: Date.now() + STATE_TTL_MS });
    },
    async get(key) {
      return store.get(`state_${key}`)?.value;
    },
    async del(key) {
      store.delete(`state_${key}`);
    },
  };
  const sessionStore = {
    async set(did, session) {
      store.set(`oauth_${did}`, { session, expiresAt: Date.now() + SESSION_TTL_MS });
    },
    async get(did) {
      return store.get(`oauth_${did}`)?.session;
    },
    async del(did) {
      store.delete(`oauth_${did}`);
    },
  };

  const client = new NodeOAuthClient({
    clientMetadata: {
      client_id: `${baseUrl}/client-metadata.json`,
      client_name: 'Duet: Solo',
      client_uri: baseUrl,
      redirect_uris: [`${baseUrl}/auth/atproto/callback`],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      scope: 'atproto transition:email',
      application_type: 'web',
      token_endpoint_auth_method: 'private_key_jwt',
      token_endpoint_auth_signing_alg: 'ES256',
      dpop_bound_access_tokens: true,
      jwks_uri: `${baseUrl}/jwks.json`,
    },
    keyset,
    stateStore,
    sessionStore,
  });

  async function getIdentity(sessionId) {
    if (!sessionId) return null;
    const data = store.get(browserKey(sessionId));
    if (!data || !store.get(`oauth_${data.did}`)) return null;
    const session = await client.restore(data.did);
    if (!session) return null;
    const profile = store.get(`profile_${data.did}`);
    const verified = profile ? { status: 'VERIFIED PROFILE', methods: profile.methods } : null;
    return { did: data.did, session, verified };
  }

  function saveVerifiedProfile(did, method, patch) {
    return store.update(`profile_${did}`, existing => ({
      ...existing, did, ...patch,
      methods: [...new Set([...(existing?.methods || []), method])],
      updatedAt: Date.now(),
    }));
  }

  function attachIdentity(req, res, did) {
    const sessionId = crypto.randomBytes(32).toString('base64url');
    const previous = parseCookie(req.headers.cookie, SESSION_COOKIE);
    store.set(browserKey(sessionId), { did, expiresAt: Date.now() + SESSION_TTL_MS });
    if (previous) store.delete(browserKey(previous));
    setSessionCookie(res, sessionId);
  }

  async function beginAuthorization(res, identity, emailDid = null) {
    const nonce = crypto.randomBytes(32).toString('base64url');
    const state = JSON.stringify({ nonce, emailDid });
    const url = await client.authorize(identity, { state, scope: emailDid ? 'atproto transition:email' : 'atproto' });
    setFlowCookie(res, nonce, STATE_TTL_MS / 1000);
    res.redirect(url);
  }

  async function emailEvidence(session) {
    const agent = new Agent(session);
    const account = await agent.com.atproto.server.getSession();
    return { status: account.data.emailConfirmed ? 'verified' : 'unverified', verifiedAt: account.data.emailConfirmed ? Date.now() : null };
  }

  async function getBrowserIdentity(req) {
    return getIdentity(parseCookie(req.headers.cookie, SESSION_COOKIE));
  }

  function requireVerified(identity) {
    if (!identity?.verified?.status || identity.verified.status !== 'VERIFIED PROFILE') {
      const error = new Error('verified_profile_required');
      error.statusCode = 403;
      throw error;
    }
  }

  function routes(app) {
    app.use('/auth', (_req, res, next) => {
      res.set('Cache-Control', 'no-store');
      res.set('Referrer-Policy', 'no-referrer');
      next();
    });
    app.get('/client-metadata.json', (req, res) => res.json(client.clientMetadata));
    app.get('/jwks.json', (req, res) => res.json(client.jwks));

    app.get('/auth/atproto/login', async (req, res, next) => {
      try {
        const handle = typeof req.query.handle === 'string' ? req.query.handle.trim() : '';
        if (!handle) return res.status(400).json({ error: 'handle_required' });
        if (handle.length > 253 || !/^[a-zA-Z0-9.-]+$/.test(handle)) {
          return res.status(400).json({ error: 'invalid_handle' });
        }
        await beginAuthorization(res, handle);
      } catch (err) { next(err); }
    });

    app.get('/auth/email/start', async (req, res, next) => {
      try {
        const identity = await getBrowserIdentity(req);
        if (!identity) return res.status(401).json({ error: 'authentication_required' });
        await beginAuthorization(res, identity.did, identity.did);
      } catch (err) { next(err); }
    });

    app.get('/auth/domain/start', async (req, res, next) => {
      try {
        const identity = await getBrowserIdentity(req);
        if (!identity) return res.status(401).json({ error: 'authentication_required' });
        // Domain verification is itself one of the two verification methods.
        // Do not require an already-verified profile here or the DOMAIN path could
        // never establish the first verified-profile credential.
        const challenge = await domainVerifier.start(identity.did, req.query.domain);
        res.json({ ...challenge, instructions: 'Create this TXT record, then call /auth/domain/verify?domain=YOUR_DOMAIN.' });
      } catch (err) { next(err); }
    });

    app.get('/auth/domain/verify', async (req, res, next) => {
      try {
        const identity = await getBrowserIdentity(req);
        if (!identity) return res.status(401).json({ error: 'authentication_required' });
        const result = await domainVerifier.verify(identity.did, req.query.domain);
        const profile = saveVerifiedProfile(identity.did, 'DOMAIN VERIFIED', { domain: result.domain, domainVerifiedAt: result.verifiedAt });
        res.json({ status: 'VERIFIED PROFILE', methods: profile.methods });
      } catch (err) { next(err); }
    });

    app.get('/auth/atproto/callback', async (req, res) => {
      try {
        const params = new URL(req.originalUrl, baseUrl).searchParams;
        const saved = await stateStore.get(params.get('state'));
        const nonce = parseCookie(req.headers.cookie, FLOW_COOKIE);
        const context = saved?.appState ? JSON.parse(saved.appState) : null;
        if (!nonce || context?.nonce !== nonce) return res.redirect('/signin.html?auth=error');
        setFlowCookie(res, '', 0);
        const { session } = await client.callback(params);
        if (context.emailDid) {
          if (session.did !== context.emailDid) return res.redirect('/signin.html?auth=error');
          const evidence = await emailEvidence(session);
          if (evidence.status === 'verified') {
            saveVerifiedProfile(session.did, 'EMAIL VERIFIED', { emailVerifiedAt: evidence.verifiedAt });
          }
        }
        attachIdentity(req, res, session.did);
        return res.redirect('/signin.html?auth=success');
      } catch {
        return res.redirect('/signin.html?auth=error');
      }
    });

    app.get('/auth/me', async (req, res, next) => {
      try {
        const identity = await getBrowserIdentity(req);
        if (!identity) return res.status(401).json({ authenticated: false });
        const agent = new Agent(identity.session);
        const [account, profile] = await Promise.all([
          agent.com.atproto.server.getSession().catch(() => null),
          agent.getProfile({ actor: identity.did }).catch(() => null),
        ]);
        const invitation = invitations.get(identity.did);
        return res.json({ authenticated: true, did: identity.did, handle: account?.data.handle || profile?.data.handle || null, displayName: profile?.data.displayName || null, verification: identity.verified || { status: 'UNVERIFIED', methods: [] }, invitation: invitation || { status: 'none' } });
      } catch (err) { next(err); }
    });

    app.post('/auth/invitation/request', async (req, res, next) => {
      try {
        const identity = await getBrowserIdentity(req);
        if (!identity) return res.status(401).json({ error: 'authentication_required' });
        requireVerified(identity);
        res.status(201).json(await invitations.request(identity.did));
      } catch (err) { next(err); }
    });

    app.get('/auth/invitation/status', async (req, res, next) => {
      try {
        const identity = await getBrowserIdentity(req);
        if (!identity) return res.status(401).json({ error: 'authentication_required' });
        res.json(await invitations.get(identity.did) || { status: 'none' });
      } catch (err) { next(err); }
    });

    app.post('/auth/invitation/decide', async (req, res, next) => {
      try {
        const identity = await getBrowserIdentity(req);
        if (!identity) return res.status(401).json({ error: 'authentication_required' });
        const approver = process.env.INVITATION_APPROVER_DID;
        if (!approver || identity.did !== approver) return res.status(403).json({ error: 'invitation_approval_forbidden' });
        res.json(await invitations.decide(req.body?.did, req.body?.status, identity.did));
      } catch (err) { next(err); }
    });

    app.post('/auth/logout', async (req, res, next) => {
      try {
        const sessionId = parseCookie(req.headers.cookie, SESSION_COOKIE);
        if (sessionId) store.delete(browserKey(sessionId));
        clearSessionCookie(res);
        res.status(204).end();
      } catch (err) { next(err); }
    });

    app.use('/auth', (err, _req, res, _next) => {
      res.status(err.statusCode === 403 ? 403 : 503).json({ error: 'account_request_failed' });
    });
  }

  return { client, routes, getIdentity, attachIdentity };
}

module.exports = { createAtprotoAuth, SESSION_COOKIE };
