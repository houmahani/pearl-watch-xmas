# XmasXP — the sand star

A floating star of luminous dust for the XmasXP 2026 advent calendar (WebGPU + agents edition), looked after by a small crew of fine-line elves.
Made by Houmahani Kane.

Drag across the star to knock grains loose. They fall, slide and pile up on the floor like real sand. The elves gasp, read the damage from the GPU, split the gaps between them, scoop the fallen sand and climb ladders to put every grain back where it was, in its own colour. A big break and they whistle for helpers. When the star is whole again, one climbs to the top tip and places the last grain.


## Run

```
npm install
npm run dev
```

Needs a browser with WebGPU (Chrome, Edge, Safari 26+).

## Address options

- The tree (from "Sapin de Noël en pointillisme éthéré") is the default. `?shape=star` shows the star. The buttons at the bottom right switch between them.

## Tuning

The debug panel (top right) has every setting, including a "look" folder for the star. "Copy settings" copies the current values. On small screens the panel starts folded.

The scene fits any window: on narrow or portrait screens the camera pulls back so the whole star stays visible, and the elves shrink with it. The fit is set in `src/config/view.js`.

## Data

`src/data/` is measured from the reference images by `tools/measureStyleFrame.py` (Python: numpy, pillow, scipy). Re-run it if the grid, the star or the image changes. Add `--shape tree` for the tree (its files end in `-tree`).
