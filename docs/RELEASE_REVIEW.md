# O-Football · Release review

## Gameplay and economy decisions

These are recommendations for owner review. No real-money purchases, new reward amounts, licensed assets or paid random mechanics were introduced.

| Roadmap | Recommendation | Reason |
|---|---|---|
| E410 | Keep European competition packs on hold. Use original shirts and club colours for earned collectibles. | Competition branding and player image rights need separate clearance. |
| E411 | Award upgrades only for named football objectives and show the exact item before play. | Players can see what they will earn. |
| E412 | Keep paid random draws disabled. Show the chance of each free Mystery Match opponent before kickoff. | There are equal chances among remaining opponents. Winning earns the corresponding token. No pack store is active. |
| E413 | Defer the guaranteed-item store. If approved later, use fixed game currency prices with a confirmation and receipt. | Introducing real money would require separate owner approval, parental controls and refund support. |
| E416 | Keep the Big Five draw uniform among uncollected opponents. | One chance in five on the first draw becomes one in four after the first win. No duplicate tokens. |
| E421 | Retain the existing one-time jackpot of 2,000,000 O-Coins, 1,000,000 O-Tokens and 30,000 Red Gems. | Changing payouts would affect existing saves and the approved transfer schedule. |
| E422 | Keep the 99 ceiling and current 95–99 price tier. Defer an Ultimate variant. | A second tier would need verified ratings and a competitive balance review. |
| E433 | Keep the national tournament freely playable. Use loan players for any future event where club ownership would normally gate entry. | Keeps the tournament accessible without raising wallet balances. |

## Evidence

- The Node tests cover transfer prices, unique card ownership, atomic group orders, birthday boundaries, seasonal dates, approved chat messages, recipient permissions and provider callback fixtures.
- In Chromium, finish29.py exercises coach responses and history, player selection, filters, cancelled orders, buying and selling, soundtrack controls, league choices, keeper replacement, bookings and the celebration lock. The fifteenth track wraps to the first. The browser test simulates end events.
- cup30.py checks the 48-team draw, different-group pairings, score deduplication, goal and assist totals, restore after reload, replay controls, fullscreen exit and full-time dismissal. studio27.py covers a complete scripted World Cup and a knockout decided by penalties.
- drills30.py drives all three difficulties with controlled timing and targets. It covers goalkeeper saves, passing, shooting, juggling and a completed cone run. It does not measure how those difficulty levels feel to a child.
- day20_render.py checks the WebGL goal frame, arcs, goal-kick camera, pitch effects and dismissal path. touch.py and day21_hud.py use browser emulation. full_match.py completed 180 game seconds, including halftime and a single result award.
- guest30.py checks a pre-existing wallet and nickname, five-token collection, training history and match record isolation. Audio preferences, screen-time counters and accessibility settings are device settings.
- duel.py and paired.py use two separate Chromium contexts and the migration SQL in PGlite. The visitor steers the away attack on a tactical map, with AI defence and support. No ranked rewards. The Supabase function was installed on the connected project. Anonymous execution and direct table reads by signed-in players were denied in grant checks. Real-account network latency and both-device reconnection remain unverified.

## Release gates

Keep the feature branch separate until review. Verify the build on physical iPhone, iPad, lower-end Android and controller hardware. Check a real two-account tournament, provider callbacks, rights and current team data before release. The existing private invite system and local nickname search avoid a public directory of children. Free text between players stays disabled. Local training chat uses preset phrases. The browser language model, when already available, selects from reviewed coaching topics. No external AI provider receives a child's question.

## Recovery

For a clean checkout follow BACKUP.md. Reapply the migrations only in a new project in file order. The connected project already has the private duel function. For a client rollback, redeploy the last reviewed branch commit and leave the additive database table in place. To disable the new room API during an incident, revoke authenticated execution on public.of_duel29(text,jsonb) through an audited migration. Website rollback alone does not restore account data.

## Follow-up verification

- tests/leagues31.py advances all 51 configured circuit competitions through their actual controls using scripted scores. The last team in each draw won, with no repeated opponents or guest storage writes. This checks the game's custom formats. Real tournament regulations, licensing and roster accuracy require separate review.
- The separate 36-club Champions League reached a title after eight league wins and four knockout wins. The local two-friend tie swapped home players and resolved 3–2. Coach comparison and follow-up were exercised after the return leg.
- tests/day20_render.py sampled all 22 players across 24 moving frames, checking identity, position jumps, hip and knee ranges, and a complete change in stride direction. This is a bounded WebGL check. Real phones and low-end performance remain open.
- tests/guest30.py opens the seasonal challenge on a simulated January 1 and checks its running animation. The academy signings use the approved transfer tiers. All 53 Node tests passed. Live provider settings still report only email enabled among email, Google, Facebook and Apple.
- tests/broadcast26.py confirmed autoplay takeover, the second local runner calling for a pass, visible touch tackle and three emulated layouts.

## Session coaching and free draw review

The coach reads confirmed goals, shots, attacking moves and cards from each completed match in this session. It retains short event descriptions in memory without the video frames. Ask “Who scored in match 1?” or “Show cards in game 2”. Tests cover match selection, empty results, own goals, cards and guest requests. The answers use local templates.

The existing Big Five challenge is the only draw covered by these odds. All five stages now list each opponent's chance before play, including zero for collected opponents. A win guarantees its token. There is no pack store or paid chance. E412 stays open for any future pack-specific disclosure and verification.

## Friends, football chat and coach calls

### Playing with a friend

1. Both players sign in with separate accounts. Guest play supports a local two-leg tie. Leaving a guest session discards guest progress.
2. Open **Friends · UCL**. One player creates a 15-minute invite and copies it privately. The other accepts it. Refresh friends. Search uses private nicknames for existing friends only.
3. Both players open **Football chat** and enable it. Tap or type an exact listed phrase. Other drafts are rejected on-device. The server accepts only ten numeric phrase codes. Chat lasts up to 20 minutes. It shows up to eight messages and limits each sender to one message per two seconds. Expiration prevents reading the old messages. The stored codes are cleared when chat restarts, either friend turns it off, either mutes or blocks, or the friendship is removed.
4. Choose **Champions League · Head to head**. Select a club and invite. The visitor refreshes and accepts with another club. The host refreshes and hosts. The visitor joins, steers the away attack on a tactical map, passes and shoots. AI fills the other roles. This is an unranked exhibition. Chat remains available inside the match.

### Talking to the coach

Open **AI Coach** and type a question, or select **Call coach** and tap **Talk** for each turn. The call uses an installed local English voice and local US English speech recognition where available. No microphone audio is uploaded by the game. On unsupported devices use typing. The browser can optionally classify questions on device. Replies use game data and reviewed text. No external OpenAI call service is connected.

Try “Sell Xavi” with a receipted signing. Check the price and original currency. Choose **Review sale** and confirm, or keep the player. A voice command alone cannot sell. Ask “Who scored in match 1?” or “Compare games” to review completed session matches.

### Verification and rollback

The connected project has the private_friend_football_phrases migration. Live grants confirmed authenticated execution, anonymous denial, no authenticated direct reads and row security enabled. The isolated PostgreSQL tests cover consent, refusal of arbitrary content, rate limiting and muting. The two-browser test uses simulated identities and the actual SQL. Live two-account play, connection recovery, microphone quality and physical mobile controls need verification before release. The voice test uses simulated browser speech APIs. To disable chat, revoke authenticated execution of public.of_phrases30(text,jsonb) through a reviewed migration. Rolling back the client does not roll back the database.
