# Neon Heist

![A hooded courier escapes a patrol with a stolen cartridge.](assets/brand/repo-header.png)

Give the player a clean read on the next turn. A yellow figure, a violet cartridge and a red sweep of light tell the story on the poster. The same three shapes should tell a player where to go and when to move.

## The Switchyard

![A yellow courier waits one step above the drone beam. The violet cartridge is at the top right and the lift is at the bottom left.](assets/brand/switchyard.png)

This is a HUD illustration built on the [17 × 11 test floor](src/game/floor.ts). M0 renders a static map. The illustration shows a proposed moment 18 seconds into M1.

The courier waits at column 3, row 4. The drone faces west at (7, 5). The next step south crosses the beam. Wait for the sweep or double back north and go around the racks. Index cells from zero at the upper left. The cartridge is at (15, 1) and the lift at (1, 9).

### What the player sees

| Element | Read at a glance | Behavior |
| --- | --- | --- |
| Courier | Acid hood, dark mask, two rising visor bars | Face the next committed direction. Keep a small ground shadow centered on the occupied cell. |
| Patrol | Ivory shell with one orange lens | Turn the lens before sweeping. A thin rim and broken center line outline the translucent cone. Clip it at the first opaque wall or closed gate. |
| Cartridge | Violet cassette with three white contacts | Float above a shallow socket. Leave the dark empty socket on pickup. Count each ID once. |
| Lift | Mint dashed square with a padlock | After pickup, swap the lock for an exit arrow, draw a solid perimeter and change the instruction to “Reach the lift”. |
| Relay · M2 | Opposing arrows with a paired letter | Preview both doors while in range. Open gates have split rails, closed gates have full diagonal hatching. Let the player see which passage they will lose. |

Keep the camera orthographic with north up. Use a shallow tilt so the south face of each rack is visible. A wall must never obscure the courier in the next cell. Render one unit per cell and reserve at least 70% of each passage for free space. Use the same visibility calculation for detection and the drawn beam. Test the last safe cell at the corner in the illustration.

Treat wall lights, scratched panels and vent grilles as background. Keep the brightest marks on moving pieces and the current objective. Favor baked details and shared geometry. Disable bloom first if frame time rises. Preserve the beam boundary and visor when effects are off.

## Identity and exports

- [Courier badge](assets/brand/mark.svg) — Keep the angled hood, black face and two parallel slashes together. Allow one visor bar of clear space on all sides. Use the simplified icon at 32 px and below.
- [Wordmark](assets/brand/wordmark.svg) — Set NEON in warm white over acid HEIST. The letters are custom outlines with a ten-degree lean. Keep both rows aligned. Below 160 CSS px use the badge and a text title.
- [Getaway](assets/brand/getaway.png) — Use the empty left side for type. Preserve the cartridge, mask and drone in a wide crop. On a phone, stack the title and illustration and crop the dark left side first.
- Use the Ködade Arcade imprint once per composition. Keep the ink texture and speed lines on promotional art. Leave the playable aisles clear.

| Use | Source |
| --- | --- |
| Repository · 1600 × 500 | [Header](assets/brand/repo-header.png) |
| Large link card · 1200 × 630 | [Sharing image](public/neon-heist-social.png) |
| Browser | [SVG](public/icons/favicon.svg) · [16 px](public/icons/icon-16.png) · [32 px](public/icons/icon-32.png) |
| App | [180](public/icons/icon-180.png) · [192](public/icons/icon-192.png) · [512](public/icons/icon-512.png) · [1024](public/icons/icon-1024.png) |
| HUD | [Symbols](public/icons/instruments.svg) · cartridge, drone, lift, relay, seen, clock, lock |
| Menus | [Controls](public/icons/controls.svg) · play, pause, restart, sound, muted, expand, close |

Use the SVG symbols by ID with `currentColor` in a 24 × 24 view box. Give each icon-only button an accessible name. Keep the large illustrations out of the initial game bundle. The sharing card lives in `public/` for a stable URL.

## Color and type

| Ink | Hex | Role |
| --- | --- | --- |
| Black plum | `#100B19` | Page, floor shadows and lettering on bright actions |
| Paper | `#F8F3EB` | Headings, neutral controls and drone armor |
| Voltage | `#E6FF19` | Courier and primary action |
| Ultraviolet | `#C38AFF` | Data, cartridge count and relay preview |
| Alarm | `#FF5736` | Lens, sweep and pursuit |
| Mint | `#75F6D0` | Lift, unseen state and keyboard focus |

On black plum, paper has 17.5∶1 contrast, voltage 17.2∶1, ultraviolet 7.7∶1, alarm 6.2∶1 and mint 14.6∶1. Use solid backing behind labels. Pair every alert with a distinct shape and a word.

| Role | Type | Size / line height |
| --- | --- | --- |
| Headings | Space Grotesk 700, system-ui, sans-serif | 36 / 40 px, compact 24 / 28 |
| Body and actions | Space Grotesk 500–700, system-ui, sans-serif | 18 / 26 px, compact 16 / 24 |
| Counter and timer | IBM Plex Mono 600, ui-monospace, monospace | 26 / 32 px, compact 18 / 24 |
| Labels and keys | IBM Plex Mono 600, ui-monospace, monospace | 14 / 20 px, 0.08em tracking |

Use tabular figures and reserve room for two timer digits on each side of the colon. The exports include rendered lettering. Use fallbacks until self-hosted fonts and their license notices are included.

## Play screen

Use an 8 px spacing grid and 24 px desktop gutters. Keep the HUD in HTML outside the canvas. Put floor and name on the left, then detection state, cartridge count, elapsed time and pause. Below the map, use one short objective and contextual key hints. Keep the entire floor visible.

- **Unseen** — Open eye and mint label. Footsteps and an intermittent scanner tick carry the rhythm.
- **Spotted** — Switch to a filled lens, ALARM label and two rising notes. Show the last visible cell during search. Announce state changes once, never each timer tick.
- **Captured** — Freeze the final sightline. Explain what caught the courier and offer Retry on the same seed. Focus the retry control.
- **Extracted** — Show recovered cartridges and elapsed time. Add score and local bests at M4. Preserve the run when the player opens the pause menu.

Use a 120 ms pickup pulse and a 160 ms gate transition. Reduced motion removes bobbing, shake, flashes and decorative trails. Keep the directional sweep visible at normal simulation speed. Offer independent mute, pause on focus loss and resume only on explicit input.

## Web page

Lead with a compact Ködade Arcade imprint, the wordmark and a single invitation to steal the cartridge and escape. Place the courier on the right. Use a maximum width of 1200 px, 32 px gutters and a 40% text column. Until there is a playable build, label the preview and link to the source. Once playable, lead with **Start heist**. Keep controls, accessibility settings and the repository link within easy reach.

Below 720 px use 16 px gutters and stack the title and art. During play collapse the full heading to the floor number and wrap the HUD into two rows. Reserve space below the board for a four-way pad and relay button at M5. Respect display safe areas. Use 48 px minimum targets, a 3 px mint focus ring with a dark gap, a pressed offset of 2 px and plain language for disabled actions. Return focus after closing a dialog.

## Acceptance

Inspect the hero and link card at thumbnail size. Test 375 × 667 and 1280 × 800, keyboard-only operation, muted audio, motion reduction and a failed WebGL context. Verify a drone cannot see through a wall or around the corner. Confirm the player can identify the courier, loot, exit and danger in grayscale. Record physical touch and performance results separately from desktop emulation.
