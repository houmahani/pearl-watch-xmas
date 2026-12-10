"""Finds every dot of the tree reference and writes them for the app, so the tree is the image's own dots (1:1).

  src/data/dots-tree.bin        7 bytes per dot: cell index (uint32), diameter in fiftieths of a cell, colour index, spot in the cell (x and y, 4 bits each)
  src/data/dotPalette-tree.js   the 256 dot colours (linear RGBA, for the GPU)

Works on the reference at any size (the 4K upscale finds the dots best). Run again when the grid or the tree's box changes (tools/gridFit.py):
  python3 tools/extractDots.py "../GPT_images/4K.png"
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, minimum_filter, percentile_filter, label
from scipy.spatial import cKDTree
from gridFit import GRID_WIDTH, GRID_HEIGHT, TREE_IMAGE_BOX, REFERENCE_WIDTH, fitTreeBox

PALETTE_SIZE = 256
# in pixels of the original reference (1672 wide); multiplied by the image's own scale
SMOOTHING = 0.25         # a light blur first, so a dot has one darkest pixel
PAPER_WINDOW = 7         # the neighbourhood whose bright pixels are the paper around a dot
PAPER_PERCENTILE = 90    # the gaps between dots, even on a dense branch
CENTRE_WINDOW = 1.25     # two dots closer than this are one
SIZE_WINDOW = 3          # half-width of the window a dot's size is measured in
FULL_INK_PERCENTILE = 97 # the darkest dots, solid ink: the others are measured against them
MIN_DEPTH = 2            # a dot is at least this much darker than the paper around it (0–255)
STRONG_PERCENTILE = 75   # the darkest quarter of the dots show their own ink
NEIGHBOUR_INKS = 4       # a faint dot takes the mean ink of this many strong dots nearest to it
INK_STRENGTH = 1.0        # the darkest dots are already solid ink: their centre is their colour
SIZE_UNITS = 50          # sizes are stored in fiftieths of a cell (up to 5.1 cells)

imagePath = Path(sys.argv[1])
image = np.asarray(Image.open(imagePath).convert("RGB"), dtype=np.float32)
scale = image.shape[1] / REFERENCE_WIDTH
inPixels = lambda value: max(1, round(value * scale))
dataFolder = Path(__file__).resolve().parent.parent / "src" / "data"

# work on the tree's box only
imageLeft, imageRight, imageTop, imageBottom = (round(edge * scale) for edge in TREE_IMAGE_BOX)
image = image[imageTop:imageBottom, imageLeft:imageRight]
luminance = blur((image * np.array([0.299, 0.587, 0.114], dtype=np.float32)).sum(-1), SMOOTHING * scale)
# the paper around each dot, measured at the original's size (fast), then brought back up
step = max(1, round(scale))
paperSmall = percentile_filter(luminance[::step, ::step], PAPER_PERCENTILE, size=PAPER_WINDOW)
paper = blur(np.kron(paperSmall, np.ones((step, step), dtype=np.float32))[:luminance.shape[0], :luminance.shape[1]], step)
depth = np.clip(paper - luminance, 0, None)

# 1. dot centres: the darkest pixel of its neighbourhood, clearly darker than the paper around it
isCentre = (luminance == minimum_filter(luminance, size=inPixels(CENTRE_WINDOW) | 1)) & (depth > MIN_DEPTH)
margin = inPixels(SIZE_WINDOW)
isCentre[:margin] = isCentre[-margin:] = False; isCentre[:, :margin] = isCentre[:, -margin:] = False
ys, xs = np.nonzero(isCentre)
print(f"image {image.shape[1]}×{image.shape[0]} (×{scale:.1f}), {len(xs)} dots found")

# 2. each dot's size: the ink in its own blob (touching its centre, not its neighbours), as an area of solid ink.
#    The darkest dots are solid ink; a paler dot is a smaller one softened by the image, so most dots come out small, some big
fullInk = np.percentile(depth[ys, xs], FULL_INK_PERCENTILE)
sizes = np.zeros(len(xs), dtype=np.float32)
for index, (x, y) in enumerate(zip(xs, ys)):
    window = luminance[y - margin:y + margin + 1, x - margin:x + margin + 1]
    blobs, _ = label(window < (luminance[y, x] + paper[y, x]) / 2)
    inkArea = depth[y - margin:y + margin + 1, x - margin:x + margin + 1][blobs == blobs[margin, margin]].sum() / fullInk
    sizes[index] = 2 * np.sqrt(inkArea / np.pi) / scale   # diameter in pixels of the original

# 3. each dot's ink colour. A strong dot shows its own ink (its centre, a little unblended from the wash around it);
#    a faint one is too blended to tell, so it takes the ink of the strong dots nearest to it (plum where they're plum, rust where rust)
wash = np.stack([blur(image[..., channel], 4 * scale) for channel in range(3)], -1)
ownInk = np.clip(wash[ys, xs] + (image[ys, xs] - wash[ys, xs]) * INK_STRENGTH, 0, 255)
isStrong = depth[ys, xs] > np.percentile(depth[ys, xs], STRONG_PERCENTILE)
_, nearestStrong = cKDTree(np.c_[xs[isStrong], ys[isStrong]]).query(np.c_[xs, ys], k=NEIGHBOUR_INKS)
colours = np.where(isStrong[:, None], ownInk, ownInk[isStrong][nearestStrong].mean(1))

# 4. onto the grid: one dot per cell, the darker one wins
gridLeft, gridTop, gridRight, gridBottom = fitTreeBox()
pixelsPerCellX = (TREE_IMAGE_BOX[1] - TREE_IMAGE_BOX[0]) / (gridRight - gridLeft)
pixelsPerCellY = (TREE_IMAGE_BOX[3] - TREE_IMAGE_BOX[2]) / (gridBottom - gridTop)
pixelsPerCell = (pixelsPerCellX + pixelsPerCellY) / 2
exactXs = gridLeft + (xs + 0.5) / scale / pixelsPerCellX
exactYs = gridTop + (ys + 0.5) / scale / pixelsPerCellY
cellXs, cellYs = np.floor(exactXs).astype(int), np.floor(exactYs).astype(int)
# where the dot sits inside its cell (0–15 each way), so the lace keeps its exact shape
spots = (np.round((exactXs - cellXs) * 15).astype(int) << 4) | np.round((exactYs - cellYs) * 15).astype(int)
keep = {}
for index in np.argsort(-depth[ys, xs]):
    cellIndex = cellYs[index] * GRID_WIDTH + cellXs[index]
    if 0 <= cellXs[index] < GRID_WIDTH and 0 <= cellYs[index] < GRID_HEIGHT and cellIndex not in keep: keep[cellIndex] = index
dotIndexes = np.array(list(keep.values()))
diameters = sizes[dotIndexes] / pixelsPerCell

# 5. 256 colours by k-means, every dot takes its nearest
dotColours = colours[dotIndexes]
random = np.random.default_rng(0)
palette = dotColours[random.choice(len(dotColours), PALETTE_SIZE, replace=False)].copy()
nearestOf = lambda points: ((points[:, None, :] - palette[None]) ** 2).sum(-1).argmin(1)
for _ in range(30):
    nearest = nearestOf(dotColours)
    for paletteIndex in range(PALETTE_SIZE):
        members = dotColours[nearest == paletteIndex]
        if len(members): palette[paletteIndex] = members.mean(0)
records = np.zeros(len(dotIndexes), dtype=[("cell", "<u4"), ("size", "u1"), ("colour", "u1"), ("spot", "u1")])
records["cell"] = list(keep.keys())
records["size"] = np.clip(np.round(diameters * SIZE_UNITS), 0, 255)
records["colour"] = nearestOf(dotColours)
records["spot"] = spots[dotIndexes]
(dataFolder / "dots-tree.bin").write_bytes(records.tobytes())
print(f"dots-tree.bin: {len(records)} dots on the grid, sizes (cells) p10/p50/p90 {np.percentile(diameters, [10, 50, 90]).round(2)}")

linear = np.where(palette / 255 <= 0.04045, palette / 255 / 12.92, ((palette / 255 + 0.055) / 1.055) ** 2.4)
values = ", ".join(f"{value:.4f}" for colour in linear for value in (*colour, 1.0))
(dataFolder / "dotPalette-tree.js").write_text(
    f"// {PALETTE_SIZE} dot colours measured from {imagePath.stem}, linear RGBA.\n"
    f"// Written by tools/extractDots.py.\nexport const SPECK_PALETTE = new Float32Array([{values}]);\n")
print("dotPalette-tree.js written")
