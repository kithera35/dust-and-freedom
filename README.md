# Dust & Freedom 🤠

A browser-based, low-poly 3D Western sandbox set in Dry Creek, New Austin Territory. Built with Three.js.

## Play
Open the game through GitHub Pages, or run a local web server from the project folder. Because the game uses JavaScript modules, do not open `index.html` directly with `file://`.

For local play:
```bash
npx serve .
```
Then open the local URL printed by the server.

## Controls
- **WASD / Arrow keys** — move
- **Mouse** — look around (click the game to capture the pointer)
- **E** — interact with people, doors and horse
- **Left click** — shoot
- **Shift** — sprint / ride faster
- **Esc** — release the mouse pointer

## Current 3D features
- Third-person 3D camera and low-poly frontier town.
- 3D Dry Creek with desert, rocks, hills, cacti, town buildings and a stable.
- Horse mounting and riding.
- Deer roaming the outskirts; aim and shoot to hunt, with a pelt reward.
- Sheriff bounty for Silas Reed.
- Enterable saloon with a separate 3D interior.
- Bartender, poker players, poker-card deal animation and animated piano player.
- Optional original synthesized piano melody (toggle **PIANO ON**).
- General store, hotel, ammunition, food, whiskey, health and reputation.

## Technology
- Three.js `0.187.0` loaded as an ES module from jsDelivr.
- No external model or texture downloads are required; the prototype builds its low-poly scene procedurally.
- This is an early playable vertical slice. Save persistence, richer quests, combat AI and expanded frontier areas are planned.
