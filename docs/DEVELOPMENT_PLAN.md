# O-FOOTBALL development plan — active Days 16–30

December 9–23, 2026. Days 1–15 are retired from the active schedule; all outstanding requirements carry forward. Day 16 is retained. All 95 master tasks remain in numerical order. Five days have seven master tasks and ten have six. Each day also has three grouped carryover work packages. These packages are not equal in complexity or atomic task count; split and track their individual requirements during implementation. Do not count duplicates twice or mark partial work complete. Preserve original owner requirements below; they are a reference backlog, not active past-day assignments. This plan supersedes the seven-day schedule for scheduling purposes.

| Day | Date | Master tasks | Additional work packages |
|---|---|---|---|
| 16 | Dec 9 | 1–7 (7) | Audit foundation, hosting, backups and repository rules; Home dashboard, navigation, red theme and spacing; Search, favourites, history, streaks, notices and quick match |
| 17 | Dec 10 | 8–14 (7) | Menu themes, achievements, records and statistics; Kit preview, custom fixtures, rematch and move guide; Fullscreen, accessibility, arena and scoreboard settings |
| 18 | Dec 11 | 15–21 (7) | Referee mode and referee career; Custom tournament progression and international friendlies; Captain, boot customization and individual awards |
| 19 | Dec 12 | 22–28 (7) | 3D stadium foundation, regulation pitch and tracking camera; Stadium builder design and lighting; Player models, jerseys, numbers, names and academy |
| 20 | Dec 13 | 29–35 (7) | Touch joystick, through ball, skill and tackle controls; Custom action-key mapping and player switching; Off-ball support, marking and spacing |
| 21 | Dec 14 | 36–41 (6) | Street football prototype and Football Laboratory; Comeback Challenge and custom drill editor; Match rewards: 500 win, 200 draw, zero loss |
| 22 | Dec 15 | 42–47 (6) | O-Coins, O-Tokens and Red Gems balances; Player evolution; Transfer market and alternative token prices |
| 23 | Dec 16 | 48–53 (6) | Football Universe custom clubs and leagues; Legendary players and historical squad data; Mystery Match Big Five and seasonal events |
| 24 | Dec 17 | 54–59 (6) | Big Five collection and jackpot claim; Trophy room; Club management, stadium upgrades, custom jerseys and badges |
| 25 | Dec 18 | 60–65 (6) | Create Your Own Country and Custom World Cup; Store and earned currency rewards; no real-money purchases without separate approval; Opening cinematic and pitch invasion celebrations |
| 26 | Dec 19 | 66–71 (6) | Golden Boot, Golden Glove and Player of Tournament; Startup slideshow, age setup, device selection and feature explanations; Spectator mode prototype |
| 27 | Dec 20 | 72–77 (6) | Football Time Machine, historic matches and player chemistry; Team Plan selector and in-match tactics; Two commentators, original music, chants and dynamic crowds |
| 28 | Dec 21 | 78–83 (6) | Mannequins, free-kick walls, targets and custom training layouts; Last-minute drama, match entrances and celebration creator; Golden Ball ceremony and replay editor |
| 29 | Dec 22 | 84–89 (6) | Notifications, reminders, Goal of the Week and football news; Parental controls, privacy, screen time and safe chat; Global leaderboards only with safe infrastructure |
| 30 | Dec 23 | 90–95 (6) | Career, sponsors, achievements, Street to Superstar, One Player One Life, AI coach, Player of Year, manager/player career and press conferences; Friends' World Cup, Division Rivals, Pro Clubs, controllers and device compatibility; Birthday selector deferred to release; final regression, performance and deployment |

Perform code checks throughout; full gameplay acceptance and release verification on Day 30. Review existing implementation and preview branches before coding. No fake completion. Keep blockers and task status in STATUS.md. Dependencies may require coordination; no unsafe online features or unapproved real-money purchases. The owner requested equal distribution; master-task counts differ by at most one because 95 is not divisible by 15. Work packages are grouped by dependency and cannot guarantee equal effort.

## Retained requirements and historical decisions (reference only)

## Three currencies
- O-Coins: Match rewards
- O-Tokens: Transfers and events
- Red Gems: Ruby currency

Concept designs for currency icons. No separate diamonds or rubies.

## Mystery Match — The Big Five
Barcelona, Madrid, Bayern, Man City, Arsenal.

Collect all five to unlock the jackpot:
- 2,000,000 O-Coins
- 1,000,000 O-Tokens
- 30,000 Red Gems

## Match rewards
| Result | O-Coins |
|---|---:|
| Victory | 500 |
| Draw | 200 |
| Defeat | 0 |

## Transfer market
Proposed prices for buying players:

