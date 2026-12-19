![Neon Heist. A courier in a yellow hood runs from a drone with a violet data cartridge.](assets/brand/repo-header.png)

# Neon Heist

Steal data cartridges, dodge patrol drones and reroute doors to escape a shifting neon maze.

**Single-player** · TypeScript · Three.js · Browser · [MIT](LICENSE)

> **M5 · Arcade polish** is playable locally. Play the original Switchyard or generate a floor with one required cartridge, two bonuses, one patrol and a pair of gates. Requires WebGL 2. Play with a keyboard or the on-screen controls.

[Design guide](DESIGN.md) · [Switchyard HUD concept](assets/brand/switchyard.png) · [Social card](public/neon-heist-social.png)

## The job

You slip into the Switchyard, a records depot under a shuttered rail station. A patrol crosses the aisle between you and a violet cartridge. Wait behind the racks for the beam to pass or take the long way around. Once you have the data, get back to the lift.

Relay A cuts four steps off the trip to the cartridge. Opening the north shortcut shuts the south passage across the patrol aisle. Time it well and the drone stays on the far side of the shutter. Throw it too late and the drone keeps guarding the lift.

## Controls and sessions

Choose **Start heist** for the Switchyard or **New facility** for a generated floor. Bookmark the generated URL to play it again. For example, append `?v=1&seed=1` to the local address. The button and HUD show the generator version and seed. Retry resets the whole run on that floor. Use **Switchyard** on the start screen to return to the original map.

Tap the pad, WASD or the arrow keys to step, hold to run and release to wait. While moving, tap a turn early to take the next opening. Use Escape or the pause button to pause and resume. Switching away pauses the run and clears held inputs. Return and explicitly resume to continue. Press R or choose Retry after capture or extraction.

Stand on or one step beside the opposing arrows in the top aisle. The two **A** signs preview the trade. Outward chevrons mark the gate that will open, inward ones the gate that will shut. Hatching means closed and split rails mean open. Press **Space** or tap **Relay A** to swap. If the gate is occupied, step clear or wait for the drone and press again.

The drone looks up to four cells down one aisle. Its lens turns before the beam switches on. Duck behind a rack when you see **Alarm**. The drone rushes to your last visible cell, marked by a broken ring. Contact or 360 ms of continuous exposure ends the run. Steal the upper-right cartridge to unlock the mint lift.

## Score attack

The two cartridges marked **+** are optional. Each cartridge you bring to the lift earns one point, up to three. Empty sockets stay empty until Retry. Capture loses the haul. Time does not affect the score.

Your browser keeps your highest score for each seed, generator version and rules version. Switchyard has its own best. Retry resets the floor and keeps the record. If storage fails, you can still play and see your score. The results will say **Local best unavailable**.

## Sound, motion and offline play

The speaker button mutes footsteps, scanner ticks and action cues without pausing. The HUD shows danger, loot, gate changes and results with sound off. Your device’s reduced motion setting removes decorative movement and pulses while the patrol keeps its normal timing.

Serve the production build at the site root over HTTPS or localhost. After the first online load finishes installing its service worker, reload or open a seed URL offline in the same browser. Reload starts a fresh run. Close all game tabs to let a waiting update take over. If site storage is blocked or cleared, reconnect to load the game. The development server does not install the worker.

No account, multiplayer, telemetry or game backend. The proposed static site is `heist.kodade.com`. No deployment yet.

## Run locally

Use Node.js 24 LTS with npm. Open the URL printed by Vite.

```sh
npm ci
npm run dev
```

In a second terminal run `scripts/accept.sh` to check TypeScript, test the floor and build `dist/`. Run `npm run preview` to inspect the production build. Three.js draws the static racks with an orthographic camera. SVG pieces move over the same grid. The route rules also run in Node without WebGL.

## Roadmap

- **M1** · First getaway
- **M2** · Paired doors
- **M3** · Seeded facilities
- **M4** · Score attack
- **M5** · Arcade polish

See the [build plan](docs/PLAN.md), [open issues](https://github.com/Kodade/neon-heist/issues) and [T3 Code handoff](docs/HANDOFF.md).

## Contributing

Read [AGENTS.md](AGENTS.md). Include repeatable tests and describe what you played in the browser. Original project code and assets use the [MIT license](LICENSE). See [credits](CREDITS.md) for dependencies and asset sources.
