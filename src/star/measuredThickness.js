import { SHAPE } from "../config/shapes.js";

// the tree's thickness, measured from its outline (0–255 per cell); the star's comes from its exact polygon instead
const THICKNESS_URL = new URL("../data/shapeThickness-tree.bin", import.meta.url);
export const measuredThickness = SHAPE.name === "tree" ? new Uint8Array(await (await fetch(THICKNESS_URL)).arrayBuffer()) : null;
