"""The embroidery between the reference's dots: a fine mesh of tiny pale specks, a little darker than the wash,
running in little stitched lines. Used by extractDots.py: every cell between the dots that stands out from the wash
around it gets one tiny grain in its own colour."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, binary_dilation

FOAM_CONTRAST = 0.4       # a cell this much darker than the wash around it (0–255) is a speck of the mesh
FOAM_PUSH = 2.2          # its colour pushed a little away from the wash: a speck is sharper than the cell it's averaged into
WASH_CELLS = 2           # how wide the wash around a cell is (blur, in cells)
DOT_HALO_CELLS = 1       # cells around a dot belong to its blur, not to the mesh
PAPER_DIFFERENCE = 14    # cells this close to plain paper stay empty: the mesh is only inside the tree's wash
PAPER = np.array([246, 232, 220], dtype=np.float32)
LUMA = np.array([0.299, 0.587, 0.114], dtype=np.float32)


def findFoam(image, cellsWide, cellsHigh, dotMask):
    """image: the tree's box (RGB, any size). dotMask: cellsHigh×cellsWide, True where a dot already sits.
    Returns the rows, columns and colours of the mesh's specks, in cells of the box."""
    cells = np.asarray(Image.fromarray(np.clip(image, 0, 255).astype(np.uint8)).resize((cellsWide, cellsHigh), Image.BOX), dtype=np.float32)
    wash = np.stack([blur(cells[..., channel], WASH_CELLS) for channel in range(3)], -1)
    contrast = (wash - cells) @ LUMA   # darker than the wash only: lighter specks read as white dots on a grid
    inTree = np.abs(cells - PAPER).max(-1) > PAPER_DIFFERENCE
    isSpeck = (contrast > FOAM_CONTRAST) & inTree & ~binary_dilation(dotMask, iterations=DOT_HALO_CELLS)
    rows, columns = np.nonzero(isSpeck)
    colours = np.clip(wash[rows, columns] + (cells[rows, columns] - wash[rows, columns]) * FOAM_PUSH, 0, 255)
    return rows, columns, colours
