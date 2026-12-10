# Notes for Claude

The folder rules in the Creative Experiments CLAUDE.md apply (Vite, plain JS, Sass, one file per responsibility, camelCase, no one-letter variables, named exports only, no classes, tunable values in `config/`). Only what is specific to this project is here.

## This project

- XmasXP 2026 (WebGPU + agents edition): a Christmas tree of luminous dust, looked after by a small crew of fine-line elves. The visitor breaks it; the elves sense the damage and repair it together.
- Renderer: Three.js `WebGPURenderer`. Import from `three/webgpu` and `three/tsl`, never plain `three`. GPU code is TSL.
- The test question for every feature: is it impossible without WebGPU + agents?
- Direction: délicat · tendre · espiègle. Never cartoon, never red-green-gold, never rough blocks or heavy. No GSAP.

## How it works

- **Sand game** (`src/sand/`): every cell of a 960×600 grid is one uint (bits 0–1 type empty/held/loose/wall, 8–15 the dot's size, 16–23 its colour index, 24–31 its spot inside the cell). A compute pass makes loose grains fall in 2×2 blocks. Held grains are the tree.
- **The tree** (`config/tree.js`, `src/tree/`, `src/data/`): everything is **measured from the reference** ("Sapin de Noël en pointillisme éthéré"), not invented. `tree/treeGeometry.js` gives its centre, width, top tip (finale) and perch. The tree is the reference's own dots, 1:1: `tools/extractDots.py "../GPT_images/4K.png"` (the reference upscaled 4×) finds every dot (exact position, size from its ink, colour from the darkest dots around it, never black, blue-violet out along the tiers), keeps the faint ones only on the branches (a branch map from where the dots crowd), adds the fine specks of the lace between them (`tools/findFoam.py`) and writes `data/dots-tree.bin` (cell, size, colour, spot in the cell) + `data/dotPalette-tree.js` (256 colours); `tree/measuredDots.js` loads them and `buildTreeGrid` puts one grain on each. `tools/measureStyleFrame.py` writes the glow (`hazeGlow-tree.png`: the reference's own wash with the dots lifted out, so it keeps each tier's shape) and the thickness map from its outline (`shapeThickness-tree.bin`). Both tools share where the image lands on the grid in `tools/gridFit.py` (grid size, tree box, `widthStretch`). Re-run them when the grid or the tree's box changes.
- **Grains** (`scene/grainVariety.js`): each dot is drawn in its own measured colour, one flat dot per grain, crisp (edges measured in screen pixels). Dots and glow never go below the floor. The lower right turns cool: slate-blue, soft, blurred dots on an icy mist (`COOL_EDGE`, `scene/coolEdge.js`). It's alive: rare snow-white glints (`ALIVE`, `scene/twinkle.js`) and the tree's magic (`MAGIC`, `scene/magic.js` and its neighbours: breeze, cone depth, stir under the hand, gaze, drifting light, exhale, lace current).
- **Dust** (`src/dust/`, one file per kind in `dust/kinds/`, listed in `buildDustLayout.js`): decoration the sand game doesn't touch: violet dust drifting off all around, big soft out-of-focus grains in the foreground, fallen grains lying on the ground in depth, and the odd grain falling from the tree like a leaf (`DUST` in `config/look.js`).
- **What you see** (`src/scene/`): the sand game stays flat; the tree is drawn as a cone (`MAGIC.coneDepth`), each dot landing on its spot in the reference at rest. A low, close perspective camera looks up at the tree (`config/view.js`: where the ground and the top sit on screen, eye height); every screen ↔ cell conversion goes through it (`world/screenMapping.js`). The camera stays still; the tree turns a little on its trunk instead (`scene/treeTurn.js`: a slow sway plus the cursor, `MAGIC.turn…`), the dots and the glow with it, so the volume shows while the ground, the sand and the elves keep their places. Layers: paper, floor (hidden for the tree), the tree's shadow (`scene/groundShadow.js`, `GROUND_SHADOW`: an upright sheet on the ground line, since the camera is almost on the ground and a flat one would be a hairline), glow (`hazeGlow-tree.png`, dimmed where grains are missing, fading into the shadow at the ground), dots (perspective measured from the ground, so the whole base stands on the ground line).
- **Elves** (`src/elf/` drawing, `src/crew/` behaviour): CPU agents on a 2D canvas overlay, always in front of the tree. One elf at a time can walk round the tree (`crew/treeLap.js`, the `lap` idle; `?orbit` runs one non-stop): it is drawn on its own layer (`draw/overlay.js`), shown in the 3D scene at its real depth (`scene/walkerCard.js`), so the dots and the glow in front cover it. They read the GPU's per-column sensing (`crew/senseSand.js`), claim gaps (`crew/claims.js`), scoop and place grains through GPU jobs queued one frame ahead (`sand/elfGpuWork.js`). Personalities, gasp, call for help, finale, idles, perch.
- **Senses** (`src/senses/`, `config/senses.js`): the elves' eyes, computed on the GPU every frame. The grid in tiles (`SENSES.tileSize`), each tile holding: tree grains missing, loose grains, a "busy" trail (elves at work, `crew/leaveCrewMarks.js`) and a "danger" trail (the visitor's hand). Trails fade and leak to the neighbours (`senses/spreadTrails.js`), like ants' scent. The CPU reads a copy a few times a second (`senseAt(kind, tileX, tileY)`). `?senses` draws them.
- `GRID_SCALE` in `config/grid.js`: every setting counted in cells uses `inCells()`, every count of grains `inGrains()`.

## Known issues / next steps

- Every cell gets an instance in the dot mesh (most are empty). If fps is low, draw only cells that hold a grain.
- Not done yet: pearls (bright blurred discs, ~1 in 20), sharp centre / blurred edges, smart teamwork (relay, shared ladders, holding the ladder), visitor "help vs mischief" (click gives grains, drag breaks).

## Git commits

- Commit in small logical groups (one concern per commit).
- Message: `<gitmoji> <One phrase>`: one short phrase, uppercase first letter, third-person verb (`✨ Adds the pearls`). No body, no trailing period.
- **Never add a `Co-Authored-By` line or any Claude/AI attribution**, in commits or PRs. Houmahani Kane is the only author.
