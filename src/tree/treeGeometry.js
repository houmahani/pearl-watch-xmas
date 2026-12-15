import { GRID } from "../config/grid.js";
import { TREE } from "../config/tree.js";

// one place that says where the tree is, in cells: its centre, size, top tip (finale) and perch
function buildTree() {
  const { imageBox, heightShare, widthStretch, core, topTip, perch } = TREE;
  const height = GRID.height * heightShare;
  const width = height * (imageBox.right - imageBox.left) / (imageBox.bottom - imageBox.top) * widthStretch;
  const left = GRID.width / 2 - width / 2, top = GRID.height - 1 - height;
  const inBox = (point) => ({ x: left + point.x * width, y: top + point.y * height });
  const centre = inBox(core);
  return { centreX: centre.x, centreY: centre.y, outerRadius: height / 2, width, topTip: inBox(topTip), perch: inBox(perch) };
}

const GEOMETRY = buildTree();
export function treeGeometry() { return GEOMETRY; }

const CONE_MARGIN = 1.1;   // a little wider than the cone, so grains on a bough's tip still count
// Whether a cell lies inside the tree's cone (from its top tip to its full width at the ground), not in the trail of dots beside it.
export function isInsideTreeCone(cellX, cellY) {
  const { topTip, width, centreX } = GEOMETRY;
  const down = (cellY - topTip.y) / (GRID.height - 1 - topTip.y);
  return down >= 0 && Math.abs(cellX - centreX) <= down * width / 2 * CONE_MARGIN;
}
