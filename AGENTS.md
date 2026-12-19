# Neon Heist

Build a browser maze chase for one player. Start with [the handoff](docs/HANDOFF.md) and check [the plan](docs/PLAN.md) against current issues and source. M0 displays a static test floor.

## Local workflow

Use Node.js 24 LTS and npm. Run `npm ci` once, then `npm run dev`. Use `scripts/accept.sh` before submitting work. It runs the type check, Node tests and production build. Preview the result with `npm run preview`.

## Architecture

- Follow the [design guide](DESIGN.md) for the courier, patrols, HUD and web page. Build the Switchyard from the grid and use the illustration as a visual reference.
- Keep cell coordinates, walkability and simulation in `src/game/` without the DOM or Three.js. One cell is one world unit. Column increases rightward and row downward.
- `src/main.ts` draws the map. Use the simulation's grid for rendering, collisions, vision and route tests. Keep display timing independent of fixed simulation ticks.
- Use Node's test runner in `tests/`. Add seed and input trace fixtures when those features land.

## Review

Test inside corners, blocked sight and retries. Keep control and status labels in HTML. Record actual input devices, viewport, timing and playtest observations separately from automated checks. Update the handoff and README as milestones land.

Keep play local and single-player. Bundle assets locally and record sources in CREDITS.md. Leave hosting, releases, analytics and accounts outside gameplay work.
