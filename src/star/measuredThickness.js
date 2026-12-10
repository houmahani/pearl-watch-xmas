// the tree's thickness, measured from its outline (0–255 per cell)
const THICKNESS_URL = new URL("../data/shapeThickness-tree.bin", import.meta.url);
export const measuredThickness = new Uint8Array(await (await fetch(THICKNESS_URL)).arrayBuffer());
