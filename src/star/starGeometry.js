import { GRID } from "../config/grid.js";
import { STAR } from "../config/star.js";
import { SHAPE } from "../config/shapes.js";
import { toRadians } from "../helpers/math.js";

const BOTTOM_TIP_DROP = 0.809;   // how far the star's bottom tips sit below its centre (share of the radius)
const STAR_HALF_WIDTH = 0.951;   // the star's side tips (share of the radius)
const INNER_RADIUS = 0.42;       // the star's inner corners (share of the radius)
const PERCH_ALONG_ARM = 0.62;    // how far out along the right arm the perch sits

function buildStar() {
  const outerRadius = GRID.height * STAR.radius;
  const centreX = GRID.width / 2;
  const centreY = GRID.height - 1 - GRID.height * STAR.lift - outerRadius * BOTTOM_TIP_DROP;
  const pointAt = (angle, radius) => ({ x: centreX + Math.cos(toRadians(angle)) * radius, y: centreY + Math.sin(toRadians(angle)) * radius });
  const inner = pointAt(-54, outerRadius * INNER_RADIUS), tip = pointAt(-18, outerRadius);
  const perch = { x: inner.x + (tip.x - inner.x) * PERCH_ALONG_ARM, y: inner.y + (tip.y - inner.y) * PERCH_ALONG_ARM };
  return { centreX, centreY, outerRadius, width: outerRadius * 2 * STAR_HALF_WIDTH, topTip: { x: centreX, y: centreY - outerRadius }, perch };
}

function buildTree() {
  const { imageBox, heightShare, widthStretch, core, topTip, perch } = SHAPE;
  const height = GRID.height * heightShare;
  const width = height * (imageBox.right - imageBox.left) / (imageBox.bottom - imageBox.top) * widthStretch;
  const left = GRID.width / 2 - width / 2, top = GRID.height - 1 - height;
  const inBox = (point) => ({ x: left + point.x * width, y: top + point.y * height });
  const centre = inBox(core);
  return { centreX: centre.x, centreY: centre.y, outerRadius: height / 2, width, topTip: inBox(topTip), perch: inBox(perch) };
}

// one place that says where the shape is, in cells: its centre, size, top tip (finale) and perch
const GEOMETRY = SHAPE.name === "tree" ? buildTree() : buildStar();
export function starGeometry() { return GEOMETRY; }