| Player rating | O-Coins | Alternative O-Tokens |
|---|---:|---:|
| 60–69 | 25,000 | 1,500 |
| 70–79 | 100,000 | 6,000 |
| 80–84 | 500,000 | 30,000 |
| 85–89 | 1,000,000 | 60,000 |
| 90–94 | 5,000,000 | 300,000 |
| 95–99 | 10,000,000 | 600,000 |

## Owner additions — November 25, 2026
- Days 3–4: 3D pitch and players with jerseys, names and numbers; full player realism is not guaranteed on Day 3.
- Days 5–6: iPad/mobile virtual joystick and touch buttons for pass, through ball, shoot, sprint, skill and tackle; adapt attack/defence buttons to possession. Keep customizable desktop controls including passing, shooting and tackling.
- Training: playable pitch drills with stationary orange mannequins, cones, free-kick walls, dribbling courses and shooting targets; integrate with 3D when ready.
- Outstanding Day 2 extras: individual Man of the Match, playable custom tournament progression, realistic drills, action-key remapping and live browser testing/bug fixes. Not complete until implemented and tested.
- Preserve original dates, World Cup priority, dashboard spacing, red theme, no new images, economy and all owner rules. Retest device compatibility on Day 29.

## Twelve distinctive ideas — owner-approved phased roadmap (Nov 25)
Four ideas per phase; original milestones remain unchanged. Targets are prototypes, not completion guarantees.
### Phase 1 — Day 2 (Nov 25): begin lightweight prototypes
- Comeback Challenge: 0–3 down, 15 minutes remaining.
- Custom Training Drills: basic cone/mannequin layout editor.
- Football Laboratory: isolated physics sandbox.
- Goal Celebration Creator: basic celebration selection/customization prototype; integrate animations on Day 25.
### Phase 2 — Days 8–14
- Day 9 (Dec 2): Referee Mode, after rules and VAR foundations.
- Day 10 (Dec 3): Football Universe, custom clubs/leagues.
- Day 12 (Dec 5): Create Your Own Country, integrate with World Cup.
- Day 14 (Dec 7): Football Time Machine, historical squad prototype; secondary to World Cup.
### Phase 3 — Days 28–29
- Day 28 (Dec 21): Street to Superstar, One Player One Life, AI Personal Coach (initial rule-based coaching prototype).
- Day 29 (Dec 22): Friends' World Cup, private tournament prototype subject to secure accounts and multiplayer.
Day 30: test all available prototypes. Defer unfinished work rather than break existing features. No changes to economy or existing milestones.

### Day 4 kit requirement — owner approved Nov 25
On November 27, implement distinct team-specific home and away kits for every currently included team, not only Barcelona. Show the selected kit in preview and on the pitch. Extend coverage to every new men's club, women's club and national team as they are added; use original or properly licensed designs and clearly label approximations. Test kit selection and contrasting colors. This is scheduled work, not implemented today.

### Team tactics and seamless AUTO PLAY — owner additions Nov 25
- Day 5 (Nov 28): dynamic off-ball positioning, spacing, forward/sideways/backward support and defensive cover.
- Day 6 (Nov 29): progressive passing, gap finding, dribbling and prevention of repetitive pass loops.
- Day 7 (Nov 30): tactical AI for Tiki-Taka, Attacking and Defending; apply to AUTO PLAY and manual teammate support. Seven-second idle activation on all devices, instant manual takeover, no separate toggle.
- Day 14 (Dec 7): Team Plan selector and in-match tactical switching; Tiki-Taka passing triangles, Attacking forward overloads with cover, Defending compact block with roughly two advanced outlets.
- Day 23 (Dec 16): explain seamless AUTO PLAY and tactical choices in slideshow.
- Day 30: test all styles and input modes. Day 2 preview improvements remain pending owner gameplay approval; full tactics not implemented. Existing milestones and economy unchanged.

## Individual football awards — Nov 25 owner addition
Day 2: begin performance-based Man of the Match prototype and awards tracking. Day 13: integrate Player of the Tournament with completed competitions. Day 25: original Golden Ball ceremony inspired by Ballon d'Or, nominees, rankings and trophy presentation. Day 28: Player of the Year based on season performances and trophies, integrated with career mode. Track goals, assists, defending and saves; avoid random winners. Full ceremony and season integration remain planned; preserve economy and existing milestones.


