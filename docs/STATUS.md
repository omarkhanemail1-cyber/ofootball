# Current stage — Day 1 (Nov 24, 2026)
Repository and roadmap exist. Existing index.html and src/game.js contain a browser-based 2D football prototype, menu, league data, kits, lineup UI and match logic. Recent commits mention throw-ins and deferred offside enforcement. These features have not been runtime verified in this handoff.
New modular economy and standings helpers are isolated starter code; not integrated into gameplay. Folder READMEs describe future work, not finished features.
Next: verify hosting/backups, run existing prototype and document bugs; then Day 2 home screen. All 30 roadmap checkboxes remain unchecked pending acceptance. 3D, multiplayer and production services are not confirmed implemented.

## Day 2 — Nov 25
Dashboard refresh and direct World Cup entry committed. Fixed missing home actions selector, tournament duration mismatch and random opponent interference. Browser acceptance and deployment pending. Next: test navigation and match completion, then Day 3 stadium.

Day 2 static checks passed: unique IDs, screen targets, World Cup binding, duration guards and removed soundtrack. Restored intro actions mount. Live site DNS unavailable from test environment; browser interaction testing remains pending. Build 2026.11.25.2.

- Day 2 build 2026.11.25.3: added global club search, session favourites, completed-match history (50 recent), streaks, in-app notices, quick Barcelona–Real Madrid setup, keyboard guide and roadmap tracker. src/home-extras.js loads after world-cup.js. Syntax and static ID checks passed; browser and deployment verification pending. Session data resets on reload; controller and account support remain planned.

- Build 2026.11.25.5: optional midnight menu theme, five session achievements, goals/conceded/clean sheets/win rate statistics and prototype kit preview. No rewards or images added. Syntax and static ID checks passed; runtime and deployment pending.

- Build 2026.11.25.6: custom cross-league fixture, random match, club rematch, recent five-match form, personal records, session challenges, database counts and searchable move guide. Session only, no rewards. Syntax and static ID checks passed; browser and deployment pending.

- Build 2026.11.25.7: match-tools.js adds pitch colors, weather overlays, arena styles, scoreboard styles, low effects, fullscreen, accessibility, goal messages, ceremonial coin toss, halftime stats, result summary and pause controls. Syntax checked; browser verification pending. Remaining requested extras: boot color, captain, man of match, penalty shootout, goalkeeper/free-kick/passing training, custom tournaments, league table, international friendlies, flags, countdown and custom keyboard controls. Keep on roadmap until implemented and tested.

- Builds .8–.9: international friendly setup, flags, captain and boot styling, session standings, direction guessing drills, tournament draw, team award, timed kickoff and configurable movement letters. Individual awards, playable custom tournaments, realistic drills, full action remapping and browser testing remain pending.

## End of Day 2 — 2026-11-25
Owner ended development for today. Approved gameplay preview merged to main; live deployment not independently verified. Birthday setup remains on day2-age-selector preview, pending approval/merge. Big Five fusion and seasonal card proposals saved in IDEAS.md. Resume Day 3 on Nov 26: inspect latest main and preview, prioritize 3D stadium, pitch scale, lighting, tracking camera and initial animations; preserve existing gameplay. No background development. Day 3 completion depends on testing.

Day 2 reopened at owner request: mobile pitch overlay committed on day2-mobile-controls; syntax and remote verification passed, phone testing and live merge pending. Day 3 remains 3D stadium/camera.


Nov 25: Owner approved bonus clubhouse release; PR #4 merged into main (88431d5105f1997dfeeb9ea1870a960e384f2714). Main index verified loading bonus script. Syntax checked; browser and Cloudflare deployment unverified. Local profiles/statistics, preset nicknames, clubhouse themes, draft feedback; existing countdown preserved. Day 3 training fixes remain pending.


Nov 25: Owner approved NEW ERA home menu; PR #5 merged into main at 336e7977c522dea962a9e8063212d7f0057d090a. Main index verified. Six colorful category buttons from Explore downward, original upper dashboard colors, 15 lightweight prototypes. Browser and Cloudflare deployment unverified. Day 3 training fixes and 3D foundation remain next.


Nov 25: Owner approved separate full-width Matchday Extras and Quick Access tiles below Explore. PR #6 merged at 49af8817d33485bbc2b5db2d832c5d5be36b4928; main script verified. Syntax passed; browser and Cloudflare deployment unverified. No gameplay/economy changes.


