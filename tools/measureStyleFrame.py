"""
Measures the style frame and writes the data the star is built from:
  src/data/styleDensity.bin  3 bytes per grid cell: [chance of a grain, speck darkness, speck colour index]
  src/data/speckPalette.js   the 64 speck colours (linear RGBA, for the GPU)
  src/data/hazeGlow.png      the glow: the image blurred until the specks disappear, fitted to the grid

Run again when the grid size, the star size/position or the style frame changes:
  python3 tools/measureStyleFrame.py "../GPT_images/FINAL_0s/Étoile de poussière lumineuse.png"
  python3 tools/measureStyleFrame.py "../GPT_images/Sapin de Noël en pointillisme éthéré.png" --shape tree
The tree writes the same files with "-tree" in their names, plus shapeThickness-tree.bin.
Needs: numpy, pillow, scipy.
"""
import sys, numpy as np
from scipy.ndimage import distance_transform_edt
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, map_coordinates, percentile_filter

# keep in step with src/config/grid.js and src/config/star.js
from gridFit import GRID_WIDTH, GRID_HEIGHT, TREE_IMAGE_BOX, fitTreeBox
STAR_RADIUS, STAR_LIFT = 0.51, 0.03
# where the star's tips are in the style frame (pixels): left, right, top, bottom
IMAGE_TIPS = (436, 1192, 97, 791)
PALETTE_SIZE = 64
TREE_WASH_PERCENTILE, TREE_WASH_WINDOW, TREE_WASH_BLUR = 80, 5, 3   # the tree's wash: the dots lifted out, then a light blur (pixels)

imagePath = Path(sys.argv[1])
isTree = "--shape" in sys.argv and sys.argv[sys.argv.index("--shape") + 1] == "tree"
suffix = "-tree" if isTree else ""
dataFolder = Path(__file__).resolve().parent.parent / "src" / "data"
image = np.asarray(Image.open(imagePath).convert("RGB"), dtype=np.float32)
imageHeight, imageWidth, _ = image.shape
luminance = image.mean(-1)
specks = np.clip(blur(luminance, 6) - luminance, 0, None)   # a speck = darker than its surroundings
print(f"image {imageWidth}×{imageHeight}")

# where the shape lands on the grid (same maths as starGeometry)
outerRadius = GRID_HEIGHT * STAR_RADIUS
centreX = GRID_WIDTH / 2
centreY = GRID_HEIGHT - 1 - GRID_HEIGHT * STAR_LIFT - outerRadius * 0.809
gridLeft, gridRight = centreX - 0.951 * outerRadius, centreX + 0.951 * outerRadius
gridTop, gridBottom = centreY - outerRadius, centreY + 0.809 * outerRadius
imageLeft, imageRight, imageTop, imageBottom = IMAGE_TIPS
if isTree:
    imageLeft, imageRight, imageTop, imageBottom = TREE_IMAGE_BOX
    gridLeft, gridTop, gridRight, gridBottom = fitTreeBox()
scaleX = (imageRight - imageLeft) / (gridRight - gridLeft)
scaleY = (imageBottom - imageTop) / (gridBottom - gridTop)

# 1. the speck palette (simple k-means on the speck pixels)
speckColours = image[specks > 25]
random = np.random.default_rng(0)
sample = speckColours[random.choice(len(speckColours), min(60000, len(speckColours)), replace=False)]
palette = sample[random.choice(len(sample), PALETTE_SIZE, replace=False)]
for _ in range(25):
    nearest = ((sample[:, None, :] - palette[None]) ** 2).sum(-1).argmin(1)
    for index in range(PALETTE_SIZE):
        members = sample[nearest == index]
        if len(members): palette[index] = members.mean(0)
palette = palette[np.argsort(palette.mean(1))]
linear = np.where(palette / 255 <= 0.04045, palette / 255 / 12.92, ((palette / 255 + 0.055) / 1.055) ** 2.4)
values = ", ".join(f"{value:.4f}" for row in linear for value in (*row, 1.0))
(dataFolder / f"speckPalette{suffix}.js").write_text(
    f"// 64 speck colours measured from {imagePath.stem}, linear RGBA.\n"
    "// Written by tools/measureStyleFrame.py.\n"
    f"export const SPECK_PALETTE = new Float32Array([{values}]);\n")

