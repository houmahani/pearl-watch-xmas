"""Where the reference images land on the app's grid. Shared by measureStyleFrame.py and extractDots.py."""

# keep in step with src/config/grid.js (GRID) and SHAPES.tree in src/config/shapes.js (imageBox, heightShare, widthStretch)
GRID_WIDTH, GRID_HEIGHT = 960, 600
REFERENCE_WIDTH = 1672                  # the original reference's width: boxes are in its pixels (a 4K upscale scales them)
TREE_IMAGE_BOX = (430, 1250, 60, 760)   # the tree's box in its image (pixels): left, right, top, bottom
TREE_HEIGHT_SHARE = 0.97                # the tree's height on the grid
TREE_WIDTH_STRETCH = 0.86               # below 1 = slimmer than the image: a taller-looking tree at the same height


def fitTreeBox():
    """The tree's box on the grid: (gridLeft, gridTop, gridRight, gridBottom)."""
    imageLeft, imageRight, imageTop, imageBottom = TREE_IMAGE_BOX
    boxHeight = GRID_HEIGHT * TREE_HEIGHT_SHARE
    boxWidth = boxHeight * (imageRight - imageLeft) / (imageBottom - imageTop) * TREE_WIDTH_STRETCH
    gridBottom = GRID_HEIGHT - 1
    return GRID_WIDTH / 2 - boxWidth / 2, gridBottom - boxHeight, GRID_WIDTH / 2 + boxWidth / 2, gridBottom
