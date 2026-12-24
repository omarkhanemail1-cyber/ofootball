# Bug tracker
Record ID, reproduction steps, expected/actual behavior, severity, status and fix commit.

## Open verification tasks
- Verify existing browser prototype and controls; no runtime test results recorded.
- Verify throw-ins and deferred offside enforcement against current source.
- Run starter module tests and verify integration when implemented.

- Day 2: fixed missing World Cup home selector and hardcoded tournament duration in source; runtime verification pending.

- Restored missing intro actions mount; browser verification pending.


## Nov 25 owner playtest feedback — Day 3 (Nov 26)
Owner reports penalty practice is random button guessing and cone dribbling is not playable. Prioritize fixing both alongside Day 3 stadium foundation: controllable aim/power/direction, goalkeeper saves/dives, playable cone course with movement, collision/checkpoints, timer and completion score. Begin with working gameplay and initial animations; full physics/AI integration remains Days 5–7. Test keyboard and touch; preserve existing modes until replacements work. Owner requested tomorrow, not implementation today. Bonus clubhouse preview remains unmerged and browser/deployment unverified.

- Master plan task 1: loose-ball pickup now checks eligible players on both teams before and after AI movement. Runtime acceptance remains open.
- Master plan task 2: pause and substitution controls could interfere with the goal freeze. The goal celebration now owns its restart and rejects duplicate scoring. Browser acceptance remains open.
- Master plan task 3: save contact now uses the pitch's physical axes and excludes contact after the ball reaches the goal line. Balanced save-rate testing remains open.
- Master plan task 4: removed the overlapping late-pitch chase and restricted automatic challenges to the assigned presser. Shot blocking and tactical acceptance remain open.
- Master plan task 5: the shared kickoff release rejects early calls and movement acceleration stays at zero during the lock.
- Master plan task 6: through-pass could initiate a home kickoff, and an older pass wrapper had a separate release path. Home kickoff now uses one ordinary-pass path.

- Day 1 open acceptance work includes the attacking-direction switch at halftime, offsides beyond the targeted receiver and substitution continuity. The [Day 1 review](docs/STATUS.md#seven-day-schedule--day-1-review) tracks remaining playtests.

- Social sign-in is blocked by provider configuration. Live Supabase settings
  reported Google, Apple and Facebook disabled. Email is enabled. See
  src/online/README.md for the required OAuth configuration. Confirm real
  sign-in on both hosts after the provider credentials and redirect URLs are set.

## Dec 23, 2026 · Day 30 review

Live Google login remains unavailable with the provider disabled. Callback fixtures passed. Physical device and reconnect checks remain open.

## Competition and coaching follow-up

Fixed invisible guest standings and incorrect first matches for odd league sizes. Regression coverage includes a three-team league.

## In-match chat input

Closing the chat left keyboard focus on the chat summary and blocked visitor movement. The pitch now takes focus again. tests/duel.py opens chat through visible controls, sends a phrase, closes chat and verifies away movement and shooting.
