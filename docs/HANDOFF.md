# Neon Heist · orchestrator handoff

Open Neon Heist in T3 Code. Start a fresh Astra 6.3 thread with this prompt.

```text
Orchestrate Neon Heist in Kodade/neon-heist. Work only in this checkout.
Read AGENTS.md, README.md, DESIGN.md, docs/PLAN.md and the current GitHub issues.
Check the branch and run npm ci and scripts/accept.sh with Node 24 before editing.
Start with the first unfinished milestone. At this handoff it is M1, First getaway.

Move through one fixed floor, steal the cartridge and escape past a patrolling drone. Show sight blocked by walls, a clean escape, a capture and an immediate retry. Use the Switchyard fixture. Give the player a choice between waiting in cover and taking a detour. Keep paired doors and procedural generation for later milestones.

Use the Switchyard illustration in DESIGN.md to check corner visibility. In that example, the courier at (3, 4) is safe and stepping south into (3, 5) enters the drone beam. Use the same visibility rules for the beam and detection.

Test buffered turns, blocked movement, sight at a corner, pickup before exit and retry after capture. Record a successful route and an intentional capture in the browser. Keep all game rules independent of the renderer.

Own integration and verification. Isolate worker changes in separate worktrees if delegating. Extend automated checks and play the result. Review the full branch diff and include a test plan, evidence and unverified behavior in the milestone PR. Follow the owner's merge workflow. Leave deployment and releases for explicit approval.
```

[Open issues](https://github.com/Kodade/neon-heist/issues) · [Build plan](PLAN.md) · [Design guide](../DESIGN.md) · [Acceptance script](../scripts/accept.sh)
