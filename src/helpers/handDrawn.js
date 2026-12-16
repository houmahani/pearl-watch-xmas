import { pseudoRandom } from "./math.js";

const SVG = "http://www.w3.org/2000/svg";
const STEP_PIXELS = 18;   // a point every this many px along the line
const WOBBLE_PIXELS = 1.6;

// A rounded rectangle drawn by hand: points along it, each nudged a little, joined by smooth curves; the end overshoots the start, like a pen.
// filled: the shape is filled with the line's colour (a button), not only outlined
export function drawWobblyFrame(svg, { inset = 10, radius = 18, dotted = false, seed = 1, width: lineWidth = 2, filled = false } = {}) {
  const { width, height } = svg.getBoundingClientRect();
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.replaceChildren();
  const points = roundedRectPoints(inset, inset, width - inset * 2, height - inset * 2, radius);
  const nudged = points.map((point, index) => ({ x: point.x + (pseudoRandom(seed + index * 2) - 0.5) * WOBBLE_PIXELS * 2, y: point.y + (pseudoRandom(seed + index * 2 + 1) - 0.5) * WOBBLE_PIXELS * 2 }));
  nudged.push({ x: nudged[0].x + 6, y: nudged[0].y + 1.5 }, { x: nudged[1].x + 4, y: nudged[1].y + 2.5 });   // the pen goes a little past where it began
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", smoothPath(nudged));
  path.setAttribute("fill", filled ? "currentColor" : "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", lineWidth);
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  if (dotted) path.setAttribute("stroke-dasharray", `0 ${lineWidth * 4.5}`), path.setAttribute("stroke-width", lineWidth * 1.6);
  svg.append(path);
}

function roundedRectPoints(left, top, width, height, radius) {
  const points = [];
  const edge = (fromX, fromY, toX, toY) => {
    const steps = Math.max(1, Math.round(Math.hypot(toX - fromX, toY - fromY) / STEP_PIXELS));
    for (let step = 0; step < steps; step++) points.push({ x: fromX + (toX - fromX) * step / steps, y: fromY + (toY - fromY) * step / steps });
  };
  const corner = (centreX, centreY, startAngle) => {
    for (let step = 0; step < 4; step++) { const angle = startAngle + step * Math.PI / 8; points.push({ x: centreX + Math.cos(angle) * radius, y: centreY + Math.sin(angle) * radius }); }
  };
  edge(left + radius, top, left + width - radius, top);
  corner(left + width - radius, top + radius, -Math.PI / 2);
  edge(left + width, top + radius, left + width, top + height - radius);
  corner(left + width - radius, top + height - radius, 0);
  edge(left + width - radius, top + height, left + radius, top + height);
  corner(left + radius, top + height - radius, Math.PI / 2);
  edge(left, top + height - radius, left, top + radius);
  corner(left + radius, top + radius, Math.PI);
  return points;
}

// through every point, with curves whose handles are the midpoints (a smooth, slightly loose line)
function smoothPath(points) {
  let path = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let index = 1; index < points.length - 1; index++) {
    const middleX = (points[index].x + points[index + 1].x) / 2, middleY = (points[index].y + points[index + 1].y) / 2;
    path += ` Q ${points[index].x.toFixed(1)} ${points[index].y.toFixed(1)} ${middleX.toFixed(1)} ${middleY.toFixed(1)}`;
  }
  return path;
}

const TREE_ROWS = 5, TREE_DOT_GAP = 4.2;   // the little tree of dots in the postmark's middle
function dottedTree() {
  let dots = `<path d="M 0 -17 l 1.4 2.8 3 .4 -2.2 2 .6 3 -2.8 -1.5 -2.8 1.5 .6 -3 -2.2 -2 3 -.4 z" fill="currentColor"/>`;
  for (let row = 1; row <= TREE_ROWS; row++) {
    for (let dot = 0; dot < row; dot++) dots += `<circle cx="${((dot - (row - 1) / 2) * TREE_DOT_GAP).toFixed(1)}" cy="${(-12 + row * TREE_DOT_GAP).toFixed(1)}" r="${(1.1 + row * 0.12).toFixed(2)}" fill="currentColor"/>`;
  }
  return dots + `<rect x="-1" y="${-12 + (TREE_ROWS + 1) * TREE_DOT_GAP - 1.5}" width="2" height="3.5" fill="currentColor"/>`;
}
// long wavy cancel lines, each broken here and there like worn ink
function cancelLines(length) {
  let lines = "";
  for (let line = 0; line < 4; line++) {
    const y = -21 + line * 12;
    lines += `<path d="M 48 ${y} ${Array.from({ length: Math.ceil(length / 40) }, () => "q 10 -6 20 0 t 20 0").join(" ")}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="${46 + line * 13} 5 ${70 - line * 9} 4"/>`;
  }
  return lines;
}

// A round postmark: two inked rings, words round the top and the bottom, a little tree of dots in the middle, wavy cancel lines running off to the right; the ink a little worn.
export function drawPostmark(svg, topText, bottomText, cancelLength = 230) {
  svg.innerHTML = `
    <defs>
      <path id="stamp-top" d="M -36 0 A 36 36 0 0 1 36 0"/>
      <path id="stamp-bottom" d="M -36 0 A 36 36 0 0 0 36 0"/>
      <filter id="stamp-wear"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.6"/><feComposite in="SourceGraphic" operator="in"/></filter>
    </defs>
    <g filter="url(#stamp-wear)">
      <circle r="45" fill="none" stroke="currentColor" stroke-width="2.4"/>
      <circle r="27" fill="none" stroke="currentColor" stroke-width="1.3"/>
      <text font-size="9.5" letter-spacing="2" fill="currentColor"><textPath href="#stamp-top" startOffset="50%" text-anchor="middle">${topText}</textPath></text>
      <text font-size="9.5" letter-spacing="2" fill="currentColor" dy="7"><textPath href="#stamp-bottom" startOffset="50%" text-anchor="middle">${bottomText}</textPath></text>
      ${dottedTree()}
      ${cancelLines(cancelLength)}
    </g>`;
}
