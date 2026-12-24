# Changelog
## 2026-11-24 — Foundation
- Saved 30-day roadmap, project structure, architecture diagram, handoff and owner rules.
- Added isolated economy and standings modules and starter tests; integration and runtime verification pending.
- Added project tracking documents.

- Added home-menu YouTube soundtrack shortcut; external playback, not an integrated soundtrack. Browser smoke test pending.

- Removed old generated eight-note home melody at owner request; retained button sound effects and YouTube shortcut. Browser verification pending.

- Added visible build identifier 2026.11.24.1 to the header to help verify Cloudflare deployments. Update identifier on future game releases. Live deployment not verified.

- Build 2026.11.24.2: added broadcast scoreboard styling, four derby labels and day/night pitch lighting toggle. Runtime testing pending.

- Build 2026.11.24.3: added home settings, 3/5/10-minute club match duration, random opponent within selected league, and empty trophy cabinet. Runtime testing pending; settings session-only, trophies not connected.

- Removed visible home soundtrack card at owner's request; Day 24 audio plans unchanged.

- 2026.11.25.1: Day 2 dashboard refresh, World Cup entry, settings/trophy navigation, responsive styling and tournament integration fixes. Browser tests pending.

- Build 2026.11.25.2: restored introduction and button sound controls mount; static navigation checks passed.

- Day 2 build 2026.11.25.3: added global club search, session favourites, completed-match history (50 recent), streaks, in-app notices, quick Barcelona–Real Madrid setup, keyboard guide and roadmap tracker. src/home-extras.js loads after world-cup.js. Syntax and static ID checks passed; browser and deployment verification pending. Session data resets on reload; controller and account support remain planned.

- Build 2026.11.25.4: compact home tiles, 16–20px dashboard gaps, responsive spacing; no images added. Browser verification pending.

- Build 2026.11.25.5: optional midnight menu theme, five session achievements, goals/conceded/clean sheets/win rate statistics and prototype kit preview. No rewards or images added. Syntax and static ID checks passed; runtime and deployment pending.

- Build 2026.11.25.6: custom cross-league fixture, random match, club rematch, recent five-match form, personal records, session challenges, database counts and searchable move guide. Session only, no rewards. Syntax and static ID checks passed; browser and deployment pending.

- Build 2026.11.25.7: match-tools.js adds pitch colors, weather overlays, arena styles, scoreboard styles, low effects, fullscreen, accessibility, goal messages, ceremonial coin toss, halftime stats, result summary and pause controls. Syntax checked; browser verification pending. Remaining requested extras: boot color, captain, man of match, penalty shootout, goalkeeper/free-kick/passing training, custom tournaments, league table, international friendlies, flags, countdown and custom keyboard controls. Keep on roadmap until implemented and tested.

- Builds .8–.9: international friendly setup, flags, captain and boot styling, session standings, direction guessing drills, tournament draw, team award, timed kickoff and configurable movement letters. Individual awards, playable custom tournaments, realistic drills, full action remapping and browser testing remain pending.

- Nov 25 evening preview: mobile controls moved inside pitch, circular translucent joystick and four action buttons, centered radar; desktop controls preserved. Preview only, phone testing pending.

- Nov 25: Owner approved 30-feature wishlist and phased roadmap additions in IDEAS.md and docs/DEVELOPMENT_PLAN.md. Original milestones and economy preserved; no new gameplay implementation. Mobile overlay merged into main (9c9b23f2fabe95a87cceeecedbde84c2b6536f30); deployment unverified.


## Safe Chat — owner requirement, Nov 25
Day 27 prerequisite for Day 29 multiplayer: server-side pre-delivery filtering of private/friend chat, blocking email addresses and requests for them, payment card numbers, passwords, verification codes, phone numbers, home/school addresses, requests for private information, suspicious links/scams, threats and bullying. Normalize obfuscated text and test bypass attempts, false positives and multilingual messages. Reject sensitive messages before recipient delivery; sender sees a generic privacy notice, never echo sensitive text. Do not retain raw blocked secrets in logs or moderation records. Provide mute/block/report, age-appropriate defaults, and parental controls. Fail closed if filtering unavailable; keep free-text chat disabled until secure backend and safety tests pass; offer preset football phrases as fallback. Filters cannot guarantee detection of every attempt. Planned, not implemented. Preserve economy and existing milestones.


