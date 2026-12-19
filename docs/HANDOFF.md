# Neon Heist · Switchyard handoff

M1 implements [First getaway](https://github.com/Kodade/neon-heist/issues/1). Check the [open issues](https://github.com/Kodade/neon-heist/issues) and [build plan](PLAN.md) before picking up M2. Keep the Switchyard as a regression fixture when paired doors land.

## Verify M1

Use Node 24, run `npm ci`, then `scripts/accept.sh` and `npm run preview`. Open the printed URL in a WebGL 2 browser. Test at 1280 × 800, 375 × 667 and 667 × 375 with a keyboard. Check that Start, the full floor, HUD and Retry fit without scrolling.

1. Choose **Start heist**. Move down two, right two and down one. At (3, 4) the westbound beam passes below the hood. Enter (3, 5) during the sweep and stop. Expect Alarm, a frozen beam, the capture reason and focus on Retry. Press R to reset the patrol, clock and cartridge.
2. Tap one key per cell, about 190 ms apart. Follow `dddd ss dd ww dddd ss dd ww dd` to the cartridge. Check the empty socket, 1 / 1, solid lift border, arrow and “Reach the lift”.
3. Take the south route with `ssssss aa ss aaaaaaaaaa ww a`. Wait at (2, 7) for the drone to clear (1, 7) heading north, then use `a ss`. Check Extracted and the final time.
4. On another run, return from the cartridge with `aa ss aa ww aaaa ss aa ww aaaa ss dd s`. Wait at (3, 4) until the drone passes east, then use `s aa ssss`. Try an early turn while holding forward. Escape pauses and resumes. Switching away should pause until explicit resume.

5. For a continuous escape, start tapping immediately on retry. Use the pickup sequence in step 2, then `aa ss aa ww aaaa ssss aa ss dd ss aaaa ww aa ss` without stopping. Keep the same 180 or 190 ms cadence from the first move through extraction. Expect Unseen all the way to the lift.
6. On retry, hold D and tap ArrowRight. Keep holding D and check that the courier continues east. Tap down before column 5 and check that the courier turns at the opening. Blur and resume with Escape. Movement should stop until a new press.

The [simulation](../src/game/heist.ts) runs in 20 ms ticks. The courier moves every 180 ms. The patrol moves every 240 ms and previews each change of direction for 120 ms. Both detection and the SVG beam use `sight()`. The [tests](../tests/heist.test.mjs) cover the locked lift, a rushed approach, both waits, every tick of the continuous escape and losing sight.

Keep device observations and timings separate from automated results in the PR. Touch, sound, offline replay and physical-device checks remain for M5. Leave deployment and releases for explicit approval.
