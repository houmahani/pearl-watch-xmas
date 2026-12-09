import { SHAPE } from "../config/shapes.js";

// the speck colours measured from the shape's reference image (linear RGBA): 64, or the 256 colours of its own dots
const paletteFile = SHAPE.dotsFromImage ? `dotPalette${SHAPE.dataSuffix}` : `speckPalette${SHAPE.dataSuffix}`;
export const { SPECK_PALETTE } = await import(`../data/${paletteFile}.js`);