Nov 25: Owner approved bonus clubhouse release; PR #4 merged into main (88431d5105f1997dfeeb9ea1870a960e384f2714). Main index verified loading bonus script. Syntax checked; browser and Cloudflare deployment unverified. Local profiles/statistics, preset nicknames, clubhouse themes, draft feedback; existing countdown preserved. Day 3 training fixes remain pending.


Nov 25: Owner requested compact home navigation and 15 bonus features. Preview branch day2-clean-hub adds six mutually exclusive category panels, moves existing details without deleting them, and adds difficulty recommendation, derbies, predictions, IQ question, text tunnel preview, virtual ticket, prototype club comparison, manager profile, formation board, match report, goals, random challenge, daily club, Hall of Fame and sample trophy certificate. Syntax and remote writes verified; browser/deployment unverified; not merged. No pitch/controls/economy changes. Day 3 training fixes remain priority.


Nov 25: Owner approved NEW ERA home menu; PR #5 merged into main at 336e7977c522dea962a9e8063212d7f0057d090a. Main index verified. Six colorful category buttons from Explore downward, original upper dashboard colors, 15 lightweight prototypes. Browser and Cloudflare deployment unverified. Day 3 training fixes and 3D foundation remain next.


Nov 25: Owner approved separate full-width Matchday Extras and Quick Access tiles below Explore. PR #6 merged at 49af8817d33485bbc2b5db2d832c5d5be36b4928; main script verified. Syntax passed; browser and Cloudflare deployment unverified. No gameplay/economy changes.


Nov 25 owner decision: defer birthday selector (DD/YYYY/MM, 1950 through current year, valid dates only, no exact birthday storage) to Day 30 (Dec 23) release testing/integration. Existing implementation is on day2-page-navigation preview, not main; do not merge birthday change early. Preserve existing Day 30 release checks. Navigation preview remains pending separate approval.


Day 3 Nov 26 preview: day3-stadium-training adds 105:68 pitch rendering, five-times visible world area zoom (sqrt(5) linear scale), ball-follow camera, shaded DOM players and stadium surround, varied marking/support, separate swipe/keyboard penalty shootout and playable cone course with custom cone layouts, checkpoints, collision count and timer. Syntax and remote source verified; browser, touch, deployment and gameplay acceptance not tested. This is 2.5D, not true 3D; world physics remain normalized, full 3D and animation work outstanding. No merge to main. Birthday remains Day 30; navigation preview separate.


Nov 26 Day 3 preview: added original WebGL corner flags, 1120 instanced low-poly spectators, benches, tunnel structures and O-FOOTBALL advertising boards. Earlier corner recovery, movement smoothing, 200x classic rendered area and 25% camera range changes remain preview-only. Syntax/source verification only; browser performance and deployment pending.

- Nov 28 Day 5 preview: 13 additional club and three national provisional starting XI records, game-assigned numbers, estimated attributes, kit metadata and 3D sponsor/manufacturer text with original crest-style marks. Official accuracy, substitutes, browser tests and deployment pending; not complete.

- Master plan task 1: consolidated loose-ball pickup and removed duplicate pursuit of the nearest player.
- Master plan task 2: protected goal celebrations from manual resume and duplicate restart callbacks.
- Master plan task 3: corrected the keeper contact projection and bound 3D dives to the reaction state.
- Master plan task 4: consolidated automatic defensive pressure and excluded dismissed players from marking.
- Master plan task 5: enforced countdown eligibility in the shared release function.
- Removed the separate kickoff prototype timer. Both countdown displays now follow the actual match kickoff state.
- Master plan task 6: unified the keyboard and touch kickoff pass handlers through the same match action.

