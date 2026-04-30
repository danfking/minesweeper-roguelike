# Boom Town

> Tactical Minesweeper Roguelike. Classic minesweeper deduction wrapped in a Balatro-shaped scoring loop, dressed in a Windows 95 + CRT casino aesthetic.

![Status](https://img.shields.io/badge/status-polished_PoC-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

[**Live demo →**](https://danfking.github.io/minesweeper-roguelike/)

![Gameplay](docs/gameplay.png)

*Mid-recon, sector 1. Score floats above the grid, classic Win95 minesweeper smiley keeps watch, CRT scanlines and chromatic aberration over the top.*

## About this project

This game, like most of the others in my side-projects work, is an experiment in fully agentic generation. What's interesting about Boom Town specifically is that the agentic-coding loop and the polish target landed close enough together for the result to actually feel finished. The aesthetic ("Windows 95 meets Las Vegas") is tight enough to give the agent suite something concrete to converge on, and minesweeper itself is a small enough rule set that there's no room for the systems to drift away from each other.

So read this README in two layers. There's the game (which is the most playable thing in my side projects shelf) and the meta question (what kind of project shape lets the agentic loop close cleanly). The shape is more interesting than I expected.

## What it is

Minesweeper, but with a Balatro-style score loop bolted on. You play eight sectors of three operations each. Each op is a fresh minesweeper board with a point target. Reveal tiles to find the safe cells, flag the mines, and score points based on the patterns you trigger. Twelve pattern types are detected automatically (full row, full column, four corners, etc.), and your relics multiply the score in the now-familiar Balatro grammar (chips times mult, with multipliers chained late).

Between ops you visit the shop. Buy relics that change scoring, gadgets that change the play, requisitions that change the run economy. Lose all four lives by hitting mines, you're out. Beat the sector-eight boss, you win.

## Why I built it (the game question)

I wanted to know whether Balatro's scoring grammar could carry a different base game. Minesweeper was a small, fixed-input puzzle: the only currency you have is information. Bolting Balatro on top changes the felt purpose of every click. You stop trying to "clear" individual boards and start trying to compose them, deliberately revealing tiles in the order that triggers the most pattern overlaps. The deduction is intact, the *intent* is different.

(There's a deep-sea sibling of this experiment, [abyssal-signal](https://github.com/danfking/abyssal-signal), that asks the same question with a different aesthetic. Boom Town is the more polished version.)

## How to run it

```bash
git clone https://github.com/danfking/minesweeper-roguelike.git
cd minesweeper-roguelike
npm install
npm run dev
```

Then open `http://localhost:8095`.

For a built version, `npm run build` and `npm run preview`. The Electron packaging (`npm run electron:dist`) targets a future Steam release.

## Controls

- **Left click** — reveal tile (sonar ping)
- **Right click** — flag / unflag
- **Click smiley** — currently decorative, watches you play

## Tech stack

- Pixi.js 8.x for the rendered game layer (sprites, GLSL shader filters, WebGL)
- Vite for dev server and build
- Vanilla ES modules, no framework
- Custom event bus for cross-system communication
- Custom shaders: CRT scanlines, chromatic aberration, holographic relic edges, spinning casino background
- Electron for desktop packaging (future Steam target)

## What this experiment showed about agentic generation

This is the section worth reading even if you don't care about the game.

- **A tight visual reference is worth more than a tight spec.** "Windows 95 meets Las Vegas" gave the agent suite a hard target it could check itself against. The aesthetic constrains every decision: tile sprites, palette, font, shader parameters, UI chrome. Compare with my other projects where the brief was looser ("watercolour fantasy") and the visual identity drifted across iterations. A specific, image-shaped reference closes the verification loop in a way prose can't.
- **Small rule sets converge faster.** Minesweeper is a few rules deep. The agent could hold the entire mechanical surface in its head, which meant new features (patterns, relics, gadgets, ops) didn't drift away from the core. Compare with [chromatic-resonance-3d](https://github.com/danfking/chromatic-resonance-3d), where the system count grew faster than coherence could keep up with.
- **The Balatro grammar is reusable.** Chips times mult, with multipliers chained late. I've now tested this on minesweeper (Boom Town) and a deep-sea grid scanner ([abyssal-signal](https://github.com/danfking/abyssal-signal)). It transfers cleanly to any base game that produces a sequence of "things that happened this turn" you can multiply against. This is a mechanical pattern worth knowing.
- **Pixi 8 + Vite is the right harness for these.** Fast builds, hot reload, simple deployment. The agent could iterate quickly, which mattered more than I expected. Slow feedback loops make agent-driven work cumulative-painful in a way that human-driven work isn't.
- **Knowing when polish is enough.** This project is the closest I came to "finished" in this batch. Eight sectors play through, the scoring loop feels right, the visual is settled. I didn't try to push it to commercial release because doing so would have meant a different experiment about marketing, balance, and content scope. I'd rather have one of these projects feel done than push three of them halfway.

## Status and what's next

Polished proof of concept. Eight sectors, full scoring with twelve pattern types, shop with relics and gadgets and requisitions, boss op rule mutations, all working. Five kits, all playable. CRT and casino visual layer feels right. Not in active development, but it's the closest thing to a shippable game on my side-projects shelf.

If I came back: more relics, more boss mutations, a daily-seed mode, a run history, and the Steam Electron build hooked up properly.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the engine layout, scoring formula, run structure, and the testing API exposed via `window.__TEST__`.

## A note on history

This repository was extracted from a private monorepo where I work on
many side projects together. The single initial commit reflects the
migration, not the development cadence; the work itself unfolded across
many sessions.

## License

MIT. See [LICENSE](LICENSE).
