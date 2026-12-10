import { SHAPE } from "../config/shapes.js";

const BYTES_PER_DOT = 7;   // cell index (uint32), diameter in fiftieths of a cell, colour index, spot in the cell (x and y, 4 bits each)

// the reference's own dots, found one by one by tools/extractDots.py (null when the shape doesn't use them)
async function loadMeasuredDots() {
  if (!SHAPE.dotsFromImage) return null;
  const bytes = new DataView(await (await fetch(new URL(`../data/dots${SHAPE.dataSuffix}.bin`, import.meta.url))).arrayBuffer());
  const dots = [];
  for (let offset = 0; offset < bytes.byteLength; offset += BYTES_PER_DOT) {
    dots.push({ cellIndex: bytes.getUint32(offset, true), size: bytes.getUint8(offset + 4), colourIndex: bytes.getUint8(offset + 5), spot: bytes.getUint8(offset + 6) });
  }
  return dots;
}

export const measuredDots = await loadMeasuredDots();