- Day 1 tasks 7–14 updated celebration poses, short hairstyles, halftime statistics, away kickoff, disciplinary decisions, penalty controls, targeted-pass offside and substitution eligibility.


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

## 2026-12-13 — Day 19 Session 1
Restored goalkeeper tracking and defensive marking in the running match. Reassign defenders on carrier and lineup changes and clear assignments between matches. Added Chromium coverage for all ten session items.

## 2026-12-13 — Day 19 Session 2
Bundled MIT Three.js locally, added missing buzz and fade meshes, preserved national away colors, and saved starting XIs for the expanded roster editor. Completed matches now credit local O-Coins at existing rates. Added browser regression tests and a private-by-default messaging policy. Online chat remains disabled.

## 2026-12-13 — Day 19 tasks 21–50
Added local custom leagues and countries, shared standings, controller support, kit contrast selection, stadium options and training scores. Improved short passing, dribbling, assist and substitute attribution, captain display, penalty aim and halftime locks. Added fail-closed preset checks and an opt-in date selector preview. Free text remains disabled. Prices and rewards are unchanged.

## 2026-12-14 — Day 20
Added the 2009 and 2015 Barcelona finals, a local legend market using existing prices, jersey and stadium customization, replay trimming, defensive awards and tactical movement. Fixed fullscreen reports, training controls and five-attempt direction guessing. Added guest-compatible account integration and a server-side preset policy. Provider deployment, multiplayer delivery and physical device acceptance remain pending.

## 2026-12-14 — Seven-item follow-up
Verified Windows keyboard controls in Chrome and added two-way private preset delivery for trusted matches. No live messaging or account deployment. Calendar changes remain on a separate preview branch.

## 2026-12-14
- Added optional birthday selection in Settings & Support without saving the date.
- Added controller connection status and cleared held inputs on disconnect or phone rotation.
- Added cancellation and failure feedback for Google and Apple sign-in on configured account servers.

## Day 21
- Extended the match pitch to 120 m with proportional width, ball tracking, adjustable zoom and a second-half direction change.
- Added Explore the game, dedicated activity pages, a five-attempt street court, shooting targets, tactical plans, closest-rated CPU fixtures and a three-match tutorial.
- Added local sponsor goals, Mystery Match collection, the one-time Big Five reward, celebration controls and session awards. Restored Australia, Austria and Belgium squads with estimated ratings.
- Integrated earlier stadium and keeper features, charged tackles, switchable weather, full-time awards and a Comeback Challenge timing fix.
- Added optional Facebook and professional Instagram account integrations for configured HTTPS hosts.

## Account and device follow-up
- Connected the Pages account panel to Supabase Auth and added email sign-in, registration, provider availability and tab-scoped logout.
- Added a professional Instagram Edge Function, a two-finger touch check, orientation feedback and nine controller actions.

## Day 22
- Added player progression, five-match manager seasons, referee decision training, a weekly replay, reminders, XP levels, saved stats and a custom 48-team draw.
- Added opt-in Supabase backups and private friend fixture challenges. Invitations expire after 15 minutes. Players complete separate matches against the CPU.
- Added 13 Turkish clubs and squads for Canada, Croatia and Mexico. Source links are in src/rosters22.js. Ratings and kit colors are game estimates.
- Improved passing choices, goalkeeper distribution, the match clock, tactics switching, touch skills, low effects and full-time celebrations. Retained the approved reward and transfer prices.

## Dec 19, 2026 · Days 23–26

- Added 82 clubs, 16 women's national squads and 12 further countries with sourced tournament or league snapshots.
- Added seasons, cups, awards, local survival and career progression, configurable bindings, coach transfers, commentary, co-op and watch mode.
- Updated keeper interception, physical contact, sprint recovery, animated substitutions, formant-based goal chants and persistent favourites.
- Deployed Supabase mute, block and reporting for private friend challenges. See docs/DAYS23-26.md for scope and remaining checks.

## Private club follow-up

Added the Cloudflare Pages mirror, invitation-only two-player clubs, live remote runner controls, persistent cup history and an opt-in match timing and touch check. GitHub Pages remains the primary game site.

