# Neon Heist build plan

[Overview](../README.md) · [Milestones](https://github.com/Kodade/neon-heist/milestones) · [Agent handoff](HANDOFF.md)

## First decision to test

A patrol blocks the short route. Wait in cover for its sweep to pass or take the longer route around it. The player should be able to explain why a drone saw them. Once this works, introduce the relay that opens one corridor by closing another.

| ID | Deliverable | Depends on | Done when |
| --- | --- | --- | --- |
| M0 | Scaffold and acceptance checks | — | Build static files, render the Switchyard test floor and verify a route through the cartridge to the exit. |
| M1 | First getaway | M0 | Move through one fixed floor, steal the cartridge and escape past a patrolling drone. Show sight blocked by walls, a clean escape, a capture and an immediate retry. |
| M2 | Paired doors | M1 | Use one relay to trade an open gate for a closed one. Show both affected passages before committing. Keep the runner and drones clear of closing gates and preserve an escape route. |
| M3 | Seeded facilities | M2 | Generate repeatable floors with patrols, paired doors and a reachable objective. Check at least 1,000 seeds for a route through the pickup to extraction and replay a failing seed as a fixture. |
| M4 | Score attack | M3 | Offer optional cartridges and score only extracted loot. Save local bests by seed and rules version. Verify retries, interrupted saves and storage-disabled play. |
| M5 | Arcade polish | M4 | Complete keyboard and touch controls, audio cues, reduced motion and pause behavior. Verify small and large screens, offline replay after first load and the static production build. |

## Simulation and rendering

Use the hand-authored Switchyard as a permanent fixture. Use four-way movement with buffered turns. Express drone paths, blockers and doors in the same coordinates. A patrol losing sight should investigate the last visible cell. Reset the full simulation on retry.

Keep floor generation deterministic from the seed and generator version. For reachability, search states containing position, collected objective and gate configuration. A connected floor alone cannot establish that a moving patrol is fair. Play representative seeds and keep a bounded fallback floor.

Use Three.js for the orthographic scene and an HTML HUD for controls, labels and results. Measure on a real phone before enabling expensive post-processing. Keep saves optional and local.

## Delivery

Use one issue and PR per gameplay milestone. Run `scripts/accept.sh` on the complete diff and include a repeatable manual playtest. Check that the build works from static files served over HTTP. Record frame pacing and keyboard or touch results on the actual devices used. No deployment is part of these milestones.