Day 3 Nov 26 preview: day3-stadium-training adds 105:68 pitch rendering, five-times visible world area zoom (sqrt(5) linear scale), ball-follow camera, shaded DOM players and stadium surround, varied marking/support, separate swipe/keyboard penalty shootout and playable cone course with custom cone layouts, checkpoints, collision count and timer. Syntax and remote source verified; browser, touch, deployment and gameplay acceptance not tested. This is 2.5D, not true 3D; world physics remain normalized, full 3D and animation work outstanding. No merge to main. Birthday remains Day 30; navigation preview separate.

- Nov 28 Day 5 preview: 13 additional club and three national provisional starting XI records, game-assigned numbers, estimated attributes, kit metadata and 3D sponsor/manufacturer text with original crest-style marks. Official accuracy, substitutes, browser tests and deployment pending; not complete.


## Day 5 — Final Batch A preview
Crowd animation, synthesized opt-in ambience, penalty and corner cameras, player labels and original crest variants committed. Source snapshot refreshed. Changed JavaScript parsed successfully; browser acceptance pending. Current-season official squads, numbers, sponsors and licensed crest/kit accuracy remain unverified. Batch B and production deployment not included.


## Nov 29 — Day 6 extra polish
Owner reported previous gameplay build passed their playtest. Preview branch day6-extra-polish adds lane-aware passing, recent reverse-pass penalty and goal-line clipped keeper collision. Remote source verified; new changes have not been runtime tested. Cloudflare project visibility remains unresolved. Other requested extras remain open.

## Master development plan
- Task 1 has a loose-ball recovery update on the preview branch. Browser acceptance is pending.
- Task 2 has a goal celebration and restart update on the preview branch. Browser acceptance is pending.
- Chromium engine checks passed for both-team loose-ball recovery and a single goal-to-kickoff restart. Whole-match keyboard and touch playtests are pending.
- Task 3 has a goalkeeper contact and animation update on the preview branch. The target save rate remains unverified.
- Task 4 has a defensive pressure update on the preview branch. Shot blocking and full tactical verification remain open.
- Task 5 has a central kickoff release guard. Complete keyboard and touchscreen match acceptance remains open.
- Task 6 has an explicit kickoff-pass update on the preview branch.
- Targeted Chromium checks also exercised an outfield block, a keeper save without a goal, and home kickoff using J and the emulated touchscreen Pass button. Complete matches and physical touchscreen devices remain unverified.

## Seven-day schedule • Day 1 review

Source updates for master tasks 1–14 are on `master-plan-preview`. Day 1 is open.

- **1–6:** Targeted Chromium checks covered loose-ball recovery, goal restart, keeper contact, an outfield block and keyboard/emulated-touch kickoff. The proposed goalkeeper save rate, physical-device controls and complete matches still need validation.
- **7–8:** Celebration poses keep players at their match positions. Unprofiled 3D players now use all four short hairstyles. Visual playtesting remains open.
- **9–10:** Chromium verified the halftime statistics overlay, gameplay lock, preserved clock and away kickoff pass. Switching attacking directions remains open.
- **11–13:** The match records challenge facts for disciplinary reviews. Chromium verified penalty positioning and shot release, then separately verified pass-time offside, first-touch review and the indirect restart. Full incident coverage and penalty outcomes still need testing. Offside coverage beyond the targeted receiver remains open.
- **14:** Chromium verified a bench-eligible substitution into a selected starting slot. Competition-specific limits, per-player statistics across substitutions and full entry and exit animations remain open.


## Dec 9 — Day 16 batch 1
M1–M4 source changes committed in 6a803a41e989674104a072a1606042e959bc778e: loose-ball recovery, goal restart state cleanup, goalkeeper reaction and probability tuning, defensive pressing and cover. Owner requested gameplay testing deferred. Runtime and save-rate calibration unverified; roadmap acceptance boxes remain open.


## Dec 9 — Day 16 batch 2
M5–M7 and E11: protected action entry points, explicit kickoff pass, celebration input cleanup and prioritized match notices committed in 4c0161e1ea444d601ab80b3366b43b9c2376788c. Gameplay verification deferred by owner. Next batch: E26, E41, E56, E71. Owner shorthand 'do it' means execute next batch.


