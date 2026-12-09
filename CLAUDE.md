# Notes for Claude

The folder rules in the Creative Experiments CLAUDE.md apply (Vite, plain JS, Sass, one file per responsibility, camelCase, no one-letter variables, named exports only, no classes, tunable values in `config/`). Only what is specific to this project is here.

## This project

- XmasXP 2026 (WebGPU + agents edition): a floating star of luminous dust, looked after by a small crew of fine-line elves. The visitor breaks it; the elves sense the damage and repair it together.
- Renderer: Three.js `WebGPURenderer`. Import from `three/webgpu` and `three/tsl`, never plain `three`. GPU code is TSL.
- The test question for every feature: is it impossible without WebGPU + agents?
- Direction: délicat · tendre · espiègle. Never cartoon, never red-green-gold, never rough blocks or heavy. No GSAP.

## How it works

- **Sand game** (`src/sand/`): every cell of a 640×400 grid is one uint (bits 0–1 type empty/held/loose/wall, 8–15 shade, 16–23 speck colour index). A compute pass makes loose grains fall in 2×2 blocks. Held grains are the star.
- **The star's look** (`src/star/`, `src/data/`): where grains go, how dark they are and their colour are **measured from the style frame** ("Étoile de poussière lumineuse"), not invented. `tools/measureStyleFrame.py` writes `src/data/`. Re-run it when the grid size, the star size/position or the image changes.
- **What you see** (`src/scene/`): the sand game stays flat; the star is drawn as a real 3D volume. Each grain is 1–2 round dots spread through the star's thickness (distance to the edge → a ridge down each arm, fattest in the centre). Perspective camera framed so the z = 0 plane matches the grid. Layers: paper, floor to the horizon, star shadow, glow (`hazeGlow.png`, dimmed where grains are missing), dots.
- **Elves** (`src/elf/` drawing, `src/crew/` behaviour): CPU agents on a 2D canvas overlay. They read the GPU's per-column sensing (`crew/senseSand.js`), claim gaps (`crew/claims.js`), scoop and place grains through GPU jobs queued one frame ahead (`sand/elfGpuWork.js`). Personalities, gasp, call for help, finale, idles, perch.
- `GRID_SCALE` in `config/grid.js`: every setting counted in cells uses `inCells()`, every count of grains `inGrains()`.

## Known issues / next steps

- The star turns towards the mouse but the sand game is flat: clicks drift from the visible grains at the tips when it is turned. Make clicks follow the turn.
- Every cell gets an instance in the dot mesh (most are empty). If fps is low, draw only cells that hold a grain.
- The centre is more apricot than the style frame's cream (#FCD5BA).
- Not done yet: pearls (bright blurred discs, ~1 in 20), sharp centre / blurred edges, smart teamwork (relay, shared ladders, holding the ladder), visitor "help vs mischief" (click gives grains, drag breaks).

## Git commits

- Commit in small logical groups (one concern per commit).
- Message: `<gitmoji> <One phrase>`: one short phrase, uppercase first letter, third-person verb (`✨ Adds the pearls`). No body, no trailing period.
- **Never add a `Co-Authored-By` line or any Claude/AI attribution**, in commits or PRs. Houmahani Kane is the only author.
