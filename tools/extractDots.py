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
from findFoam import findFoam
from gridFit import GRID_WIDTH, GRID_HEIGHT, TREE_IMAGE_BOX, REFERENCE_WIDTH, fitTreeBox

PALETTE_SIZE = 256
# in pixels of the original reference (1672 wide); multiplied by the image's own scale
SMOOTHING = 0.25         # a light blur first, so a dot has one darkest pixel
PAPER_WINDOW = 7         # the neighbourhood whose bright pixels are the paper around a dot
PAPER_PERCENTILE = 90    # the gaps between dots, even on a dense branch
CENTRE_WINDOW = 0.75     # two dots closer than this are one
SIZE_WINDOW = 3          # half-width of the window a dot's size is measured in
FULL_INK_PERCENTILE = 97 # the darkest dots, solid ink: the others are measured against them
MIN_DEPTH = 2            # a dot is at least this much darker than the paper around it (0–255)
STRONG_PERCENTILE = 75   # the darkest quarter of the dots show their own ink
NEIGHBOUR_INKS = 4       # a faint dot takes the mean ink of this many strong dots nearest to it
INK_STRENGTH = 1.35       # a dot's centre is still blended with the wash: pushed away from it, its ink stands out (the crisp middle)
FOAM_INK = 0.6            # how much of the strong dots' ink around them the specks take
FOAM_DIAMETER = 0.9       # the embroidery's specks, in cells
CELL_CENTRE_SPOT = 0x88   # a speck sits in the middle of its cell
CLEAR_DEPTH = 6           # a dot this much darker than the paper is real even on its own
LACE_RADIUS_CELLS, LACE_NEIGHBOURS = 5, 2   # a fainter one needs more than this many dots within this radius
BRANCH_BLUR = 5           # how wide a branch is felt around a spot (pixels of the original)
BRANCH_FULL_PERCENTILE = 90   # this much of the branch field counts as deep in a branch
FAINT_MIN_BRANCH, SPECK_MIN_BRANCH = 0.12, 0.22  # how much of a branch a spot must be to keep a faint dot, a speck
BRANCH_SIZE = (0.7, 1.35)  # a dot's size between the tiers, deep in a branch (times its own)
INK_TO_SEEN = 1.25        # how much wider a dot reads on screen than its ink alone
LACE_MIN_CELLS = 0.6      # the smallest dot, in cells
NEIGHBOUR_ROOM = 1.0      # a dot is at most this share of the distance to its nearest neighbour: they never pile up
DARKEST_INK = 55          # inks darker than this (luminance 0–255) are lifted to it: deep plum, never black
BRANCH_VIOLET = np.array([96, 78, 150], dtype=np.float32)   # out along the tiers the dots turn blue-violet, as in the reference
BRANCH_VIOLET_FROM, BRANCH_VIOLET_TO, BRANCH_VIOLET_AMOUNT = 0.25, 0.95, 0.45   # from the trunk (0) to the tier's tip (1)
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
# a faint dot alone on the paper is the image's noise, not a dot: faint dots are kept only among others (the lace)
allPositions = np.c_[exactXs[dotIndexes], exactYs[dotIndexes]]
neighbourCounts = np.array([len(found) for found in cKDTree(allPositions).query_ball_point(allPositions, LACE_RADIUS_CELLS)])
# how much of a branch each spot is: where the dots crowd and darken (0 between the tiers, 1 deep in a branch)
branchField = blur(depth, BRANCH_BLUR * scale)
branchField = np.clip(branchField / np.percentile(branchField[ys, xs], BRANCH_FULL_PERCENTILE), 0, 1)
dotBranch = branchField[ys[dotIndexes], xs[dotIndexes]]
# between the branches only the clear dots stay: the faint ones are kept on the branches, where they make the lace
isKept = (depth[ys[dotIndexes], xs[dotIndexes]] >= CLEAR_DEPTH) | ((neighbourCounts > LACE_NEIGHBOURS) & (dotBranch >= FAINT_MIN_BRANCH))
dotIndexes, dotBranch = dotIndexes[isKept], dotBranch[isKept]
keep = {cellIndex: index for cellIndex, index in keep.items() if index in set(dotIndexes.tolist())}
dotPositions = np.c_[exactXs[dotIndexes], exactYs[dotIndexes]]
# each dot at its own ink size, but never piling onto its neighbour (a lone dot outside the tree keeps its full size)
diameters = sizes[dotIndexes] / pixelsPerCell * INK_TO_SEEN   # a dot reads wider than its ink: the image softens it into a small disc
neighbourDistances, _ = cKDTree(dotPositions).query(dotPositions, k=2)
diameters = diameters * (BRANCH_SIZE[0] + (BRANCH_SIZE[1] - BRANCH_SIZE[0]) * dotBranch)   # fuller on the branches, finer between them
diameters = np.minimum(np.maximum(diameters, LACE_MIN_CELLS), neighbourDistances[:, 1] * NEIGHBOUR_ROOM)   # the lace's faint dots still show

