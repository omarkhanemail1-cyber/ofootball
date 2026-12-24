# Developer / AI handoff
Start with DEVELOPMENT_PLAN.md and STATUS.md. Existing runnable entry is root index.html with src/game.js (classic browser JavaScript, DOM-based 2D prototype). Preserve it while migrating incrementally. No npm dependency is required for the existing entry. Serve repository root with python -m http.server 8000 and open http://localhost:8000. Inspect actual script tags and existing code before changes. Do not replace working features with placeholders.
## Workflow
1. Clone private repository with authorized access; never share credentials. Read roadmap and status.
2. Create a feature branch for the next incomplete day. Inspect existing code and tests.
3. Implement one milestone, run smoke tests and node --test tests/*.test.mjs, record results.
4. Update STATUS.md and roadmap only after acceptance. Commit and review before merging. Keep GitHub as source of truth.
## Stage gates
Days 1–7: verify hosting and backup, menu navigation, 3D pitch/camera, 22 player models, movement and stamina, ball physics, AI and scoring. Day 3: choose Three.js/WebGL only after testing target devices; migrate rendering independently of simulation.
Days 8–14: test referee decisions, cards, VAR, offsides, restarts, substitutions, separate men's/women's competitions, World Cup country selection, group standings, knockout progression, final and trophy, selectable XI and formations. Prioritize World Cup over historical team selector.
Days 15–21: implement three-currency wallet, exact roadmap rewards and prices, deterministic Big Five collection and one-time jackpot, club customization and store. Prototype uses fictional currency only; no real payments or paid random rewards. Server-authoritative ledger before online release.
Days 22–28: original cinematic and audio, onboarding, replays, notifications, privacy, parental controls and career. Use licensed or original assets; no copied music or unlicensed club logos. Avoid collecting unnecessary personal data.
Days 29–30: multiplayer prototype, controller/device testing, security and performance checks, documented known bugs and release candidate. No promise of commercial-grade completion in 30 days.
## Migration
New ES modules under src/systems are isolated foundations, not wired into legacy game yet. Add modules incrementally; classic game.js globals must remain available to existing inline HTML handlers until those handlers are migrated. Use a separate renderer, fixed-step simulation, input abstraction and data-driven rules. Never expose secrets in browser code. Backend and database are future choices, not installed components.

Day 2: index.html owns the dashboard and ofCupEntry; src/world-cup.js binds that tile and uses matchDuration. Preserve the red theme, settings and trophy placeholder. Runtime acceptance pending.

- Day 2 build 2026.11.25.3: added global club search, session favourites, completed-match history (50 recent), streaks, in-app notices, quick Barcelona–Real Madrid setup, keyboard guide and roadmap tracker. src/home-extras.js loads after world-cup.js. Syntax and static ID checks passed; browser and deployment verification pending. Session data resets on reload; controller and account support remain planned.

- Build 2026.11.25.5: optional midnight menu theme, five session achievements, goals/conceded/clean sheets/win rate statistics and prototype kit preview. No rewards or images added. Syntax and static ID checks passed; runtime and deployment pending.

- Build 2026.11.25.6: custom cross-league fixture, random match, club rematch, recent five-match form, personal records, session challenges, database counts and searchable move guide. Session only, no rewards. Syntax and static ID checks passed; browser and deployment pending.

- Build 2026.11.25.7: match-tools.js adds pitch colors, weather overlays, arena styles, scoreboard styles, low effects, fullscreen, accessibility, goal messages, ceremonial coin toss, halftime stats, result summary and pause controls. Syntax checked; browser verification pending. Remaining requested extras: boot color, captain, man of match, penalty shootout, goalkeeper/free-kick/passing training, custom tournaments, league table, international friendlies, flags, countdown and custom keyboard controls. Keep on roadmap until implemented and tested.

- Builds .8–.9: international friendly setup, flags, captain and boot styling, session standings, direction guessing drills, tournament draw, team award, timed kickoff and configurable movement letters. Individual awards, playable custom tournaments, realistic drills, full action remapping and browser testing remain pending.

- Nov 25: Owner approved 30-feature wishlist and phased roadmap additions in IDEAS.md and docs/DEVELOPMENT_PLAN.md. Original milestones and economy preserved; no new gameplay implementation. Mobile overlay merged into main (9c9b23f2fabe95a87cceeecedbde84c2b6536f30); deployment unverified.


## Nov 25 owner playtest feedback — Day 3 (Nov 26)
Owner reports penalty practice is random button guessing and cone dribbling is not playable. Prioritize fixing both alongside Day 3 stadium foundation: controllable aim/power/direction, goalkeeper saves/dives, playable cone course with movement, collision/checkpoints, timer and completion score. Begin with working gameplay and initial animations; full physics/AI integration remains Days 5–7. Test keyboard and touch; preserve existing modes until replacements work. Owner requested tomorrow, not implementation today. Bonus clubhouse preview remains unmerged and browser/deployment unverified.


Nov 25: Owner approved bonus clubhouse release; PR #4 merged into main (88431d5105f1997dfeeb9ea1870a960e384f2714). Main index verified loading bonus script. Syntax checked; browser and Cloudflare deployment unverified. Local profiles/statistics, preset nicknames, clubhouse themes, draft feedback; existing countdown preserved. Day 3 training fixes remain pending.


Nov 25: Owner requested compact home navigation and 15 bonus features. Preview branch day2-clean-hub adds six mutually exclusive category panels, moves existing details without deleting them, and adds difficulty recommendation, derbies, predictions, IQ question, text tunnel preview, virtual ticket, prototype club comparison, manager profile, formation board, match report, goals, random challenge, daily club, Hall of Fame and sample trophy certificate. Syntax and remote writes verified; browser/deployment unverified; not merged. No pitch/controls/economy changes. Day 3 training fixes remain priority.


Nov 25: Owner approved NEW ERA home menu; PR #5 merged into main at 336e7977c522dea962a9e8063212d7f0057d090a. Main index verified. Six colorful category buttons from Explore downward, original upper dashboard colors, 15 lightweight prototypes. Browser and Cloudflare deployment unverified. Day 3 training fixes and 3D foundation remain next.


Nov 25: Owner approved separate full-width Matchday Extras and Quick Access tiles below Explore. PR #6 merged at 49af8817d33485bbc2b5db2d832c5d5be36b4928; main script verified. Syntax passed; browser and Cloudflare deployment unverified. No gameplay/economy changes.


Nov 25 owner decision: defer birthday selector (DD/YYYY/MM, 1950 through current year, valid dates only, no exact birthday storage) to Day 30 (Dec 23) release testing/integration. Existing implementation is on day2-page-navigation preview, not main; do not merge birthday change early. Preserve existing Day 30 release checks. Navigation preview remains pending separate approval.


Day 3 Nov 26 preview: day3-stadium-training adds 105:68 pitch rendering, five-times visible world area zoom (sqrt(5) linear scale), ball-follow camera, shaded DOM players and stadium surround, varied marking/support, separate swipe/keyboard penalty shootout and playable cone course with custom cone layouts, checkpoints, collision count and timer. Syntax and remote source verified; browser, touch, deployment and gameplay acceptance not tested. This is 2.5D, not true 3D; world physics remain normalized, full 3D and animation work outstanding. No merge to main. Birthday remains Day 30; navigation preview separate.


Nov 26 owner feedback: 20x rendered pitch area in classic view, adjustable 1–10 tracking zoom in WebGL view (area-style zoom, not literal 10x focal length); regulation 105:68 world retained. Day 4: expand club home/away jersey colors and patterns, using original or licensed assets. Preview only; browser testing pending.


Nov 26 Day 3 preview: added original WebGL corner flags, 1120 instanced low-poly spectators, benches, tunnel structures and O-FOOTBALL advertising boards. Earlier corner recovery, movement smoothing, 200x classic rendered area and 25% camera range changes remain preview-only. Syntax/source verification only; browser performance and deployment pending.

- Nov 28 Day 5 preview: 13 additional club and three national provisional starting XI records, game-assigned numbers, estimated attributes, kit metadata and 3D sponsor/manufacturer text with original crest-style marks. Official accuracy, substitutes, browser tests and deployment pending; not complete.

## Master plan preview
The branch master-plan-preview contains source changes for tasks 1–6. Headless Chromium exercised both-team loose-ball pickup, a goal restart, an outfield deflection, a keeper save without a goal, and kickoff input by keyboard and emulated touch in controlled match states. Real-device play, goalkeeper save-rate calibration and full-match acceptance remain open. Continue with task 7 after reviewing the preview. Production release requires the owner's approval.

Use the [seven-day schedule](SEVEN_DAY_PLAN.md) alongside the existing 30-day roadmap. Day 1 has changes through task 14. The [Day 1 review](STATUS.md#seven-day-schedule--day-1-review) records the remaining implementation and verification work.

## Day 19 Session 1 — Dec 13
Code and targeted checks completed for M1–M7, E11, E26, E41 in 561ab92 and 87ad532 (index.html, src/game.js, src/day3.js, tests/session1.py). Final acceptance remains open for those IDs. See STATUS.md for test limits and DEVELOPMENT_PLAN.md for tracking. Next session only on request — E56, E71, E86, E101, E116, E131, E146, E161, E176, E191.

## Day 19 Session 2 — Dec 13
57087f9 changed index.html, src/{game,day3,stadium3d}.js, assets/vendor/three and tests/session{1,2}.py. Targeted checks completed for E56, E71, E86, E101, E116, E131, E146 and E161. df11099 added src/online/message-policy.mjs, updated its README and added tests/session2.test.mjs. E176/E191 await server enforcement. See STATUS.md for remaining acceptance and DEVELOPMENT_PLAN.md for tracking.
Next on request — E206, E221, E236, E251, E266, E281, E12, E27, E42, E57.

## Day 19 combined tasks 21–50
See STATUS.md for 25 checked IDs and remaining E206, E266, E177, E192 and E207. fc56959 added src/competitions/universe.mjs, src/input/controller.mjs, src/ui/birthday.mjs, tests/day19.test.mjs and updated src/online/message-policy.mjs. 5ba41fc changed index.html, src/{game,day3,stadium3d,extra-prototypes,home-extras}.js, src/ui/matchday.mjs, tests/day19.py and tests/session2.py. 1d67b39 added tests/touch.py and tests/full_match.py with instructions in docs/TESTING.md and src/online/README.md. Keep chat disabled and birthday setup deferred.
Next scheduled Day 20 IDs on request — E267, E282, E13, E28, E43, E58, E73, E88, E103, E118.

## Day 20 — Dec 14
229023f adds scripts/accounts.mjs, src/online/{accounts.mjs,message-policy.mjs,README.md}, src/ui/accounts.mjs and tests/accounts.test.mjs. ddc2fa0 updates index.html, src/{day3,extra-prototypes,game,stadium3d}.js, src/systems/{leaderboard,transfers}.mjs, src/ui/{matchday.mjs,replays.js,stadium-builder.mjs,studio.mjs} and tests/day20*. See STATUS.md for all 48 accepted IDs and TESTING.md for verification. E206, E266, E267, E283, E284, E193 and E207 stay open. Do not enable live messaging or collect birthdays.
Next scheduled IDs on request — E60, E75, E90, E105, E120, E135, E150, E165, E180, E195.

## Seven-item follow-up
62dc7b0 added tests/keyboard.py and .github/workflows/windows-keyboard.yml. 00dfd5b changed scripts/accounts.mjs, src/online/{accounts,match-phrases,roster}.mjs, src/online/README.md, src/ui/accounts.mjs and tests/{accounts.test.mjs,phrases.py}. Windows keyboard and local paired phrases passed. Keep public delivery off. Preview 15f929e contains calendar code and tests only on day30-calendar-preview. E206, E266, E207 release, E283 and E284 remain open. The Day 21 queue has not started.

## Dec 14 follow-up
f5c1094 and 2dbe243 integrate E207 in src/ui/{birthday,matchday}.mjs, update input in index.html and src/input/controller.mjs and handle provider failures in src/{online,ui}/accounts.mjs. Tests in tests/{day19.py,day20.py,touch.py,accounts.test.mjs} passed. Keep E206, E266, E283 and E284 open for hardware and live provider checks. Day 21 queue unchanged.

## Day 21
4a6c4ff changes field scale and camera tracking in src/game.js, src/day3.js and src/stadium3d.js. eb59c10 adds src/ui/day21.mjs and street.mjs. 5e208cc adds server-side Meta callbacks. d8bd4f5 integrates preview features and regression coverage. See docs/TESTING.md. Use the default site and Explore the game. Keep E206, E266 and E283–E286 pending hardware and provider acceptance. No user credentials belong in Git. Day 22 starts with E107, E122, E137 and E152.

## Account and device follow-up
31f7539 and bfff7cc add the bundled SDK, Supabase of-instagram function, src/ui/cloud-account.mjs and device-check.mjs. See src/online/README.md for provider and redirect configuration. No changes to progression, rewards or messaging permissions. The owner will run the hardware and live provider checks in docs/TESTING.md.

## Day 22
7831324 added supabase/migrations/20261215000000_day22.sql and a PGlite test. The migration is already deployed. acc7baa and f5bad33 wire up and test privatePlay. 1a5c756 adds season.mjs, the roster snapshots, match improvements and Day 22 browser coverage. See TESTING.md for two-account and hardware acceptance. Keep friends invitation-only and unranked. Day 23 starts with M36–M39. Verify existing player data before changing the persistence format.

## Dec 19 · Days 23–26

Read DAYS23-26.md before the next session. The checklist still has 17 open items across these four days. See TESTING.md for checks. The 5651f8d runtime was deployed to Pages. The release adds circuit.mjs in src/competitions and src/ui, broadcast.mjs for local co-op and audio, and rosters26.js before game.js. Preserve script order and bump browser cache versions when changing the modules. Local slot ofCircuit26 holds new competition data and is outside the cloud restore scope.

Migration 20261219000000_day26.sql is already applied. Never rerun it on the live project. Replay the Day 22 and Day 26 migrations in order only on fresh test databases. Reports are private and require manual review. Keep the friend challenges unranked and the real-time features gated on the Day 27–29 prerequisites. The connected Cloudflare account had no projects or Workers. Do not assume a Cloudflare deployment exists.

## Private clubs and mirror follow-up

This supersedes the earlier note about Cloudflare availability. GitHub Pages is canonical. The ofootball-matchday Pages project serves a restricted public mirror using cloudflare/pages.mjs as _worker.js with an empty manifest and main branch. GitHub game changes flow through automatically. Re-upload the worker only for routing changes. Never forward private headers, cookies or the full URL. Authentication redirects still target GitHub Pages.

The live database has 20261219000100_clubs.sql. Apply the three migrations in chronological order only on a new database. The authenticated of_club26 RPC permits numeric positions and controls between consenting pair members. Mute or block prevents room access. Shared cup results trust the captain, so retain the exhibition flag and keep rewards and ranking disabled. Run the separate production acceptance steps before checking E203. The club test uses PGlite and two browser contexts.

## Match films · 20 December 2026

Read [the build notes](../tools/cinema/README.md). Serve the two MP4s, English VTTs and supplied PNG with the game. Keep the synchronous startMatch API for modes that initialize their own match state. The prepared fixture button alone defers its call until the walkout exits. Do not start a clock in preview mode. Reproduce the UI checks with python tests/cinema.py against port 8081. The mirror worker needs the media paths in cloudflare/pages.mjs when restoring hosting.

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


## First stadium entry and 40-second walkout

Use tools/cinema/README.md for rebuilding the film. Keep the advertising cut independent.
Serve the repository on port 8081 and run python tests/cinema.py, python tests/entry.py
and python tests/after_trailer.py cloud_account. The entry test uses mock provider
responses. A real Google login requires provider configuration in src/online/README.md.
Apply the intro_receipts migration when restoring a Supabase project. It was applied
to the current project. Do not put account IDs or nicknames in URLs.
## Under the Floodlights

The extended advertisement reuses the existing match animation and adds a rain sequence, overhead replay, cup presentation, original 128 BPM instrumental and continuous match commentary. The MP4, instrumental MP3 and English VTT live under assets/cinema/floodlights. See tools/cinema/README.md for the exact filenames and rebuild steps. The earlier clips and game launch flow are unchanged.

## Music playback
Quick access Music uses a looping Audio element. Rebuild assets/cinema/music.mp4 with ffmpeg -i assets/cinema/floodlights.mp3 -vn -c:a aac -b:a 128k -movflags +faststart assets/cinema/music.mp4. The mirror loads this asset from GitHub Pages. User files use session-only object URLs.

## Matchday checks · December 22
Serve the repository at localhost port 8042 and run `python tools/matchday_check.py` using Chromium and Playwright. For the mocked account fixture use port 8081 and run `python tests/entry.py`. Run `node --test tests/*.test.mjs` for the unit suite. See STATUS.md for the limits of these checks. Rebuild match commentary with `python tools/cinema/calls.py` from the original voice takes.
The header music switch supersedes Quick access. Run python tools/cinema/matchday_music.py with NumPy and FFmpeg to regenerate song1–5. The playlist order and gesture fallback live in src/ui/broadcast.mjs.

Run python tools/cinema/second_half.py from the repository root with NumPy and FFmpeg for song6 through song15. The playlist array in src/ui/broadcast.mjs controls running order. Recheck loudness if replacing audio.

The active soundtrack is assets/cinema/team0.mp4 through team14.mp4, generated with Sound, faded and normalized with FFmpeg. These are the deployable audio masters. Keep the older song files separate from the current rotation. Header playback and the local file picker remain in broadcast.mjs.

For Instagram, register both published callback URLs listed in src/online/README.md. Verify both origins after deploying supabase/functions/of-instagram/index.ts. Version 2 retains code-based authentication.

## Dec 23, 2026 · Day 30 review

Start with REMAINING.md and RELEASE_REVIEW.md. The private duel migration is installed. Email is enabled. Google, Apple and Facebook remain disabled. Keep deployment pending acceptance.

## Competition and coaching follow-up

Use REMAINING.md for current counts. Retest tournaments with tests/leagues31.py on port 8081. Next verify two live accounts, real phone input and account providers. Deployment remains pending.

## Session coach and free draw follow-up

Added numbered match highlights, scorer and card questions, guest career resets and per-opponent Big Five odds. All 54 Node checks and browser checks for guest coaching and all five draws passed. See the release review for scope. The checklist remains at 562 of 596.

## Friends and coach calls

See RELEASE_REVIEW.md for Friends · UCL and O-Coach. The phrase migration is already applied. Verify physical audio and two live signed-in devices before release.
