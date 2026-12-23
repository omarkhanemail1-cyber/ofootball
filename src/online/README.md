# Optional account service

The static game stays playable as a guest. Local progress, transfers, dates and leaderboards never enter the account service. Live messaging is disabled by default.

## Hosting

Run `node scripts/accounts.mjs` with Node 22+ as a separate process. It listens on loopback port 8091 by default. Reverse proxy only `/api/` from the game's HTTPS origin. Use HTTPS, request size limits, rate limits and no query-string, cookie, body or token logging on this route. A static host by itself cannot run the service. Keep secrets in a host secret manager, never in the browser build, Git, test fixtures or support tickets.

Set the following environment variables before starting.

- `OF_ORIGIN` is the exact public HTTPS origin without a trailing slash. `OF_SESSION_SECRET` is a private random value of at least 32 characters. `PORT` is optional.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are the web application's provider credentials. Register `/api/callback/google` at the chosen origin as a redirect URI.
- `APPLE_SERVICE_ID` and `APPLE_CLIENT_SECRET` identify the web service. Verify the domain, configure `/api/callback/apple` as a return URL, and provision a signed Apple client secret. Rotate it before expiry. Apple uses a form POST callback.

Each configured provider appears under My Profile → Sign in and privacy. Unconfigured providers stay unavailable. Check login, cancel, logout and expired sessions on the actual domain before live release. Sign-in verifies identity only. It does not create a public profile. Only a keyed pseudonym, provider and expiry are kept in process memory. Login state lasts five minutes and sessions last one hour. A restart signs everyone out. This implementation is for a single process.

## Messaging boundary

Without OF_MATCH_ROSTER the server rejects all sends. For private preset delivery, a trusted match server must write a small JSON file outside the public root. Configure OF_MATCH_ROSTER with its absolute path. Do not accept uploaded rosters or store these files in Git. Use a single service instance. Each key is the account HMAC computed by the account service. Each value contains a unique match id in id, the reciprocal account HMAC in opponent, ends as a Unix timestamp in milliseconds, blocked and muted as false, and parentalApproval and presetMessages as true. Only a trusted authority can establish these permissions. Refresh atomically on any change. Keep public delivery off pending live account and safety approval.

The server rechecks both sides at send and receipt. A change of pairing during moderation denies sending. POST /api/preset accepts a single preset ID. POST /api/inbox reads the most recent phrase once, for up to ten seconds. A two-second sender cooldown limits repeated sends. The UI polls only while the profile and phrases panels are open and the document is visible. No match authority is deployed by this repository. No client may choose its own permission level. Only exact preset identifiers are accepted. Free text, addresses, phone numbers, passwords and verification codes have no accepted representation. Errors and moderation timeout deny delivery. Never log a rejected message.

Use `node --test tests/accounts.test.mjs tests/day19.test.mjs tests/session2.test.mjs` to exercise callbacks, privacy defaults and policy failure. Test identity tokens are locally signed with an ephemeral private key. No provider account or messaging service is contacted.

## Optional Meta providers
Configure FACEBOOK_APP_ID and FACEBOOK_APP_SECRET with /api/callback/facebook or INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET with /api/callback/instagram on the registered HTTPS origin. Instagram Login requires an eligible professional account and instagram_business_basic. Facebook uses public_profile. Verify Graph version availability, app approval, callback URLs, consent, cancellation and logout in provider test apps before public use. Local tests use synthetic provider responses only. The service requests an ID, discards access tokens after lookup and uses provider-specific pseudonymous session identities.

## GitHub Pages and Supabase
The published game uses src/ui/cloud-account.mjs. On other hosts the existing same-origin account service takes precedence when available. The public Supabase key is intended for browsers. No database tables or game saves are involved. The app uses tab-scoped storage, PKCE for Supabase callbacks and a separate professional Instagram identity session. Neither grants access to preset messaging.

In Supabase Authentication, set the Site URL and allow the exact redirect https://omarkhanemail1-cyber.github.io/ofootball/ before testing confirmation links and OAuth. Enable Google, Apple and Facebook with credentials from their respective developer apps. Register https://aargjpbariyrboeqalrm.supabase.co/auth/v1/callback with those three providers. Store secrets only in the provider configuration.

Instagram uses a separate OAuth flow. Register both https://omarkhanemail1-cyber.github.io/ofootball/ and https://ofootball.pages.dev/ as Instagram redirect URIs. Configure instagram_business_basic, eligible professional testers and required Meta approvals. Set INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET in Supabase Edge Function secrets. The deployed of-instagram function exchanges the one-use code and validates the user ID with Meta. It signs a one-hour session independent of Supabase Auth users. Signing out removes the token from this tab. It expires server-side after one hour. The function uses OAuth code or signed session validation instead of a pre-existing Supabase JWT. The function maps each allowed origin to its fixed callback and rejects other origins.

Rebuild the vendored SDK with npm ci and npm run build inside scripts/auth-build. The license is assets/vendor/auth.LICENSE. Run node --test tests/*.test.mjs with Node 24 for the TypeScript function fixture. Serve the root on port 8081 and run python tests/cloud_account.py for browser fixtures.

### Stadium entry and OAuth redirects

The live browser returns to its own game directory to keep the PKCE verifier in the
same tab and origin. Allow both https://ofootball.pages.dev/ and
https://omarkhanemail1-cyber.github.io/ofootball/ in Supabase Auth URL Configuration.
Use the Supabase callback above in Google Cloud. Enable Google with its web client ID
and secret in Supabase Auth Providers, then test a real redirect on each host.
Only store credentials in provider settings. The front-end reads provider availability
from Auth settings. A mock OAuth redirect test cannot confirm that a provider is enabled.

Authenticated Supabase users claim their walkout once via of_claim_intro. The only
stored field is the account UUID. Simultaneous inserts are serialized by the primary
key, with ownership enforced by row-level security. Guest and non-Supabase play
use a browser flag. If the server is unreachable, local storage is the fallback.
A first visit while offline may replay on a different device until the claim syncs
on another connected entry. Clearing guest browser data resets local playback.
