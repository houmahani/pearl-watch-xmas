const BYTES_PER_DOT = 7;   // cell index (uint32), diameter in fiftieths of a cell, colour index, spot in the cell (x and y, 4 bits each)
const DOTS_URL = new URL("../data/dots-tree.bin", import.meta.url);

// the reference's own dots, found one by one by tools/extractDots.py
async function loadMeasuredDots() {
  const bytes = new DataView(await (await fetch(DOTS_URL)).arrayBuffer());
  const dots = [];
  for (let offset = 0; offset < bytes.byteLength; offset += BYTES_PER_DOT) {
    dots.push({ cellIndex: bytes.getUint32(offset, true), size: bytes.getUint8(offset + 4), colourIndex: bytes.getUint8(offset + 5), spot: bytes.getUint8(offset + 6) });
  }
  return dots;
}

export const measuredDots = await loadMeasuredDots();
