# DUET AT Protocol OAuth — Previous server configuration

## Current deployment boundary

Cloud Run was discontinued after its trial ended. The DUET player site now runs as
static GitHub Pages, and its existing Railway `duet-multiplayer` deployment is a
memory-only multiplayer demo. GitHub Pages cannot host the OAuth routes described
below. The current Railway service has no attached database or persistent volume,
so this prior Firestore-backed OAuth configuration is not active or deployable as
written. Do not provision Cloud Run or treat OAuth as restored from the presence
of this source code or the `/signin.html` status page.

The server-side OAuth implementation can be reconsidered on an already-approved
backend only after durable private state storage, the OAuth signing key, public
HTTPS metadata/callback routing, required database access, and the consent and
session controls below are available and tested. AT Protocol authentication must
remain separate from PIXIE game help, match-seat identity, public posting, and
player-owned game-record saving. No credentials or account identity are passed to
PIXIE. Guest gameplay remains available.

This is the deployment checklist for DUET account sign-in and the separate controlled Weaver participation system.

## Player sign-in entry and current evidence

The game navigation links to `/signin.html`. The page checks `/auth/me`, presents a handle form only when the OAuth route is available, and reports unavailable on HTTP 404. Successful OAuth returns to `/signin.html?auth=success`; players can return to DUET or sign out there. Guest gameplay does not require sign-in. This adds an account entry point, not player-PDS game saving or identity-to-seat binding.

On October 5, 2026 around 08:28 America/Chicago, the production browser returned `Cannot GET /auth/me`. This establishes that the inspected serving revision did not expose that route; the exact configuration or initialization failure was not determined. Do not call sign-in live from a navigation link alone.

If `/auth/me` is still missing after deployment, privately verify the required origin and secret references below, Firestore access, and startup logs for `AT Protocol OAuth BFF enabled.` or the recorded initialization failure. Preserve existing service configuration; never paste secret values into chat or use a partial environment overwrite. Only after routes are available should a designated tester exercise OAuth and sign-out. The sign-in scope remains `atproto`; player game records need a separate collection-scoped implementation.

## Canonical public origin

The previous proposed OAuth origin was:

`https://duet.loptrlab.com`

The earlier deployment expected both values to match that origin, with no trailing slash:

```text
PUBLIC_URL=https://duet.loptrlab.com
ATPROTO_BASE_URL=https://duet.loptrlab.com
```

The former Cloud Run service URL was an infrastructure endpoint. It is discontinued and must not be used as the public OAuth client origin.

## Required production secrets / configuration

These values are not configured for the current deployment. If a server backend is approved later, keep them in that service's secret manager; do not commit values to GitHub.

```text
ATPROTO_OAUTH_PRIVATE_KEY=<confidential ES256 private key material>
ATPROTO_OAUTH_KEY_ID=duet-key-1
INVITATION_APPROVER_DID=<DID of the human who may approve invitations>
```

The previous OAuth client was configured to publish public client metadata at:

`https://duet.loptrlab.com/client-metadata.json`

and its public JWKS at:

`https://duet.loptrlab.com/jwks.json`

The OAuth callback is:

`https://duet.loptrlab.com/auth/atproto/callback`

## Firestore

The prior implementation used the existing Google Cloud project configured for Duet:

```text
GOOGLE_CLOUD_PROJECT=adept-crossing-106819
```

The former server identity required Firestore access. The current Railway demo has no attached database or persistent volume. No database credentials belong in the repository.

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

Do not describe production OAuth as live until all of these have been tested against `https://duet.loptrlab.com`:

- `/client-metadata.json` returns HTTP 200 JSON.
- `/jwks.json` returns HTTP 200 JSON.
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