## Dec 9 — Day 16 batch 3
E26/E41/E56/E71: device-local personal records, expanded national flag display, NEW ERA source audit and explicit preview labels, standalone penalty power slider affecting accuracy and saves. Source audit found text-only tunnel, virtual ticket, formation preview, randomized drill and draw-only bracket; not full gameplay modes. Gameplay testing deferred. Game commit 3874615a9b3c98a30c2f7022f3746bde81a8c98f. No cloud records claimed.


## Dec 9 — Day 16 batch 4 incremental update
E86: contrast-aware fallback away palette for teams lacking dedicated kit data; existing dedicated kits preserved. JavaScript syntax check passed and source commit 6f9cb4c832a98e7c520f17aee8ea1959881329d3 verified. Official kit accuracy and visual acceptance remain open. E101 visual verification and E116/E131 economy integration remain open; no transfer prices changed.


## Dec 9 — Day 16 economy guide
E116/E131: imported existing src/systems/economy.mjs into index.html and connected rating selection to approved transfer prices and match reward schedule. Commit db284944ce6601df79a684aa9f6f9403a92ff494 verified. Syntax checked; browser acceptance, wallet settlement and E101 hairstyle visual testing remain open. No prices or rewards changed.

## Day 19 Session 1 — Dec 13 verification
561ab92 and 87ad532 restored keeper positioning and defensive assignments after camera initialization. Node syntax and four foundation tests passed. Chromium passed targeted checks for M1 loose recovery, M2 conceding restart, M3 keeper tracking, M4 unique marking and reassignment, M5 countdown guards, M6 J and touch Pass, M7 duplicate goal protection and celebration exit, E11 notice priority, E26 one persisted win and E41 Brazil/Japan labels.
Run python -m http.server 8081 from the root, then python tests/session1.py with Python Playwright and system Chromium. The test hides the welcome overlay and advances countdown deadlines. Three.js CDN certificate validation failed, so only classic gameplay was exercised. Full matches, 3D visuals, physical touch devices and tactical balance remain open.

