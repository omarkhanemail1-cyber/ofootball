# Testing
Run `node --test tests/*.test.mjs` with Node 20+. Serve root with `python -m http.server 8000`. Open browser console, navigate menu, choose league/club/kits/lineup, start match, verify movement, pass, shoot, tackle, pause and restart. Record device/browser and failures. No runtime results recorded yet.

## Day 19 combined regression

Serve the repository with `python -m http.server 8081`. Install Python Playwright and system Chromium. Run these from the repository root.

- `node --test tests/*.test.mjs` covers schedules, standings, economy, input, calendar and messaging policy.
- `python tests/session1.py` covers classic matches. `python tests/session2.py` requires WebGL and writes the four-style portrait to /tmp/hairstyles.png.
- `python tests/day19.py` exercises match events, a saved league, simulated controller and accelerated match states. It checks controller disconnect and the optional birthday selector on the default page.
- `python tests/touch.py` starts from a portrait rotation prompt and a small landscape viewport. It taps through Club Hub, Football Universe and kickoff in Chromium emulation, then checks simultaneous movement and sprint followed by orientation interruption.
- `python tests/full_match.py` plays a three-minute classic match using keyboard actions and the live clock. Allow six minutes for stoppages and celebrations.

### Hardware acceptance still required

On physical iOS Safari and Android Chrome, record device, OS and browser. Check rotation, safe areas and multi-touch stick plus sprint/pass. Play through halftime, resume after backgrounding, and check score retention, touch release, substitutions and final results in classic and 3D. Record observed performance. On a standard gamepad test A/B/X, trigger, D-pad, both stick axes, pause, unplug during a charge and reconnect. Do not use simulated inputs as evidence of physical device acceptance.

## Day 20 checks

Serve the repository root on 8081. Use system Chromium and Python Playwright, with WebGL available. Run the Day 19 suites above and the following checks.

- `node --test tests/*.test.mjs` covers purchases, privacy, controls, scheduling, mock provider callbacks and HTTP policy enforcement.
- `python tests/day20.py` covers the guides, roadmap, settings, sample balance, lineup, keyboard events, fullscreen interval, final report, standings and replay trim. Test-only currency is isolated in the browser context.
- `python tests/day20_render.py` inspects WebGL models, stadium and shirt customization, pitch and boot colours, flags, audio toggle, walkout, net reaction and training. Browser-only instrumentation makes internal meshes accessible for assertions.
- `python tests/day20_match.py` sets up defenders and deterministic shot outcomes, then checks support runs, block shape, dives, saves, awards and recorded results.

Run real-device checks from the previous section and repeat keyboard tests on Windows with focus loss, multiple movement keys, shooting and fullscreen exit. Live account verification requires registered HTTPS origins and provider credentials as described in src/online/README.md. Do not put credentials in Git. Multiplayer testing requires an approved pairing and delivery service. Keep chat off until moderation, consent, parental controls, block and report checks have passed.

## Day 21
Use a fresh browser context and the Day 19 server setup. Run python tests/day21.py for the directory, street court, CPU draw, match HUD, pause, end switch and comeback clock. An optional URL argument runs this suite against Pages. Run python tests/day21_extra.py for collection persistence, jackpot, sponsor goals, touch pause, free kick wall, cards, slide tackle, keeper spacing and laboratory. Run python tests/day21_hud.py for tutorial expiry, keyboard hints, tournament awards and opt-in score preparation. The extended tests/day20_render.py inspects the actual 3D cameras, weather, ball return, labels, zoom, nets, tunnel entrance and cone course. Accelerated fixtures and emulated touch do not cover a physical phone or gamepad. Account tests use provider fixtures.

## Phone, controller and sign-in acceptance
Open Settings & Support → Phone & controller test. Hold two fingers inside the test area, rotate, release and confirm the count returns to zero. Connect a standard gamepad, activate it, move in four directions and use A, B, X, RT and Start. Check the nine actions, release, unplug and reconnect. Play a fixture with each device, including kickoff, a sprint while steering, a shot, pause and resume. Confirm rotation or disconnection clears held inputs.

Open My Profile → Sign in and privacy. Check each enabled provider for successful return, cancellation, reload and sign-out. Use a professional Instagram account for Instagram. A setup-pending label is not a successful login. Report browser, device and action that failed, omitting credentials, account details and callback URLs.

