# Notes for Claude

The folder rules in the Creative Experiments CLAUDE.md apply (Vite, plain JS, Sass, one file per responsibility, camelCase, no one-letter variables, named exports only, no classes, tunable values in `config/`). Only what is specific to this project is here.

## This project

- XmasXP 2026 (WebGPU + agents edition): a floating star of luminous dust, looked after by a small crew of fine-line elves. The visitor breaks it; the elves sense the damage and repair it together.
- Renderer: Three.js `WebGPURenderer`. Import from `three/webgpu` and `three/tsl`, never plain `three`. GPU code is TSL.
- The test question for every feature: is it impossible without WebGPU + agents?
- Direction: délicat · tendre · espiègle. Never cartoon, never red-green-gold, never rough blocks or heavy. No GSAP.

## How it works

- **Sand game** (`src/sand/`): every cell of a 960×600 grid is one uint (bits 0–1 type empty/held/loose/wall, 8–15 shade, 16–23 speck colour index, 24–31 a measured dot's spot inside its cell). A compute pass makes loose grains fall in 2×2 blocks. Held grains are the star.
- **The star's look** (`src/star/`, `src/data/`): where grains go, how dark they are and their colour are **measured from the style frame** ("Étoile de poussière lumineuse"), not invented. `tools/measureStyleFrame.py` writes `src/data/`. Re-run it when the grid size, the star size/position or the image changes. The colours by region (apricot core, rose body, violet lower-left, blue-grey lower-right), the paper and the darkest specks are measured from a second reference, "Sapin de Noël en pointillisme éthéré" (`REGION_COLOURS` in `config/look.js`, blended in `scene/regionColour.js`).
- **Shapes** (`config/shapes.js`; the tree is the default, `?shape=star` for the star): the tree is measured from "Sapin de Noël en pointillisme éthéré" with `--shape tree` (density, palette, glow, and a thickness map from its outline). `star/starGeometry.js` gives each shape's centre, width, top tip (finale) and perch.
- **Grains** (`scene/grainVariety.js`): each grain has its own tone (light grains take the glow's colour, dark ones are specks), opacity and size; big ones are soft. Dots and glow never go below the floor. Dot edges are measured in screen pixels (crisp discs). For the tree, as in the reference: the dots make the tree (plum, rust, violet, packed in a lace on the branch tiers), the glow is the reference's own wash with the dots lifted out (`measureStyleFrame.py --shape tree`), so it keeps each tier's shape; no gold or white light in the core. In the core the gold, almost white at the heart, is the glow (`CORE_LIGHT`). The tree is the reference's own dots, 1:1: `tools/extractDots.py "../GPT_images/4K.png"` (the reference upscaled 4×) finds every dot (exact position, size from its ink, colour from the darkest dots around it, never black, blue-violet out along the tiers), keeps the faint ones only on the branches (a branch map from where the dots crowd), adds the fine specks of the lace between them (`tools/findFoam.py`) and writes `data/dots-tree.bin` (cell, size, colour, spot in the cell) + `data/dotPalette-tree.js`; both tools share where the images land on the grid in `tools/gridFit.py` (grid size, tree box, `widthStretch`); `star/measuredDots.js` loads them and `buildStarGrid` puts one grain on each (size in the shade bits, colour index in bits 16–23, 256 colours). Re-run it when the grid or the tree's box changes. One flat dot per grain keeps the pattern (`star/evenSpacing.js` is the fallback for shapes without measured dots). The lower right turns cool: slate-blue, soft, blurred dots on an icy mist (`COOL_EDGE`, `scene/coolEdge.js`). It's alive: the core light breathes and a few grains glint gold (`ALIVE`, `scene/twinkle.js`).
- **Dust** (`src/dust/`, one file per kind in `dust/kinds/`, listed in `buildDustLayout.js`): decoration the sand game doesn't touch: violet dust drifting off all around, big soft out-of-focus grains in the foreground, fallen grains lying on the ground in depth, and the odd grain falling from the tree like a leaf (`DUST` in `config/look.js`).
- **What you see** (`src/scene/`): the sand game stays flat; the star is drawn as a real 3D volume. Each grain is 1–2 round dots spread through the star's thickness (distance to the edge → a ridge down each arm, fattest in the centre). A low, close perspective camera looks up at the shape (`config/view.js`: where the ground and the top sit on screen, eye height); every screen ↔ cell conversion goes through it (`world/screenMapping.js`). No rotation. Layers: paper, floor to the horizon, star shadow, glow (`hazeGlow.png`, dimmed where grains are missing), dots.
- **Elves** (`src/elf/` drawing, `src/crew/` behaviour): CPU agents on a 2D canvas overlay. They read the GPU's per-column sensing (`crew/senseSand.js`), claim gaps (`crew/claims.js`), scoop and place grains through GPU jobs queued one frame ahead (`sand/elfGpuWork.js`). Personalities, gasp, call for help, finale, idles, perch.
- `GRID_SCALE` in `config/grid.js`: every setting counted in cells uses `inCells()`, every count of grains `inGrains()`.

## Known issues / next steps

- Every cell gets an instance in the dot mesh (most are empty). If fps is low, draw only cells that hold a grain.
- Not done yet: pearls (bright blurred discs, ~1 in 20), sharp centre / blurred edges, smart teamwork (relay, shared ladders, holding the ladder), visitor "help vs mischief" (click gives grains, drag breaks).

## Git commits

- Commit in small logical groups (one concern per commit).
- Message: `<gitmoji> <One phrase>`: one short phrase, uppercase first letter, third-person verb (`✨ Adds the pearls`). No body, no trailing period.
- **Never add a `Co-Authored-By` line or any Claude/AI attribution**, in commits or PRs. Houmahani Kane is the only author.