## Day 19 Session 2 — Dec 13
57087f9 and df11099. Run python -m http.server 8081, then python tests/session1.py and python tests/session2.py with Playwright and system Chromium. Run node --test tests/*.test.mjs (7 passing).
- E56 six NEW ERA categories opened with content. The existing prototype limits in the Dec 9 audit still apply.
- E71 deterministic shootout checks distinguished 10% and 72% power. E86 checked CSS colors across league and national palettes and preserved dedicated national kits. Official accuracy remains unverified.
- E101 inspected four rendered styles in /tmp/hairstyles.png generated by Session 2. E161 verified higher attacking intensity and changed crowd transforms. Three.js now loads locally. Classic regression passed. An additional 3D run passed with extended waits on software WebGL after a three-second kickoff timeout. Physical devices and full-length match performance remain open.
- E116 local match rewards persisted once per result (500/200/0). E131 verified 90–94 prices in UI and module. No online wallet. E146 verified Arsenal and starting XI persistence across reload.
- E176/E191 policy tests passed for private defaults and exact preset IDs. No online backend exists. Keep messaging disabled pending server integration, parental controls and end-to-end safety tests.

## Day 19 tasks 21–50 — combined run, Dec 13

Code fc56959 and 5ba41fc, tests 1d67b39. 25 items passed the scoped checks below. All 12 Node tests passed, along with session1.py, session2.py, day19.py, touch.py and full_match.py. See TESTING.md for reproduction. The live-clock classic match finished 0–0 at 180 seconds with halftime and one recorded result. Controlled scenarios exercised goals and discipline separately.

- E221, E117, E222 — Club Hub → Football Universe. Create a local country with a generated squad and colours, select 2–16 teams, play home sides in a single round robin. Tested every schedule size, a completed two-team season, reload and separate session standings.
- E236, E237 — tested evasive carrying under defensive pressure and short triangular support. Tactical balance remains subjective.
- E251, E252, M14 — completed passes feed assists, confirmed goals count once, replacements do not inherit awards and outgoing players remain eligible. Tested a VAR-confirmed goal, substitute and full-time award display.
- E281, E12, E27, E42, E57 — live practice scoreboard, Barcelona–Madrid kit setup, session progress, captain identity and Extras tile passed Chromium checks.
- E72, E87, E132, E147, E162 — tested three penalty directions, best primary shirt contrast across rotating opponents, approved 95–99 prices, cosmetic stadium settings and final-minute close-match notice. Stadium choices cost nothing. Kit check compares primary brightness only.
- E102, M8, M9, M10, M11, M12, M13 — halftime input and clock lock, four WebGL hairstyles, score preservation, away restart, review delay, penalty timing, level and advanced offside positions and indirect free kick passed. These checks do not certify every referee decision.

### Five open acceptance items

- E206 standard Gamepad API mapping and disconnect passed simulation. Physical controller compatibility unverified.
- E266 no physical phone attached. Emulated touchscreen taps passed at 844×390 after rotation and 740×360.
- E177/E192 deny verification codes, unknown phrases, timeouts, missing dependencies and service failures in isolated tests. Messaging remains disabled. No multiplayer backend exists to enforce or test delivery.
- E207 date validity passed leap-year and future-date tests. Birthday selector remains optional under Settings & Support at /?birthday-preview per release deferral. No dates saved.

## Day 20 and five Day 19 carryovers — Dec 14

48 of 55 passed their scoped checks. 46 are Day 20 items. E177 and E192 carried over and passed at the HTTP service boundary. Prior Session 1 and 2 acceptance was outside this set. Code commits 229023f and ddc2fa0. All 19 Node tests passed. Eight Chromium suites passed, including a live-clock classic 0–1 match at 180 seconds. See TESTING.md for coverage and limitations.

| Items | What was checked |
|---|---|
| E13, E28, E58, E14, E29, E15, E45 | Keyboard guide, dynamic team counts, Quick Access controls, 596-item roadmap, move search, Midnight theme and five attempts independent of the full shootout |
| E282, E73, E74, E224, E253, E254 | Practice save counter, match dive, editable cone layout, mannequin meshes, shot blocks and save awards |
| E43, E88, E148, E163, E268, E59, E89, E149, E209, E269, E30 | WebGL boots, crowd, home strips, walkout, nets, 3D scene, audio opt-in, shield initials, stadium plan, flags and pitch tones |
| E103, E104, E238, E239, E44 | Interval clock preservation, away restart, overload targets, compact block and session standings |
| E118, E119, E133, E134, E223 | Local coin and token balances, single-currency purchases, playable Legends XI and historical Barcelona matches. Historical starters use estimated ratings and positional shirt numbers. No new rewards or token grants. |
| M15, M16, M17, M18, M19, M20, M21, E164 | Full-time report, sampled match highlights, visible playback duration, countdown, fullscreen, rotation gate in emulation, OSN match presentation and per-clip trim. Edits last for the viewing session. |
| E177, E192, E178, E179 | Actual local HTTP route rejects verification codes, phone numbers, addresses and all non-preset input. Policy tests deny errors, timeouts and missing permissions. Test provider keys and delivery sink only. |
| E194, E208 | Top ten on-device results contain numbers only. Closing the date preview clears it and no date is stored in either browser storage area. |

### Seven open items

- E206 physical controller, E266 physical phone and E267 Windows keyboard. Linux simulation, Chromium touch and keyboard tests passed. No physical devices or Windows session were attached.
- E283 Google and E284 Apple. The server and guest-compatible UI are implemented. Local signed fixtures passed. Live sign-in requires owner-managed provider credentials and HTTPS callbacks. No service deployed.
- E193 preset phrases. UI and route tested with a local delivery fixture. No live authorized multiplayer pairing or transport exists. Sending stays disabled by default.
- E207 valid dates. Calendar tests passed. Birthday selection remains behind /?birthday-preview in Settings & Support under the original release deferral.

### Stadium design

Club Hub → Stadium builder gives a plan view of the seating bowl, lighting and canopy around the fixed pitch. The preview can be reset without altering the active stadium. Apply saves colours and the existing upgrade choice locally and updates the live meshes. No capacity, cost, match physics or currency changes.

## Seven-item follow-up — Dec 14

E267 passed in [Windows Chrome on GitHub Actions](https://github.com/omarkhanemail1-cyber/ofootball/actions/runs/49201472079), Chrome 158.0.8127.108. Commit 62dc7b0 checked countdown, passing, combined movement, sprint, blur cleanup, fullscreen exit and shooting.

E193 passed scoped local delivery in 00dfd5b. Two authenticated test players exchanged preset phrases over HTTP with locally signed identity fixtures. Browser controls passed against local responses. Tests checked outsider denial, permission revocation, expiry, rate limiting and roster failures. No public service was enabled. Live use still depends on verified accounts and a trusted match host. All 21 Node tests passed.

Five remain open. E207 is implemented on day30-calendar-preview at 15f929e. DD/YYYY/MM options start at 1950, cap at today and clear invalid selections. Calendar unit tests and both Day 19 and Day 20 browser checks passed there. Keep the release separate until Day 30 per the owner decision. E206 and E266 require a physical controller and phone. E283 and E284 need the providers' registered HTTPS callbacks and live credentials. The current Linux workspace has none of those devices or provider configuration. GitHub denied access to repository secret metadata.

## Dec 14 — 51 of 55 verified
E207 passed on the default page. The request to add all five supersedes the preview deferral. All 21 Node tests and Chromium day19.py, day20.py and touch.py passed. The small landscape test now waits for controls to stabilize before placing two fingers. E206 and E266 passed simulated disconnect and emulated rotation checks but need a physical controller and phone. E283 and E284 passed local callback tests with signed fixtures. Live Google and Apple checks require a hosted accounts server, registered HTTPS callbacks and credentials. GitHub Pages serves only static files.

## Day 21 release — d8bd4f5
48 of 50 roadmap items passed scoped checks, plus the requested pitch. Four previous acceptance checks carry over. Total 49 of 55 verified within the scope below.

- GitHub Pages build 49439482173 succeeded. Verified published index, game, stadium, account UI and both new modules byte for byte over HTTPS. The Day 21 Chromium smoke test passed on Pages with certificate validation disabled only for that disposable browser context after its local trust error. Normal HTTPS downloads validated independently. Restored a clean GitHub clone and reran all 24 Node tests.
- E60, E61, E62, E75–77, E90–92, E105, E106, E225, E240, E270, E271, E31, E32 and E151 cover the proportional 120 m field, 3D cameras and labels, cone practice, sides, cards, walls, outlets, bench materials, ball return, weather, arena lighting and opening tunnel. day20_render.py, day19.py, day20_match.py and day21 suites passed. The larger pitch uses the existing normalized match coordinates. It is outside international competition length limits.
- M22–28, E16, E17, E46, E47, E120, E121, E135, E136, E150, E165, E166, E195, E196, E210, E211, E226, E241, E255 and E256 cover the HUD, first three matches, goals, awards, local rewards, celebration selection, sponsor progress, street court, academy, tactics, closest-rated CPU opposition and manual score preparation. day21.py, day21_extra.py and day21_hud.py passed, including native fullscreen exit, emulated touch pause and the Big Five reward after reload. No cross-device matchmaking or cloud saves are implied.
- E1 and E2 cover hosting and GitHub recovery. E180 and E181 use a preset allowlist. Account tests reject private requests and scam links. day20.py, phrases.py and touch.py passed locally.
- E206 and E266 still need physical hardware. E283–286 require live Google, Apple, Facebook and professional Instagram app configuration and an HTTPS account service. All four callback paths passed fixtures only. Pages serves the client. Public messaging remains unavailable without a trusted match host.

## Supabase follow-up
Pages run 49444540092 deployed bfff7cc. The public game received HTTP 200 from Auth settings and of-instagram. Email controls and the phone/controller test rendered. Google, Apple, Facebook and professional Instagram all reported setup pending. No external account was created or authenticated. The disposable Chromium context allowed the workspace certificate, with a separate HTTPS source comparison. All 25 Node tests, cloud_account.py and phrases.py passed. Keep E206, E266 and E283–286 open for live checks. The Instagram session is separate from Supabase Auth and local saves remain on the device.

## Day 22 — implementation and scoped tests
All 50 checklist items were addressed. Checkmarks indicate scoped tests. Live user acceptance is separate. The earlier E206, E266 and E283–286 checks remain open.

- M29–35, E18, E19, E33, E48, E78, E107, E122–124, E137–139, E153 and E167–168 cover match minutes, authentication fixtures, records, levels, squad formation, gold scoreboard, individual award, drill completion, penalty outcomes, 500/200/0 rewards, Mystery Match, startup, reminders and weekly goal replay. Previous saves start with zero historical conceded goals and XP. Records retain the latest 30 matches. XP uses 10 per match, 2 per goal and 5 for a win, with 100 XP per level.
- E197, E198, E212, E213 and E49 include a player progression track with team controls, a five-fixture manager season, referee rules scenarios, an editable 48-team draw and a playable knockout tournament. E152, E272–273, E63–64 and E34 cover the 3D win celebration, boards, camera, lighting, animation and reduced effects.
- E93–94, E108–109, E227–228 and E242–243 include defensive lane scoring, reverse-pass penalties, receiver positions for both sides, indirect restarts, touch actions, the Team Plan button and seven-second autopilot. E79 checks distinct shirts, goalkeeper, named XI and numeric ratings. 13 club and three country snapshots use ESPN roster facts. Approximate kits omit unverified sponsors. Exact official kit, rating and current transfer accuracy are unverified.
- E182–183 retain preset-only messaging and normalize suspicious text for rejection. E257 and E287–288 add authenticated, invitation-only fixture comparison. Scores are unranked and client-reported. The 24-hour challenge shares teams and results, with separate CPU matches. No live synchronized opponent is included.
- E3, E4 and E258 cover the owner rule audit, navigation through the logo and the ad-free flow. GitHub remains canonical. No price changes, paid purchases or mandatory ads were added.
- 29 Node tests passed. Day 22 browser suites, cloud_account.py, day19.py, day20.py, day20_render.py, day20_match.py, day21.py, day21_extra.py, day21_hud.py and touch.py passed in Chromium. Controlled scenarios use simulated inputs, provider responses and accelerated matches. PGlite verified separate owners, optimistic save revisions, single-use invitations, challenge admission, score submission and friend removal. Supabase reported three RLS-protected tables and rejected a public-key-only read with HTTP 401. Real email confirmation and the signed-in two-account production flow remain for owner testing.
- GitHub Pages run 49882978434 published 1a5c756. The public day22.py flow passed in a disposable Chromium context with certificate errors ignored for the workspace proxy. Normal certificate-validated HTTPS downloads matched the local index, game, rosters, season and friend modules byte for byte.

## Dec 19, 2026 · Days 23–26

183 of the 200 scheduled entries passed scoped checks. The 17 open items and the test boundaries are listed in [the release audit](DAYS23-26.md). Day totals are 44, 48, 44 and 47. Keep earlier provider and hardware carryovers separate.

GitHub Pages run [50538511843](https://github.com/omarkhanemail1-cyber/ofootball/actions/runs/50538511843) deployed 5651f8d. Certificate-validated downloads matched all 16 changed runtime files byte for byte. The public football26.py smoke test used an isolated Chromium context with certificate errors ignored for the workspace proxy. The public roster, lineup, season, survival, awards, reload, custom club, chemistry and guest checks passed. The test used local browser state without signing in. The Node suite passed 38 tests. The Day 26 private fixture migration is active in Supabase.

## Follow-up · Private clubs and Cloudflare

186/200 scoped checks passed. E261, E290 and E205 now pass at prototype scope. E203 remains open for two real accounts. See DAYS23-26.md for the 14 outstanding checks. The Cloudflare mirror passed football26.py, including the reload checks. The club database migration is deployed. Verified RLS, anonymous function denial, authenticated function access and no authenticated direct reads. Two Chromium contexts passed the local SQL-backed club test. No production player accounts were created or used.

GitHub Pages run 50654290143 deployed 7c9d2a5. The public index, club-live, device-check and matchday files on both hosts matched the repository byte for byte. All 38 Node tests passed.

## Match films · 20 December 2026

Added separate playable [trailer and walkout](../tools/cinema/README.md) with the supplied cover logo, original 3D action, synthesized scores, effects, generic synthetic commentary and English captions. Use the home previews or the Play button on a prepared fixture. A portrait trailer shortcut is on the rotation prompt.

Local verification passed for 38 Node tests, tests/day22.py, native Chromium film controls, preview and prepared match flow, replay, skip, injected media failure, captions, direct trailer route and desktop and small viewport layouts. The offline verifier confirmed 960 and 360 uniformly spaced video frames at 24 fps, with audio and video tracks starting at zero and ending at 40 and 15 seconds respectively. The brief's camera recording was unavailable. Art is stylized and commentary is synthetic. Physical phones, external hardware and creative signoff remain open. No existing roadmap acceptance counts were changed.

## Day 27 · Match centre and audio

The account screen now precedes the 15-second walkout and slides. The ad is a separate file. Guest nicknames, local activity history and game preferences stay on this device. The match centre includes training, preset chat, rule-based coaching, trade quotes, controller help and settings for light, weather, voice and effects. Keep Google disabled until Supabase reports a configured provider.

Browser checks in tests/cinema.py, tests/matchday27.py and tests/studio27.py cover opening layouts, sound playback, goal entry, history, studio modes and tournament progression using controlled scores. All 48 teams have game squads and palettes. Missing lineups use fictional players. Extra time and shootouts are simulations. The studio referee and career modes use scenarios and season choices. Device emulation does not establish hardware compatibility. Drill sharing remains disabled pending safety approval.

## Stadium audio and Day 19 follow-up

Game settings now save separate commentary, effects and crowd volume levels on this browser. Crowd intensity tracks proximity to goal. Effects mute includes the referee and crowd. Menu sounds, the optional broadcast theme and movie audio have separate controls. The Big Five collection uses the shared jackpot rules.

Serve the repository on port 8081. Run `python tests/mix.py` and `python tests/matchday27.py`. The mixer test also passed on GitHub Pages. The deployed game files matched GitHub on both public hosts. Run legacy browser checks via `python tests/after_trailer.py session1`, replacing session1 with session2, day20_match, day21_extra or phrases as needed. That wrapper skips account setup in disposable profiles.

The session2 run verified six categories, penalty strength, valid away colours, four visible hairstyle variants, 90–94 price tiers, saved Arsenal selections and one reward per result. Kit checks verify rendering only. The five-win fixture test verified the one-time jackpot after reload. All 38 Node tests passed. Local practice has three fixed choices and no text entry. HTTP tests rejected password-like strings and enforced private defaults and consent with test identities. Live two-account play and physical controller and phone checks remain open.

The targeted Session 1 checks passed again. Run `python tests/fixture_clock.py` for the full classic match. Automated keyboard inputs played both halves without editing the score or clock. The test run ended 2–5 with exactly one result event and one recorded match. Scores vary.

## Tournament squads and mobile controls

The release adds 20 Japanese, 12 Danish and 12 Swiss clubs. The ten African squads include nine new selections and a Cameroon update. All 48 World Cup squads now use tournament listings instead of relying on fallback names. No team is counted twice as a new selection. ESPN provided the roster facts via the site API under `https://site.api.espn.com/apis/site/v2/sports/soccer/`. Each entry in `src/squads.js` records the endpoint suffix and the competition season. The 2025 Africa Cup of Nations, 2025–26 Swiss season, 2026 World Cup and 2026–27 Japanese and Danish leagues are separate snapshots. The game excludes players with missing, duplicate or unusable shirt numbers and unknown positions. Ratings are game estimates. Kit colors are game designs.

Chromium checked 2,968 player entries and 204 starting lineups in 102 squads. The legacy 110-squad test, tournament test, mobile layouts, simulated touch, standard controller mapping, account fixtures, audio mixer and WebGL checks passed. The Node suite passed 39 tests. Adaptive mode starts on coarse-pointer screens without a saved preference. It reduces shadows and resolution when at least 30 of 90 active frame intervals exceed 40 ms. The match performance panel reports the 95th percentile of frame times. The 3D stadium crowd button uses the shared mixer.

The 21 earlier acceptance items still need independent evidence. Physical devices are required for E206, E266, E51, M43, E99 and E265. Four OAuth providers need provider setup. E203 requires an end-to-end tournament with two authorized live accounts. E356 remains gated on safety approval. E80, E81, E83–85, E260 and E294–296 require more complete registration, kit, rights, attribute or commercial data. Do not count simulated device tests as hardware passes or enable open messaging.

## O FOOTBALL · Overhead kick ad

The standalone 40-second spot features a straight dribble, a closing defender who slips and recovers, a pass out wide, the return cross and an overhead goal. A knee slide, folded arms, a shush, fireworks and a typed invitation to ofootball.pages.dev close the film. New synthesized calls use the original commentary voice. See tools/cinema/README.md for the renderer and audio sources. The walkout and account-first game launch stay unchanged.

## O-Football radio
Settings & Support → Broadcast sound & accessibility → Audio → YouTube Mix ↻ loads the owner’s radio mix on demand. Chromium checked player creation and Stop. Live audio and repeat remain unverified. YouTube controls mix availability and order.

## 40-second game introduction

Opening video frames match the original 15 seconds. The remaining 600 frames
are new. Verified the 960 timestamps, stereo stream duration and captions.
The separate ad was left untouched. Chromium passed first entry, repeat entry,
manual preview, skip and failed-video fallback across desktop and mobile layouts.
The Supabase receipt was applied and tested with a rolled-back first and second
claim. Browser fixtures verified account separation, second-device behavior,
email flow and Google PKCE redirect construction. All 39 Node tests passed.
Google, Apple and Facebook remain disabled in live provider settings. Real
social login is unverified. See BUGS.md for configuration requirements.
## Under the Floodlights

The extended advertisement reuses the existing match animation and adds a rain sequence, overhead replay, cup presentation, original 128 BPM instrumental and continuous match commentary. The MP4, instrumental MP3 and English VTT live under assets/cinema/floodlights. See tools/cinema/README.md for the exact filenames and rebuild steps. The earlier clips and game launch flow are unchanged.

## Background music
Replaced the radio iframe with Quick access Music On/Off. Chromium checked AAC MP4 playback, wraparound, pause and local MP4 selection. The included track is Under the Floodlights. The YouTube radio mix is not bundled.

## Matchday branch · December 21–22

Chromium checks covered a World Cup group save and resume, replay controls with sample positions, the typed formation question, a legend purchase and sale, preservation of a guest's pre-existing wallet, and touch control placement at 844×390, 390×844 and 1024×768. WebGL initialized. The check instruments audio source playback and cannot judge the mix by ear. The sign-in fixture used simulated providers. All 41 Node tests passed, including date boundaries, positions, rating limits, costs and transaction reversal.

Use Matchday shortcuts → AI Coach for local keyword advice and the most recent 30 session results. Trades & values opens a fixed-price exhibition market with a session watchlist and receipts. The two-friend cup under competitions is a two-leg, shared-device mode. The guest option skips progress writes for the wallet, match history, career, circuit, season, transfers and cup. Device settings and the walkout preference can persist. Remote authentication and family controls are separate.

Open work includes real-device controls and voice testing, full tournament recovery tests, live Google OAuth, separate-device head-to-head play with team choice, safe username discovery, supervised messaging, conversational AI coaching and a player-to-player order book. Friend search currently covers private nicknames for existing friends only. Preserve invite, mute, block and report protections. Do not treat local coach responses as AI moderation. Google was disabled in the public provider settings during the initial check.
## Six-track playlist
Header switch defaults to autoplay with gesture retry and remembered Off. Chromium tested all six transitions by seeking near track ends, pause and reload. Original tracks generated by tools/cinema/matchday_music.py.

## Full matchday playlist
Ten new instrumentals bring the running time to 21:26 across 16 tracks. Chromium verified the playback order by seeking near each ending, including Final Whistle back to First Touch, and checked pause and reload. FFmpeg decoded all tracks and measured loudness for playback gain adjustment.

## New matchday soundtrack
15 original instrumentals, 19:30 total. Levels measured from -17.1 to -16.9 LUFS after AAC conversion. Chromium tested all track endings by seeking, wraparound, switch and reload.

## Instagram on both game hosts
Deployed of-instagram v2. Both published origins returned 200 with enabled false. An unrelated origin returned 403. All 40 Node tests passed. The live guest launch test passed on desktop and both phone layouts. Real provider credentials remain outstanding.

## Dec 23, 2026 · Day 30 review

551 of 596 roadmap items checked. 45 remain open, including 18 on Day 30 (Dec 23). This supersedes Dec 21 counts. All 45 Node checks passed. Browser checks covered the three-minute match, guest isolation, coach, market, drills, cards, cups and playlist. See RELEASE_REVIEW.md.

## Competition and coaching follow-up

562 of 596 roadmap items checked. 34 remain open, including 9 on Day 30 (Dec 23). See RELEASE_REVIEW.md for the follow-up evidence and scope. This count supersedes the earlier review.

## Session coach and free draw follow-up

Added numbered match highlights, scorer and card questions, guest career resets and per-opponent Big Five odds. All 54 Node checks and browser checks for guest coaching and all five draws passed. See the release review for scope. The checklist remains at 562 of 596.

## Friends and coach calls

The invitation-to-match flow passed locally with two browser sessions. Voice and typed sales passed with simulated speech. 54 Node tests passed. Live account testing and physical audio acceptance remain open. The roadmap count stays at 562 of 596.
