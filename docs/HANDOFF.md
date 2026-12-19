# Neon Heist · Arcade polish handoff

[M2 paired doors](https://github.com/Kodade/neon-heist/issues/2) adds relay A to the Switchyard. The starting gate configuration matches the M1 fixture. Check the [open issues](https://github.com/Kodade/neon-heist/issues) and [build plan](PLAN.md) before continuing.

## Verify M5

Run `scripts/accept.sh` with Node 24 and serve `dist/` from a fresh localhost port. Use a WebGL 2 browser at 1280 × 800, 375 × 667 and 667 × 375. Check Start, HUD, board, controls, results and focus rings without scrolling. Also check the longest seed label with `?v=1&seed=4294967295`.

At 375 × 500 and 360 × 480, start the longest seed and check that Pause stays on the same row as the seed and that the down arrow stays entirely on screen.

1. Load Switchyard. Wait for `navigator.serviceWorker.ready`, then stop the server. Reload. Verify the speaker, pause and lift symbols. Tap down twice, right twice and down twice about 215 ms apart. Expect the bonus, alarm, capture and focused Retry. Retry and check the same floor with empty inventory.
2. Hold right and tap down before column 5. Confirm the early turn. Release or cancel the held pointer. Check that movement stops. Switch away while holding a direction. Return and check a frozen timer, then use Resume or Escape. The courier waits until a new input.
3. Toggle mute while moving and while paused. Check the speaker state across Retry. With reduced motion enabled, verify static loot, instant gates and no pickup pulse. The patrol and sightline still move.
4. With the server still off, open `/?v=1&seed=1`. Repeat the M4 direct route using the pad and **Relay A**, then reload and repeat on keyboard. Verify score, best and Retry after both runs.
5. Restart the server with a changed build. Let the new worker install while the old game is open. Close all game tabs and reopen. Verify the new assets and only one Neon Heist shell cache. Test storage-disabled online play separately.

The [build script](../scripts/build-offline.mjs) versions the shell from the worker and shipped game files. The [worker](../src/sw.js) matches the root and index navigations across seed queries and exact game resources, including SVG symbols. Keep large promotional art outside the cache.

## Verify M4

Use the production preview and viewports below. On `/?v=1&seed=1`, start with a fresh browser profile and tap keys about 215 ms apart. Spaces between groups are for readability.

1. Press Start, tap `dddd`, press Space and take `dddddddddd ssssssss aaaaaaaaaa`. Check one recovered cartridge, time, score 1, local best 1 and Retry focus.
2. Press R. Check 0 / 3 and a locked lift. Tap `dddd` and press Space first to seal the patrol away. Take `aaaa ss ww dddddddddddddd ssssss aa dd ss aaaaaaaaaa`. Both **+** detours leave empty sockets. Expect score 3 and local best 3.
3. Reload and repeat step 1. The best should stay at 3. On Switchyard, try `ss dd ss` and stop. The first bonus leaves the lift locked. Capture shows the reason and Retry without a score or best.
4. Block site storage and repeat step 1. Check the score and “Local best unavailable”. Restore storage and retry. The [save tests](../tests/best.test.mjs) also simulate interrupted writes and malformed values.

On `/?v=1&seed=143`, tap `dddddd`, press Space and take `dddddddd ssssss aaaaaa ss aa`. The only approach through (13, 7) must stay clear. Expect score 1. The [seed tests](../tests/facility.test.mjs) replay both one-point and three-point escapes against the moving patrol on seeds 0–999.

[Scoring](../src/game/heist.ts) overlays pickups on the original grid. It reserves a route from the relay to the required cartridge and on to the lift, then places bonuses on reachable detours. Bump the rules version for changes to scoring or placement. [Local bests](../src/best.ts) use a separate marker per achieved score so a failed upgrade leaves the old record intact. Generated fallback floors still use the requested seed.

## Verify M3

Run the local checks and preview below. Choose **New facility** or open `/?v=1&seed=1`. The root URL, unsupported versions and invalid seeds select Switchyard. Version 1 accepts decimal seeds from 0 through 4294967295 (up to ten digits). Keep the URL for replay. Change the version if the candidate sequence or acceptance rules change.

1. On seed 1 press Enter and tap `dddd`, Space, then `dddddddddd ssssssss aaaaaaaaaa` at about 210 ms per key. The shutter keeps the patrol west of the return aisle. Check pickup at (15, 1), extraction at (5, 9) and Retry focus.
2. On seed 0 press Enter, tap `ss dddd ss` at the same pace and stop. Expect capture at (5, 5). Press R and check the same seed, full socket, south gate open, drone at (9, 5) and timer reset.
3. On seed 4294967295 check the long HUD label and relay preview after `ddd` in both small viewports. Reopen the root and run the fixed-floor checks below.

[Generator v1](../src/game/facility.ts) tries up to 32 candidates. Both layouts must connect every aisle. An early swap also has to leave a route outside the patrol aisle. The [seed tests](../tests/facility.test.mjs) search position, inventory and gate state on seeds 0–999 and replay the north route against the moving drone. The [failure fixture](../tests/fixtures/isolated-lift.json) records seed 0, candidate 0. The lift's bottom aisle ends at column 11 with no opening above it. Candidate 6 passes. Seed 1219 exhausts the budget and uses Switchyard.

## Verify M2

Use Node 24, run `npm ci`, then `scripts/accept.sh` and `npm run preview`. Use a WebGL 2 browser with a keyboard at 1280 × 800, 375 × 667 and 667 × 375. Check that Start, the full floor, HUD and Retry fit without scrolling.

1. Press Enter, tap `dddd` at about 200 ms per step. The preview starts at (4, 1). At relay A (5, 1), confirm the north gate is hatched with outward chevrons, the south gate has split rails with inward chevrons and the hint names both changes.
2. Press Space before 1.72 seconds. The drone should stay east of the shutter, with its beam clipped. Press `d` then Space while standing in the north gate. Expect “Gate occupied” and no change. Continue with `ddddd ss dd ww dd` and return via `ssssss aa ss aaaaaaaaaa ww aa ss`. Expect unseen extraction. Press R and check the original gates, clock, patrol and loot.
3. On retry try Space twice while standing on A. Verify both directions and the matching preview. Pause with Escape and check Space cannot change the gates. Resume with Escape. The drone occupies (4, 5) from tick 86 through 97 on its first pass. During that window the hint should block the swap. Wait for it to clear and press Space again. The drone now patrols the lift side.
4. The [relay tests](../tests/relay.test.mjs) cover both patrol sides and both layouts. The [simulation](../src/game/heist.ts) checks reachability in the proposed configuration before swapping. Walkable steps are reversible, so one search must reach the drone, lift and any remaining cartridge.

## Verify M1 without using Space

1. Choose **Start heist**. Move down two, right two and down one. At (3, 4) the westbound beam passes below the hood. Enter (3, 5) during the sweep and stop. Expect Alarm, a frozen beam, the capture reason and focus on Retry. Press R to reset the patrol, clock and cartridge.
2. Tap one key per cell, about 190 ms apart. Follow `dddd ss dd ww dddd ss dd ww dd` to the cartridge. Check the empty socket, 1 / 3, solid lift border, arrow and “Reach the lift”.
3. Take the south route with `ssssss aa ss aaaaaaaaaa ww a`. Wait at (2, 7) for the drone to clear (1, 7) heading north, then use `a ss`. Check Extracted and the final time.
4. On another run, return from the cartridge with `aa ss aa ww aaaa ss aa ww aaaa ss dd s`. Wait at (3, 4) until the drone passes east, then use `s aa ssss`. Try an early turn while holding forward. Escape pauses and resumes. Switching away should pause until explicit resume.

5. For a continuous escape, start tapping immediately on retry. Use the pickup sequence in step 2, then `aa ss aa ww aaaa ssss aa ss dd ss aaaa ww aa ss` without stopping. Keep the same 180 or 190 ms cadence from the first move through extraction. Expect Unseen all the way to the lift.
6. On retry, hold D and tap ArrowRight. Keep holding D and check that the courier continues east. Tap down before column 5 and check that the courier turns at the opening. Blur and resume with Escape. Movement should stop until a new press.

The [simulation](../src/game/heist.ts) runs in 20 ms ticks. The courier moves every 180 ms. The patrol moves every 240 ms and previews each change of direction for 120 ms. Both detection and the SVG beam use `sight()`. The [tests](../tests/heist.test.mjs) cover the locked lift, a rushed approach, both waits, every tick of the continuous escape and losing sight.

Keep device observations and timings separate from automated results in the PR. Distinguish simulated input and viewport emulation from physical phone measurements.

[Production](https://heist.kodade.com/) uses direct uploads of `dist/` to the Cloudflare Pages project `neon-heist` on branch `main`. A git push alone does not publish. Check offline seed navigation on Pages because it redirects `/index.html` to `/`. Leave future deployments and releases for explicit approval.
