"""
Measures the tree reference and writes the data the tree's glow and depth come from:
  src/data/hazeGlow-tree.png        the glow: the reference's own wash, its dots lifted out, fitted to the grid
  src/data/shapeThickness-tree.bin  how deep each cell sits inside the tree (0 at the edge, 255 at the deepest)

Run again when the grid size, the tree's box or the image changes:
  python3 tools/measureStyleFrame.py "../GPT_images/Sapin de Noël en pointillisme éthéré.png"
Needs: numpy, pillow, scipy.
"""
import sys, numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, map_coordinates, percentile_filter, distance_transform_edt

# keep in step with src/config/grid.js and src/config/tree.js
from gridFit import GRID_WIDTH, GRID_HEIGHT, TREE_IMAGE_BOX, fitTreeBox
WASH_PERCENTILE, WASH_WINDOW, WASH_BLUR = 80, 5, 3   # the wash: the dots lifted out, then a light blur (pixels)
INSIDE_ALPHA = 0.25    # how much glow a cell needs to count as inside the tree
THICKNESS_POWER = 0.7  # below 1 = the tree gets thick quickly away from its edge

imagePath = Path(sys.argv[1])
dataFolder = Path(__file__).resolve().parent.parent / "src" / "data"
image = np.asarray(Image.open(imagePath).convert("RGB"), dtype=np.float32)
imageHeight, imageWidth, _ = image.shape
print(f"image {imageWidth}×{imageHeight}")

# where the tree lands on the grid (same maths as treeGeometry)
imageLeft, imageRight, imageTop, imageBottom = TREE_IMAGE_BOX
gridLeft, gridTop, gridRight, gridBottom = fitTreeBox()
scaleX = (imageRight - imageLeft) / (gridRight - gridLeft)
scaleY = (imageBottom - imageTop) / (gridBottom - gridTop)

# 1. the glow: the dots lifted out (the wash between them stays), then a light blur; alpha = how far from the paper colour
haze = np.stack([blur(percentile_filter(image[..., channel], WASH_PERCENTILE, size=WASH_WINDOW), WASH_BLUR) for channel in range(3)], -1)
paper = np.median(image[:imageHeight // 10, :imageWidth // 10].reshape(-1, 3), 0)
coverage = blur(np.clip((np.abs(haze - paper).sum(-1) - 6) / 40, 0, 1), WASH_BLUR)
gridXs, gridYs = np.meshgrid(np.arange(GRID_WIDTH) + 0.5, np.arange(GRID_HEIGHT) + 0.5)
imageXs = imageLeft + (gridXs - gridLeft) * scaleX
imageYs = imageTop + (gridYs - gridTop) * scaleY
glow = np.zeros((GRID_HEIGHT, GRID_WIDTH, 4), dtype=np.float32)
for channel in range(3): glow[..., channel] = map_coordinates(haze[..., channel], [imageYs, imageXs], order=1, mode="nearest")
glow[..., 3] = map_coordinates(coverage, [imageYs, imageXs], order=1, mode="constant", cval=0) * 255
outside = ~((imageXs >= 0) & (imageXs < imageWidth) & (imageYs >= 0) & (imageYs < imageHeight))
glow[outside, 3] = 0
Image.fromarray(glow.clip(0, 255).astype(np.uint8), "RGBA").save(dataFolder / "hazeGlow-tree.png", optimize=True)
print("hazeGlow-tree.png written")

# 2. how deep each cell sits inside the tree, from the glow's outline
inside = glow[..., 3] > 255 * INSIDE_ALPHA
depth = distance_transform_edt(inside)
depth = (depth / depth.max()) ** THICKNESS_POWER
(dataFolder / "shapeThickness-tree.bin").write_bytes((depth * 255).astype(np.uint8).tobytes())
print("shapeThickness-tree.bin written")
