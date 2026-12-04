# DUET AT Protocol OAuth

DUET uses the official AT Protocol OAuth client to authorize at the player's
account provider. The server keeps OAuth state, token sessions, browser
sessions, verified profiles and invitation decisions in private SQLite storage.
The browser receives an HTTP-only session cookie. Guest play stays available.

## Serving origins

GitHub Pages serves the player site at `https://duet.loptrlab.com`. From its
sign-in page players can open the Railway account service. Sign-in starts and
finishes on the service origin so its session cookie stays first-party. The
existing Railway memory demo can serve OAuth when explicitly configured.
A live login on that service still needs verification.

## Service configuration

Use Node.js 22.13 or later and a single Node process on the existing Railway
service. Set the following when enabling sign-in:

```text
ATPROTO_BASE_URL=https://duet-multiplayer-production.up.railway.app
DUET_AUTH_DB_PATH=/data/duet-auth.sqlite
ATPROTO_OAUTH_PRIVATE_KEY=<private ES256 JWK>
ATPROTO_OAUTH_KEY_ID=duet-key-1
INVITATION_APPROVER_DID=<DID of the human who may approve invitations>
```

The database path must point to an existing private directory on a persistent
volume. The server creates the database with file mode 0600. Treat the
database and backups as credentials. Keep the signing key in the service's
secret manager and restrict access to the database and backups. Keep the
service origin consistent across `/client-metadata.json`, `/jwks.json` and
`/auth/atproto/callback`.

The SQLite store starts empty. Earlier OAuth sessions and verification or
invitation records are not imported. Existing users need to sign in again.
Any transfer of private records requires a separately authorized migration.

Ordinary account login requests only `atproto`. The Weaver participation flow
may request verified email separately. Login does not bind an identity to a
match, authorize posting or write game records to a player's PDS. PIXIE does
not receive account identity.

## Controlled participation flow

```text
READ
  ↓
EXISTING AT PROTOCOL IDENTITY
  ↓
AUTHENTICATE
  ↓
VERIFY EMAIL AND/OR DOMAIN
  ↓
REQUEST INVITATION
  ↓
HUMAN DECISION
  ↓
INVITED RESPONSE PATH
```

There is no anonymous response path.

A verified profile is an application-level provenance signal. It is not a legal identity, authorship determination, ownership statement, consent, or invitation by itself.

## Domain verification

A participant who chooses domain verification receives a single-use TXT challenge at:

`_duet-verify.<their-domain>`

The challenge expires after 30 minutes. The domain path is allowed to establish the first verified-profile credential; it does not require an already-verified profile.

## Deployment gate

Do not describe production OAuth as live until all of these have been tested on the OAuth service origin from the DUET player entry:

- `/client-metadata.json` returns HTTP 200 JSON.
- `/jwks.json` returns HTTP 200 JSON with public keys only.
- The same service account session is restored after a service restart with the persistent volume attached.
- AT Protocol login completes and returns to `/auth/atproto/callback`.
- The browser receives the secure, HTTP-only `duet_at_session` cookie.
- `/auth/me` returns the authenticated DID.
- Email verification works when the account-email permission is granted and the account reports a confirmed email.
- Domain challenge creation and DNS verification work.
- A verified profile can request an invitation.
- Only the configured approver DID can decide an invitation.
- An approved participant reaches the controlled response path.
- Logout removes the browser session.

Gameplay must remain available when OAuth is not configured.

## Separate actor authentication

`BLUESKY_HANDLE` / `BLUESKY_APP_PASSWORD` in `atprotoPoster.js` are the game’s existing app-actor posting credentials. They are separate from human AT Protocol OAuth and should not be conflated with participant identity or the Original Collaborator pathway.

## Credential hygiene

If a secret has ever been displayed in a screenshot, terminal capture, log, issue, pull request, or other public/shared surface, rotate it before production use. Never paste replacement secrets into GitHub source files or this document.