# 2. per cell: chance of a grain, darkness, colour
density = np.zeros(GRID_WIDTH * GRID_HEIGHT); darkness = np.zeros_like(density)
colourIndex = np.zeros(GRID_WIDTH * GRID_HEIGHT, dtype=np.uint8)
for cellY in range(GRID_HEIGHT):
    top = imageTop + (cellY - gridTop) * scaleY
    rowStart, rowEnd = max(0, int(top)), min(imageHeight, int(top + scaleY) + 1)
    if rowEnd <= rowStart: continue
    for cellX in range(GRID_WIDTH):
        left = imageLeft + (cellX - gridLeft) * scaleX
        columnStart, columnEnd = max(0, int(left)), min(imageWidth, int(left + scaleX) + 1)
        if columnEnd <= columnStart: continue
        patch = specks[rowStart:rowEnd, columnStart:columnEnd]
        cellIndex = cellY * GRID_WIDTH + cellX
        density[cellIndex] = patch.mean(); darkness[cellIndex] = patch.max()
        weights = patch ** 2
        if weights.sum() > 0:
            colour = (image[rowStart:rowEnd, columnStart:columnEnd] * weights[..., None]).sum((0, 1)) / weights.sum()
            colourIndex[cellIndex] = ((palette - colour) ** 2).sum(1).argmin()
chance = np.clip(density / np.percentile(density[density > 0], 99), 0, 1); chance[chance < 0.04] = 0
shade = np.clip(darkness / np.percentile(darkness[darkness > 0], 99), 0, 1)
packed = np.stack([(chance * 255).astype(np.uint8), (shade * 255).astype(np.uint8), colourIndex], -1)
(dataFolder / f"styleDensity{suffix}.bin").write_bytes(packed.tobytes())
print(f"styleDensity{suffix}.bin: about {chance.sum():.0f} grains before the centre boost")

# 3. the glow: blur the specks away, keep the colour; alpha = how far from the paper colour
# the tree keeps its tiers: the dots are lifted out (the wash between them stays), then only a light blur
if isTree: haze = np.stack([blur(percentile_filter(image[..., channel], TREE_WASH_PERCENTILE, size=TREE_WASH_WINDOW), TREE_WASH_BLUR) for channel in range(3)], -1)
else: haze = np.stack([blur(image[..., channel], 10) for channel in range(3)], -1)
paper = np.array([245, 241, 234], dtype=np.float32) if not isTree else np.median(image[:imageHeight // 10, :imageWidth // 10].reshape(-1, 3), 0)   # the tree's paper is pinker
coverage = blur(np.clip((np.abs(haze - paper).sum(-1) - 6) / 40, 0, 1), TREE_WASH_BLUR if isTree else 8)
textureWidth, textureHeight = GRID_WIDTH, GRID_HEIGHT
gridXs, gridYs = np.meshgrid((np.arange(textureWidth) + 0.5) / textureWidth * GRID_WIDTH, (np.arange(textureHeight) + 0.5) / textureHeight * GRID_HEIGHT)
imageXs = imageLeft + (gridXs - gridLeft) * scaleX
imageYs = imageTop + (gridYs - gridTop) * scaleY
glow = np.zeros((textureHeight, textureWidth, 4), dtype=np.float32)
for channel in range(3): glow[..., channel] = map_coordinates(haze[..., channel], [imageYs, imageXs], order=1, mode="nearest")
glow[..., 3] = map_coordinates(coverage, [imageYs, imageXs], order=1, mode="constant", cval=0) * 255
outside = ~((imageXs >= 0) & (imageXs < imageWidth) & (imageYs >= 0) & (imageYs < imageHeight))
glow[outside, 3] = 0
Image.fromarray(glow.clip(0, 255).astype(np.uint8), "RGBA").save(dataFolder / f"hazeGlow{suffix}.png", optimize=True)
print("hazeGlow.png written")

# 4. the tree only: how deep each cell sits inside the shape (0 at the edge, 255 at the deepest), from the glow's outline
if isTree:
    inside = glow[..., 3] > 255 * 0.25
    depth = distance_transform_edt(inside)
    depth = (depth / depth.max()) ** 0.7
    (dataFolder / "shapeThickness-tree.bin").write_bytes((depth * 255).astype(np.uint8).tobytes())
    print("shapeThickness-tree.bin written")
