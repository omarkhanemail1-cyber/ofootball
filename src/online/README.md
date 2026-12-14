# Optional account service

The static game stays playable as a guest. Local progress, transfers, dates and leaderboards never enter the account service. No multiplayer chat is enabled.

## Hosting

Run `node scripts/accounts.mjs` with Node 22+ as a separate process. It listens on loopback port 8091 by default. Reverse proxy only `/api/` from the game's HTTPS origin. Use HTTPS, request size limits, rate limits and no query-string, cookie, body or token logging on this route. A static host by itself cannot run the service. Keep secrets in a host secret manager, never in the browser build, Git, test fixtures or support tickets.

Set the following environment variables before starting.

- `OF_ORIGIN` is the exact public HTTPS origin without a trailing slash. `OF_SESSION_SECRET` is a private random value of at least 32 characters. `PORT` is optional.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are the web application's provider credentials. Register `/api/callback/google` at the chosen origin as a redirect URI.
- `APPLE_SERVICE_ID` and `APPLE_CLIENT_SECRET` identify the web service. Verify the domain, configure `/api/callback/apple` as a return URL, and provision a signed Apple client secret. Rotate it before expiry. Apple uses a form POST callback.

Each configured provider appears under My Profile → Sign in and privacy. Unconfigured providers stay unavailable. Check login, cancel, logout and expired sessions on the actual domain before live release. Sign-in verifies identity only. It does not create a public profile. Only a keyed pseudonym, provider and expiry are kept in process memory. Login state lasts five minutes and sessions last one hour. A restart signs everyone out. This implementation is for a single process.

## Messaging boundary

The default server omits messaging dependencies and rejects every send. The test harness supplies trusted permissions, a moderator and an in-memory delivery sink to exercise the server route. A future multiplayer integration must authenticate both participants, bind the recipient to the match, enforce blocks and parental controls, and recheck authorization at delivery. No client may choose its own permission level. Only exact preset identifiers are accepted. Free text, addresses, phone numbers, passwords and verification codes have no accepted representation. Errors and moderation timeout deny delivery. Never log a rejected message.

Use `node --test tests/accounts.test.mjs tests/day19.test.mjs tests/session2.test.mjs` to exercise callbacks, privacy defaults and policy failure. Test identity tokens are locally signed with an ephemeral private key. No provider account or messaging service is contacted.
