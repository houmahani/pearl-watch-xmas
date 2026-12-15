# XmasXP — the sand tree

A Christmas tree of luminous dust for the XmasXP 2026 advent calendar (WebGPU + agents edition), looked after by a small crew of fine-line elves.
Made by Houmahani Kane.

Drag across the tree to knock grains loose. They fall, slide and pile up on the floor like real sand. The elves gasp, read the damage from the GPU, split the gaps between them, scoop the fallen sand and climb ladders to put every grain back where it was, in its own colour. Click the fallen sand instead and the grains fly to the elf that needs them; the elves make up their minds about you (helper or breaker) and grow more relaxed or more watchful, and each one learns from what happens to it. When the tree is whole again, one climbs to the top tip and places the last grain.


## Run

```
npm install
npm run dev
```

Needs a browser with WebGPU (Chrome, Edge, Safari 26+).

## Pages

- `index.html`: the experiment.
- `characters.html`: the crew laid out side by side, to work on the characters: a line-up at their real sizes (they watch the cursor), one card per elf (its signature moves, who it is, its traits and what it likes or avoids when choosing a gap, a "startle" button for its gasp), and a sheet of every pose (click one to make every elf play it). Sliders on the right tune the elves' design and each character's traits; "copy settings" puts the numbers on the clipboard. Who each elf is lives in `src/data/characters.js`; the page's code in `src/charactersTest/`.

## Address options

- `?orbit`: one elf runs round the tree, to check its depth.
- `?bird`: a bird (or a little flock) flies by every few seconds and brushes the tree. Click it to shoo it away.
- `?gust`: a gust of snowy wind every few seconds.
- `?sound`: no game, one button per sound to hear each on its own: every sound, each elf talking and gasping, stirring the dust cloud, the suspense, and switches to dip or stop the music and the wind.
- `?senses` (or "what the elves sense" in the debug panel): shows what the elves sense, tile by tile: holes in the tree (violet), loose grains (blue), where elves are working (teal), where the visitor's hand passed (orange), a dotted line from each elf to the gap it chose, with its reason, and above each elf how far its character has drifted with what happened to it (bar to the right: more, to the left: less). In the top left: what the crew believes about the visitor (kindness, relentlessness) and what it changes (wariness, when the guard comes, how many guards).

## Tuning

The debug panel (top right) has every setting, including a "look" folder for the tree. "Copy settings" copies the current values. On small screens the panel starts folded.

The scene fits any window: on narrow or portrait screens the camera pulls back so the whole tree stays visible, and the elves shrink with it. The fit is set in `src/config/view.js`.

## Data

`src/data/` is measured from the tree reference ("Sapin de Noël en pointillisme éthéré") by two tools (Python: numpy, pillow, scipy). Re-run them if the grid, the tree's box or the image changes.

- `tools/extractDots.py "../GPT_images/4K.png"`: every dot of the reference (spot, size, colour) → `dots-tree.bin` and `dotPalette-tree.js`.
- `tools/measureStyleFrame.py "../GPT_images/Sapin de Noël en pointillisme éthéré.png"`: the glow and the tree's thickness → `hazeGlow-tree.png` and `shapeThickness-tree.bin`.