## Owner-approved 30-feature wishlist — Nov 25
Original milestones, dates, economy and World Cup priority remain unchanged. Balance by effort, not equal feature counts: early days protect core gameplay; complex features begin with design/local prototypes, with secure online functionality deferred until infrastructure, privacy and testing are ready. No pay-to-win, forced ads or unfair matchmaking. Real player likenesses and historical assets require rights. Day 30 tests available work; unfinished items remain backlog, not release promises.
- Day 3: Stadium builder
- Day 4: Football academy
- Day 5: Protect original milestone, integration and testing.
- Day 6: Street football
- Day 7: Protect original milestone, integration and testing.
- Day 8: Protect original milestone, integration and testing.
- Day 9: Referee career
- Day 10: Protect original milestone, integration and testing.
- Day 11: Protect original milestone, integration and testing.
- Day 12: Custom World Cup
- Day 13: Golden Boot; Golden Glove
- Day 14: Historic matches; Player chemistry
- Day 15: Protect original milestone, integration and testing.
- Day 16: Player evolution
- Day 17: Legendary players
- Day 18: Live seasonal events
- Day 19: Trophy room
- Day 20: Custom jerseys; Custom club badges
- Day 21: Protect original milestone, integration and testing.
- Day 22: Pitch invasion celebrations
- Day 23: Spectator mode
- Day 24: Dynamic crowds; Last-minute drama
- Day 25: Custom celebrations; Replay editor
- Day 26: Goal of the Week; Football news center
- Day 27: Global leaderboards
- Day 28: Player career; Manager career; Press conferences
- Day 29: Online Division Rivals; Play with friends; Pro Clubs
- Day 30: Protect original milestone, integration and testing.
Days 1–2 retain prior work; Day 30 release testing only. Days 27–29: secure accounts, moderation, opt-in sharing, fair matchmaking and networking prerequisites; no public leaderboards, spectator streaming or community voting until safe infrastructure exists. Day 3 stadium builder is design only; Day 6 street mode is a small-sided physics prototype; Day 28 career modes are initial prototypes; Day 29 online modes are architecture/local tests unless infrastructure is ready.


## Safe Chat — owner requirement, Nov 25
Day 27 prerequisite for Day 29 multiplayer: server-side pre-delivery filtering of private/friend chat, blocking email addresses and requests for them, payment card numbers, passwords, verification codes, phone numbers, home/school addresses, requests for private information, suspicious links/scams, threats and bullying. Normalize obfuscated text and test bypass attempts, false positives and multilingual messages. Reject sensitive messages before recipient delivery; sender sees a generic privacy notice, never echo sensitive text. Do not retain raw blocked secrets in logs or moderation records. Provide mute/block/report, age-appropriate defaults, and parental controls. Fail closed if filtering unavailable; keep free-text chat disabled until secure backend and safety tests pass; offer preset football phrases as fallback. Filters cannot guarantee detection of every attempt. Planned, not implemented. Preserve economy and existing milestones.


## Nov 25 owner playtest feedback — Day 3 (Nov 26)
Owner reports penalty practice is random button guessing and cone dribbling is not playable. Prioritize fixing both alongside Day 3 stadium foundation: controllable aim/power/direction, goalkeeper saves/dives, playable cone course with movement, collision/checkpoints, timer and completion score. Begin with working gameplay and initial animations; full physics/AI integration remains Days 5–7. Test keyboard and touch; preserve existing modes until replacements work. Owner requested tomorrow, not implementation today. Bonus clubhouse preview remains unmerged and browser/deployment unverified.


Nov 25 owner decision: defer birthday selector (DD/YYYY/MM, 1950 through current year, valid dates only, no exact birthday storage) to Day 30 (Dec 23) release testing/integration. Existing implementation is on day2-page-navigation preview, not main; do not merge birthday change early. Preserve existing Day 30 release checks. Navigation preview remains pending separate approval.


## Day 3 owner clarification — Nov 26
Keep normal pitch proportions; target five times the previous playable world scale with a zoomed-in tracking camera rather than displaying the whole field. Use varied, purposeful off-ball movement: some players mark opponents, others cover space, support the carrier, make runs or hold formation. Avoid synchronized chasing and aimless random movement. Begin positioning foundation Day 3; deepen tactical AI Days 5–7. Not implemented yet.


Day 3 Nov 26 preview: day3-stadium-training adds 105:68 pitch rendering, five-times visible world area zoom (sqrt(5) linear scale), ball-follow camera, shaded DOM players and stadium surround, varied marking/support, separate swipe/keyboard penalty shootout and playable cone course with custom cone layouts, checkpoints, collision count and timer. Syntax and remote source verified; browser, touch, deployment and gameplay acceptance not tested. This is 2.5D, not true 3D; world physics remain normalized, full 3D and animation work outstanding. No merge to main. Birthday remains Day 30; navigation preview separate.


Nov 26 owner feedback: 20x rendered pitch area in classic view, adjustable 1–10 tracking zoom in WebGL view (area-style zoom, not literal 10x focal length); regulation 105:68 world retained. Day 4: expand club home/away jersey colors and patterns, using original or licensed assets. Preview only; browser testing pending.

The previous seven-day schedule is superseded by the active Days 16–30 table above.
