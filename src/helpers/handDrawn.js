import { pseudoRandom } from "./math.js";

const SVG = "http://www.w3.org/2000/svg";
const STEP_PIXELS = 18;   // a point every this many px along the line
const WOBBLE_PIXELS = 1.6;

// A rounded rectangle drawn by hand: points along it, each nudged a little, joined by smooth curves; the end overshoots the start, like a pen.
export function drawWobblyFrame(svg, { inset = 10, radius = 18, dotted = false, seed = 1, width: lineWidth = 2 } = {}) {
  const { width, height } = svg.getBoundingClientRect();
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.replaceChildren();
  const points = roundedRectPoints(inset, inset, width - inset * 2, height - inset * 2, radius);
  const nudged = points.map((point, index) => ({ x: point.x + (pseudoRandom(seed + index * 2) - 0.5) * WOBBLE_PIXELS * 2, y: point.y + (pseudoRandom(seed + index * 2 + 1) - 0.5) * WOBBLE_PIXELS * 2 }));
  nudged.push({ x: nudged[0].x + 6, y: nudged[0].y + 1.5 }, { x: nudged[1].x + 4, y: nudged[1].y + 2.5 });   // the pen goes a little past where it began
  const path = document.createElementNS(SVG, "path");
  path.setAttribute("d", smoothPath(nudged));
  path.setAttribute("fill", "none");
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

// A round postmark: two inked rings, the words round the top, the date in the middle, and wavy cancel lines off to the side.
export function drawPostmark(svg, ringText, middleText) {
  svg.innerHTML = `
    <defs><path id="stamp-arc" d="M -35 2 A 35 35 0 0 1 35 2"/></defs>
    <circle r="44" fill="none" stroke="currentColor" stroke-width="2.2"/>
    <circle r="27" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <text font-size="8.5" letter-spacing="1.5" fill="currentColor"><textPath href="#stamp-arc" startOffset="50%" text-anchor="middle">${ringText}</textPath></text>
    <text y="5" font-size="13" text-anchor="middle" fill="currentColor">${middleText}</text>
    <path d="M 50 -12 q 10 -6 20 0 t 20 0 t 20 0 M 50 0 q 10 -6 20 0 t 20 0 t 20 0 M 50 12 q 10 -6 20 0 t 20 0 t 20 0" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
}
