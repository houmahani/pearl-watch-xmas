"""Finds every dot of the tree reference and writes them for the app, so the tree is the image's own dots (1:1).

  src/data/dots-tree.bin        7 bytes per dot: cell index (uint32), diameter in tenths of a cell, colour index, softness (0 crisp – 255 blurred)
  src/data/dotPalette-tree.js   the 256 dot colours (linear RGBA, for the GPU)

Run again when the grid or the tree's box changes (tools/gridFit.py):
  python3 tools/extractDots.py "../GPT_images/Sapin de Noël en pointillisme éthéré.png"
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, minimum_filter, percentile_filter
from gridFit import GRID_WIDTH, GRID_HEIGHT, TREE_IMAGE_BOX, fitTreeBox

PALETTE_SIZE = 256
MIN_DEPTH = 6            # a dot is at least this much darker than the paper around it (0–255)
PAPER_WINDOW = 7         # pixels: the neighbourhood whose bright pixels are the paper around a dot
PAPER_PERCENTILE = 75
SIZE_WINDOW = 3          # pixels around a dot's centre looked at to measure its size
INK_STRENGTH = 1.8       # a dot's centre pixel is blended with the wash behind it: push it away from the wash to get its ink
CRISP_DEPTH, SOFT_DEPTH = 30, 8   # depth of a crisp dot, of a fully blurred one (faint dots are the out-of-focus ones)

image = np.asarray(Image.open(Path(sys.argv[1])).convert("RGB"), dtype=np.float32)
dataFolder = Path(__file__).resolve().parent.parent / "src" / "data"
luminance = (image * np.array([0.299, 0.587, 0.114], dtype=np.float32)).sum(-1)
paper = percentile_filter(luminance, PAPER_PERCENTILE, size=PAPER_WINDOW)
depth = paper - luminance

imageLeft, imageRight, imageTop, imageBottom = TREE_IMAGE_BOX
gridLeft, gridTop, gridRight, gridBottom = fitTreeBox()
pixelsPerCellX = (imageRight - imageLeft) / (gridRight - gridLeft)
pixelsPerCellY = (imageBottom - imageTop) / (gridBottom - gridTop)

# 1. dot centres: the darkest pixel of its neighbourhood, clearly darker than the paper around it
isCentre = (luminance == minimum_filter(luminance, size=3)) & (depth > MIN_DEPTH)
isCentre[:imageTop] = False; isCentre[imageBottom:] = False
isCentre[:, :imageLeft] = False; isCentre[:, imageRight:] = False
ys, xs = np.nonzero(isCentre)
print(f"{len(xs)} dots found")

# 2. each dot's size: the pixels around its centre darker than halfway between it and the paper
sizes = np.zeros(len(xs), dtype=np.float32)
for index, (x, y) in enumerate(zip(xs, ys)):
    window = luminance[y - SIZE_WINDOW:y + SIZE_WINDOW + 1, x - SIZE_WINDOW:x + SIZE_WINDOW + 1]
    halfway = (luminance[y, x] + paper[y, x]) / 2
    sizes[index] = 2 * np.sqrt((window < halfway).sum() / np.pi)   # diameter in pixels
softness = np.clip((CRISP_DEPTH - depth[ys, xs]) / (CRISP_DEPTH - SOFT_DEPTH), 0, 1)

# 3. colours: each dot's ink (its centre pixel, unblended from the wash around it); 256 colours by k-means
wash = np.stack([blur(image[..., channel], 4) for channel in range(3)], -1)
colours = np.clip(wash[ys, xs] + (image[ys, xs] - wash[ys, xs]) * INK_STRENGTH, 0, 255)
random = np.random.default_rng(0)
palette = colours[random.choice(len(colours), PALETTE_SIZE, replace=False)].copy()
for _ in range(30):
    nearest = ((colours[:, None, :] - palette[None]) ** 2).sum(-1).argmin(1)
    for paletteIndex in range(PALETTE_SIZE):
        members = colours[nearest == paletteIndex]
        if len(members): palette[paletteIndex] = members.mean(0)
nearest = ((colours[:, None, :] - palette[None]) ** 2).sum(-1).argmin(1)

# 4. onto the grid: one dot per cell, the darker one wins
cellXs = np.floor(gridLeft + (xs - imageLeft) / pixelsPerCellX).astype(int)
cellYs = np.floor(gridTop + (ys - imageTop) / pixelsPerCellY).astype(int)
keep = {}
for index in np.argsort(-depth[ys, xs]):
    cellIndex = cellYs[index] * GRID_WIDTH + cellXs[index]
    if 0 <= cellXs[index] < GRID_WIDTH and 0 <= cellYs[index] < GRID_HEIGHT and cellIndex not in keep: keep[cellIndex] = index
records = np.zeros(len(keep), dtype=[("cell", "<u4"), ("size", "u1"), ("colour", "u1"), ("softness", "u1")])
pixelsPerCell = (pixelsPerCellX + pixelsPerCellY) / 2
for recordIndex, (cellIndex, index) in enumerate(keep.items()):
    records[recordIndex] = (cellIndex, min(255, round(sizes[index] / pixelsPerCell * 10)), nearest[index], round(softness[index] * 255))
(dataFolder / "dots-tree.bin").write_bytes(records.tobytes())
print(f"dots-tree.bin: {len(records)} dots on the grid, sizes (cells) p10/p50/p90 {np.percentile(sizes / pixelsPerCell, [10, 50, 90]).round(2)}, {np.mean(softness > 0.5):.0%} soft")

linear = np.where(palette / 255 <= 0.04045, palette / 255 / 12.92, ((palette / 255 + 0.055) / 1.055) ** 2.4)
values = ", ".join(f"{value:.4f}" for colour in linear for value in (*colour, 1.0))
(dataFolder / "dotPalette-tree.js").write_text(
    f"// {PALETTE_SIZE} dot colours measured from {Path(sys.argv[1]).stem}, linear RGBA.\n"
    f"// Written by tools/extractDots.py.\nexport const SPECK_PALETTE = new Float32Array([{values}]);\n")
print("dotPalette-tree.js written")
