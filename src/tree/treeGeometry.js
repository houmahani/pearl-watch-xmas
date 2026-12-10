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