## Day 22
Run the existing port 8081 setup and Node 24 suite. Run python tests/day22.py, python tests/day22_match.py, python tests/day20_render.py and python tests/cloud_account.py. The first script also accepts a deployed game URL. Use npm ci --prefix tests/db22 and node tests/db22/check.mjs from the repository root for the isolated database test. It uses synthetic identities in disposable PGlite, never real Supabase users.

For live acceptance, use separate browser profiles with two confirmed email accounts and disposable game progress. In My Profile → Sign in and privacy, sign in and back up a completed match, then sign in to the same account in another profile and check the backup time before restoring. Restore replaces local records, squad and career data. Confirm results, formation, XP and wallet after reload. Verify the second account cannot see this backup. Create a 15-minute invite, accept it on the second account, refresh, host, join, refresh again and play both fixtures within 24 hours. Check both scores and remove the friend. Never post invitations publicly.

Under Club Hub choose Player & manager careers. Under Football Academy try the referee decisions. In the World Cup use Custom World Cup draw before picking a nation. Select Goal of the Week from Match Centre after scoring. In normal 3D mode win a match and choose Watch pitch celebration. Check low effects suppresses it.

## Days 23–26

Serve the repository root with python -m http.server 8081. In a separate terminal use Node 24, Python Playwright and Chromium on PATH.

```sh
node --test tests/*.test.mjs
npm ci --prefix tests/db22
node tests/db22/check.mjs
for name in football26 match26 acceptance26 keepers26 broadcast26 celebration26 cloud_account day19 day20 day20_match day20_render day21 day21_extra day21_hud day22 day22_match touch keyboard phrases full_match
do
  python "tests/$name.py" || exit 1
done
```

Use fresh browser contexts. The keeper matrix is deterministic. The optional argument to celebration26.py is a screenshot destination. football26.py accepts a public game URL. Avoid the optional --proxy flag outside the isolated proxy environment. For private challenges use two consenting test accounts and a disposable group. Verify joining and completing all three fixtures, score comparison, mute, block, and re-invitation after unblocking. Use an isolated test project for reports. Use real phones and an iPad to check rotation, control overlap, match completion and sustained performance. See DAYS23-26.md for the precise open list.

## Private clubs and handsets

Serve port 8081 and install the db22 test dependencies as above. Run node tests/db22/check.mjs, python tests/paired.py, python tests/measure.py and python tests/cloud_account.py. The paired test runs PostgreSQL in memory and invokes the production club panel from two Chromium contexts. The measurement test advances the clock for automation.

For E203, sign in with two consenting test accounts on GitHub Pages. Pair using a one-time code. In Refresh friends open Pro Clubs · Friends World Cup. Invite, accept, refresh and host. On the second device refresh and join. Test arrow movement and slash for a pass. Complete all eight games with knockout victories and check that both devices see the same history after reloading. The captain must keep the game open. A polling delay is expected.

For physical testing, open Settings & Support, Match performance test, Measure next match. Play a full match on a phone and iPad using touch. Rotate and interrupt a gesture. Return to the panel to review the frame timing and touch counts. Battery level may be unavailable. The feature keeps only aggregate information in the tab. No device results are transmitted.

## Squad and display regression

Use `python tests/squads.py`, `python tests/pitch_view.py`, `python tests/studio27.py` and `python tests/mix.py` with localhost port 8081. The first two and mixer also accept a public base URL. Use `python tests/after_trailer.py SUITE` for football26, day20_render, day21, session2, measure, touch and cloud_account. This helper bypasses the profile screen only in the test context.

The game reads committed snapshots offline. To refresh, run `python tools/squad_snapshot.py /tmp/football-rosters` with a fresh scratch directory. Review the competition editions, team order and palettes before committing. If the source order changes, reconcile colors before accepting the update. The roster test compares the game with the data file. It does not attest to current registrations.

For physical testing use Controls → Test my device and Controls → Measure match performance. Test all ten inputs, including the upper face button for Skill. Test gesture cancellation, orientation changes, fullscreen exit, a full touch match and the battery report on actual devices. The browser may withhold battery information.