## 2026-12-20 — O FOOTBALL match films
- Added the 40-second Feel Every Moment trailer and a separate 15-second kickoff walkout with original 3D action, soundtracks, synthetic commentary and English captions.
- Added hub previews, standalone film URLs, playback controls, media failure recovery, Cloudflare media forwarding, build tools and browser checks.

## Day 27 · Match centre and audio

The account screen now precedes the 15-second walkout and slides. The ad is a separate file. Guest nicknames, local activity history and game preferences stay on this device. The match centre includes training, preset chat, rule-based coaching, trade quotes, controller help and settings for light, weather, voice and effects. Keep Google disabled until Supabase reports a configured provider.

Browser checks in tests/cinema.py, tests/matchday27.py and tests/studio27.py cover opening layouts, sound playback, goal entry, history, studio modes and tournament progression using controlled scores. All 48 teams have game squads and palettes. Missing lineups use fictional players. Extra time and shootouts are simulations. The studio referee and career modes use scenarios and season choices. Device emulation does not establish hardware compatibility. Drill sharing remains disabled pending safety approval.

## Stadium mixer

Added persistent voice, crowd and effects levels, a crowd loop that responds to attacking play and immediate effects mute. Routed foul whistles through the mixer and unified the Big Five jackpot with the economy module.

## Squad coverage and mobile display

Added 44 clubs and nine national selections, updated Cameroon and replaced fallback World Cup squads with published tournament listings. Added a top face button skill move, adaptive graphics, frame-time reporting and a fullscreen fix for already-expanded mobile browsers. Unified 3D crowd sound with the game mixer.

## O FOOTBALL · Overhead kick ad

The standalone 40-second spot features a straight dribble, a closing defender who slips and recovers, a pass out wide, the return cross and an overhead goal. A knee slide, folded arms, a shush, fireworks and a typed invitation to ofootball.pages.dev close the film. New synthesized calls use the original commentary voice. See tools/cinema/README.md for the renderer and audio sources. The walkout and account-first game launch stay unchanged.

## Stadium walkout

- Extended the original walkout with a 25-second kickoff, right-wing attack, cutback,
  shot, keeper dive and celebration. Updated the captions, score and playback clock.
- Remember the first stadium entry per Supabase player or per guest browser.
  Direct film previews remain available.
- Keep OAuth on the originating game host and make configured sign-in buttons
  available while the Instagram configuration check finishes.
## Under the Floodlights

The extended advertisement reuses the existing match animation and adds a rain sequence, overhead replay, cup presentation, original 128 BPM instrumental and continuous match commentary. The MP4, instrumental MP3 and English VTT live under assets/cinema/floodlights. See tools/cinema/README.md for the exact filenames and rebuild steps. The earlier clips and game launch flow are unchanged.

Under the Floodlights now blends the driving match score into an F major celebration from 48.75 to 75 seconds. The picture and commentary timings are unchanged.

- Fixed Instagram callback selection and browser access for the Cloudflare and GitHub Pages game hosts.

## Dec 23, 2026 · Day 30 review

Added private tactical duels, coach topics, market filters and order history, seasonal challenges, guest isolation and match regression checks. Integrated the 15-track playlist.
## Sprint and close control

Holding sprint builds speed for 2.5 seconds. Outfield runners accelerate in pursuit. Skill alternates a step-over with a sole roll and checks for space before the exit touch. Two attackers react to a miss during the goal kick. The 90-second film includes the kneeling reaction and acceleration into the pass.

## Competition and coaching follow-up

Fixed guest standings and byes. Added academy cards, coaching comparisons and full competition regression coverage.

## Session coach and free draw follow-up

Added numbered match highlights, scorer and card questions, guest career resets and per-opponent Big Five odds. All 54 Node checks and browser checks for guest coaching and all five draws passed. See the release review for scope. The checklist remains at 562 of 596.

## Friends and coach calls

Added Friends · UCL, consent-based in-match chat, a local voice call and coach sale quotes. Guests get a warning before returning to sign-in.
