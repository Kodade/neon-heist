![Neon Heist. A courier in a yellow hood runs from a drone with a violet data cartridge.](assets/brand/repo-header.png)

# Neon Heist

Steal data cartridges, dodge patrol drones and reroute doors to escape a shifting neon maze.

**Single-player** · TypeScript · Three.js · Browser · [MIT](LICENSE)

> **M0** displays a static floor in WebGL and tests its routes. The first playable chase is planned for M1.

[Design guide](DESIGN.md) · [Switchyard HUD concept](assets/brand/switchyard.png) · [Social card](public/neon-heist-social.png)

## The job

You slip into the Switchyard, a records depot under a shuttered rail station. A patrol crosses the aisle between you and a violet cartridge. Wait behind the racks for the beam to pass or take the long way around. Once you have the data, get back to the lift.

Later floors add paired security doors. Throw a relay to open a shortcut and a second door slides shut. You can cut off a pursuer or accidentally close your best way out. Optional cartridges tempt you to stay longer. Only what reaches the lift counts.

## Controls and sessions

The proposed controls are WASD or arrows to move, Space to switch a nearby relay, Escape to pause and R to retry after a run. Buffer an early turn until the next opening. A touch pad and separate action button are planned for smaller screens.

Each generated floor will have a repeatable seed. Replay the same patrols and compare local bests. No account, multiplayer, telemetry or game backend. The proposed static site is `heist.kodade.com`. No deployment yet.

## Run locally

Use Node.js 24 LTS with npm. Open the URL printed by Vite.

```sh
npm ci
npm run dev
```

In a second terminal run `scripts/accept.sh` to check TypeScript, test the floor and build `dist/`. Run `npm run preview` to inspect the production build. Three.js draws a shallow 3D maze with an orthographic camera. The route rules also run in Node without WebGL.

## Roadmap

- **M1** · First getaway
- **M2** · Paired doors
- **M3** · Seeded facilities
- **M4** · Score attack
- **M5** · Arcade polish

See the [build plan](docs/PLAN.md), [open issues](https://github.com/Kodade/neon-heist/issues) and [T3 Code handoff](docs/HANDOFF.md).

## Contributing

Read [AGENTS.md](AGENTS.md). Include repeatable tests and describe what you played in the browser. Original project code and assets use the [MIT license](LICENSE). See [credits](CREDITS.md) for dependencies and asset sources.
