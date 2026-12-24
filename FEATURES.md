# Feature tracker
Status labels: existing/unverified, starter/unintegrated, planned, verified complete.

| Feature | Status |
|---|---|
| Browser menu, league selection, kits, lineup UI, 2D match | Existing/unverified |
| Economy helpers and group standings | Starter/unintegrated |
| 3D renderer, models, movement and physics upgrades | Planned |
| Referee, VAR and complete rules | Planned |
| World Cup groups, knockouts and final | Planned — priority |
| Women's leagues and squad builder upgrades | Planned |
| Wallet, transfer market, Big Five and jackpot integration | Planned |
| Cinematic, audio, career, safety and multiplayer | Planned |

See docs/DEVELOPMENT_PLAN.md for all milestones. Mark complete only after testing.

- Home soundtrack shortcut: implemented, runtime unverified. Integrated licensed soundtrack remains planned.

- Broadcast scoreboard, derby labels and day/night pitch toggle: implemented in browser prototype, runtime unverified; not full 3D lighting.

- Settings centre, random opponent and club match duration: implemented, runtime unverified. Trophy cabinet: placeholder, no award integration yet.

- Day 2 dashboard and direct World Cup tile implemented in source; runtime verification pending.

- Day 2 build 2026.11.25.3: added global club search, session favourites, completed-match history (50 recent), streaks, in-app notices, quick Barcelona–Real Madrid setup, keyboard guide and roadmap tracker. src/home-extras.js loads after world-cup.js. Syntax and static ID checks passed; browser and deployment verification pending. Session data resets on reload; controller and account support remain planned.

- Build 2026.11.25.5: optional midnight menu theme, five session achievements, goals/conceded/clean sheets/win rate statistics and prototype kit preview. No rewards or images added. Syntax and static ID checks passed; runtime and deployment pending.

- Build 2026.11.25.6: custom cross-league fixture, random match, club rematch, recent five-match form, personal records, session challenges, database counts and searchable move guide. Session only, no rewards. Syntax and static ID checks passed; browser and deployment pending.

- Build 2026.11.25.7: match-tools.js adds pitch colors, weather overlays, arena styles, scoreboard styles, low effects, fullscreen, accessibility, goal messages, ceremonial coin toss, halftime stats, result summary and pause controls. Syntax checked; browser verification pending. Remaining requested extras: boot color, captain, man of match, penalty shootout, goalkeeper/free-kick/passing training, custom tournaments, league table, international friendlies, flags, countdown and custom keyboard controls. Keep on roadmap until implemented and tested.

- Builds .8–.9: international friendly setup, flags, captain and boot styling, session standings, direction guessing drills, tournament draw, team award, timed kickoff and configurable movement letters. Individual awards, playable custom tournaments, realistic drills, full action remapping and browser testing remain pending.

- Match loose-ball recovery includes both teams and eligible goalkeepers. Browser verification pending.
- Goal celebrations hold the match until the conceding team's kickoff setup. Browser verification pending.
- The 3D goalkeeper dive follows the goalkeeper decision in the match engine. Gameplay balance and animation acceptance are pending.
- Defensive pressure uses the assigned presser for automatic challenges and keeps separate cover assignments.
- Kickoff stays locked until the countdown expires and the appropriate side initiates play.
- Home kickoff uses J or the on-screen Pass button. Autoplay waits until the kickoff is taken.

- Day 1 preview includes halftime statistics and an away second-half kickoff pass, penalty keeper positioning, targeted-receiver offside checks and role-aware bench selection. See [Day 1 review](docs/STATUS.md#seven-day-schedule--day-1-review) for verification and gaps.

## Dec 23, 2026 · Day 30 review

Friend duels use private invitations and AI support. Coach questions are processed locally. The market uses fixed prices, distinct players per batch and local order history. There is no exchange between users.

## Competition and coaching follow-up

The 11 signings fill a 4-3-3. Three fictional academy players use the existing lower tiers. Compare games uses two session results and explains a drill.

## Friends and coach calls

Friends · UCL links private invitations, club choice and opt-in football phrases. AI Coach supports local voice turns, typed questions and confirmed player sales.