# 5. the embroidery between the dots: one tiny grain on every cell of the mesh (tools/findFoam.py)
dotCells = np.array(list(keep.keys()))
boxLeft, boxTop = int(np.floor(gridLeft)), int(np.floor(gridTop))
boxWide, boxHigh = int(np.ceil(gridRight)) - boxLeft, int(np.ceil(gridBottom)) - boxTop + 1
dotMask = np.zeros((boxHigh, boxWide), dtype=bool)
dotRows, dotColumns = dotCells // GRID_WIDTH - boxTop, dotCells % GRID_WIDTH - boxLeft
inBox = (dotRows >= 0) & (dotRows < boxHigh) & (dotColumns >= 0) & (dotColumns < boxWide)
dotMask[dotRows[inBox], dotColumns[inBox]] = True
# the image resampled so that one of its cells is one grid cell, aligned on the box
boxImage = np.asarray(Image.fromarray(image.astype(np.uint8)).resize((round(boxWide * pixelsPerCellX * scale), round(boxHigh * pixelsPerCellY * scale))), dtype=np.float32)
foamRows, foamColumns, foamColours = findFoam(boxImage, boxWide, boxHigh, dotMask)
foamPixelXs = (foamColumns + boxLeft + 0.5 - gridLeft) * pixelsPerCellX * scale
foamPixelYs = (foamRows + boxTop + 0.5 - gridTop) * pixelsPerCellY * scale
# the specks only on the branches: between the tiers the paper stays clear
onBranch = branchField[np.clip(foamPixelYs.astype(int), 0, branchField.shape[0] - 1), np.clip(foamPixelXs.astype(int), 0, branchField.shape[1] - 1)] >= SPECK_MIN_BRANCH
foamRows, foamColumns, foamColours, foamPixelXs, foamPixelYs = foamRows[onBranch], foamColumns[onBranch], foamColours[onBranch], foamPixelXs[onBranch], foamPixelYs[onBranch]
foamCells = (foamRows + boxTop) * GRID_WIDTH + foamColumns + boxLeft
# the specks take part of the ink of the strong dots around them, so the lace reads as dots, not as a pale veil
_, foamNearestStrong = cKDTree(np.c_[xs[isStrong], ys[isStrong]]).query(np.c_[foamPixelXs, foamPixelYs], k=NEIGHBOUR_INKS)
foamColours = foamColours * (1 - FOAM_INK) + ownInk[isStrong][foamNearestStrong].mean(1) * FOAM_INK
print(f"{len(dotCells)} dots and {len(foamCells)} specks of embroidery")

# 6. 256 colours by k-means (fitted on the dots and as many specks, so both get colours of their own)
dotColours = colours[dotIndexes]
# never black: the darkest inks are lifted, keeping their hue
dotLuminance = dotColours @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
dotColours = np.clip(dotColours + np.clip(DARKEST_INK - dotLuminance, 0, None)[:, None], 0, 255)   # the same lift on every channel: no colour blows up
# out along the tiers, towards blue-violet
trunkX = (gridLeft + gridRight) / 2
outAlongTier = np.abs(dotPositions[:, 0] - trunkX) / ((gridRight - gridLeft) / 2)
violetShare = BRANCH_VIOLET_AMOUNT * np.clip((outAlongTier - BRANCH_VIOLET_FROM) / (BRANCH_VIOLET_TO - BRANCH_VIOLET_FROM), 0, 1)[:, None]
dotColours = dotColours * (1 - violetShare) + BRANCH_VIOLET * violetShare
random = np.random.default_rng(0)
sample = np.concatenate([dotColours, foamColours[random.choice(len(foamColours), min(len(foamColours), len(dotColours)), replace=False)]])
palette = sample[random.choice(len(sample), PALETTE_SIZE, replace=False)].copy()
nearestOf = lambda points: np.concatenate([((chunk[:, None, :] - palette[None]) ** 2).sum(-1).argmin(1) for chunk in np.array_split(points, max(1, len(points) // 20000))])
for _ in range(30):
    nearest = nearestOf(sample)
    for paletteIndex in range(PALETTE_SIZE):
        members = sample[nearest == paletteIndex]
        if len(members): palette[paletteIndex] = members.mean(0)
records = np.zeros(len(dotCells) + len(foamCells), dtype=[("cell", "<u4"), ("size", "u1"), ("colour", "u1"), ("spot", "u1")])
records["cell"] = np.concatenate([dotCells, foamCells])
records["size"] = np.concatenate([np.clip(np.round(diameters * SIZE_UNITS), 0, 255), np.full(len(foamCells), round(FOAM_DIAMETER * SIZE_UNITS))])
records["colour"] = np.concatenate([nearestOf(dotColours), nearestOf(foamColours)])
records["spot"] = np.concatenate([spots[dotIndexes], np.full(len(foamCells), CELL_CENTRE_SPOT)])
(dataFolder / "dots-tree.bin").write_bytes(records.tobytes())
print(f"dots-tree.bin: {len(records)} grains, dot sizes (cells) p10/p50/p90 {np.percentile(diameters, [10, 50, 90]).round(2)}")

linear = np.where(palette / 255 <= 0.04045, palette / 255 / 12.92, ((palette / 255 + 0.055) / 1.055) ** 2.4)
values = ", ".join(f"{value:.4f}" for colour in linear for value in (*colour, 1.0))
(dataFolder / "dotPalette-tree.js").write_text(
    f"// {PALETTE_SIZE} dot colours measured from {imagePath.stem}, linear RGBA.\n"
    f"// Written by tools/extractDots.py.\nexport const SPECK_PALETTE = new Float32Array([{values}]);\n")
print("dotPalette-tree.js written")
