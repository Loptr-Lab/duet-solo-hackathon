const dns = require('dns').promises;
const crypto = require('crypto');

const CHALLENGE_TTL_MS = 1000 * 60 * 30;

function normalizeDomain(value) {
  const domain = String(value || '').trim().toLowerCase().replace(/\.$/, '');
  if (!domain || domain.length > 253 || domain.includes('/') || domain.includes('@')) return null;
  if (!/^[a-z0-9.-]+$/.test(domain) || domain.startsWith('.') || domain.endsWith('.')) return null;
  return domain;
}

function createDomainVerifier(store) {
  async function start(did, domainInput) {
    const domain = normalizeDomain(domainInput);
    if (!domain) throw new Error('invalid_domain');
    const token = `duet-verify=${crypto.randomBytes(24).toString('hex')}`;
    const host = '_duet-verify';
    const id = crypto.createHash('sha256').update(`${did}:${domain}`).digest('hex');
    const expiresAt = Date.now() + CHALLENGE_TTL_MS;
    store.set(`domain_${id}`, { did, domain, host, token, status: 'pending', createdAt: Date.now(), expiresAt });
    return { domain, recordType: 'TXT', host, value: token, expiresAt };
  }

  async function verify(did, domainInput) {
    const domain = normalizeDomain(domainInput);
    if (!domain) throw new Error('invalid_domain');
    const id = crypto.createHash('sha256').update(`${did}:${domain}`).digest('hex');
    const key = `domain_${id}`;
    const challenge = store.get(key);
    if (!challenge) throw new Error('challenge_not_found');
    if (challenge.did !== did) throw new Error('challenge_not_owned');
    if (Number(challenge.expiresAt) < Date.now()) throw new Error('challenge_expired');

    const records = await dns.resolveTxt(`${challenge.host}.${domain}`);
    const values = records.map((parts) => parts.join(''));
    if (!values.includes(challenge.token)) throw new Error('challenge_not_found_in_dns');

    const verifiedAt = Date.now();
    store.update(key, current => {
      if (current?.status !== 'pending' || current.token !== challenge.token) {
        throw new Error('challenge_no_longer_pending');
      }
      return { ...current, status: 'verified', verifiedAt };
    });
    return { domain, status: 'verified', verifiedAt };
  }

  return { start, verify };
}

module.exports = { createDomainVerifier, normalizeDomain };
