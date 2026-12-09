import { GRID } from "../config/grid.js";
import { starGeometry } from "./starGeometry.js";
import { measuredThickness } from "./measuredThickness.js";

export function buildStarPolygon(centreX, centreY, outerRadius) {
  const corners = [];
  for (let cornerIndex = 0; cornerIndex < 10; cornerIndex++) {
    const angle = -Math.PI / 2 + cornerIndex * Math.PI / 5;    // y goes down in the grid, so -90° points up
    const radius = cornerIndex % 2 === 0 ? outerRadius : outerRadius * 0.42;
    corners.push([centreX + Math.cos(angle) * radius, centreY + Math.sin(angle) * radius]);
  }
  return corners;
}

export function isInsidePolygon(pointX, pointY, polygon) {
  let inside = false;
  for (let current = 0, previous = polygon.length - 1; current < polygon.length; previous = current++) {
    const [currentX, currentY] = polygon[current];
    const [previousX, previousY] = polygon[previous];
    const crosses = (currentY > pointY) !== (previousY > pointY)
      && pointX < (previousX - currentX) * (pointY - currentY) / (previousY - currentY) + currentX;
    if (crosses) inside = !inside;
  }
  return inside;
}

// how far a point is from the nearest edge of the polygon
export function distanceToEdges(pointX, pointY, polygon) {
  let nearest = Infinity;
  for (let index = 0; index < polygon.length; index++) {
    const [startX, startY] = polygon[index];
    const [endX, endY] = polygon[(index + 1) % polygon.length];
    const edgeX = endX - startX, edgeY = endY - startY;
    const along = Math.max(0, Math.min(1, ((pointX - startX) * edgeX + (pointY - startY) * edgeY) / (edgeX * edgeX + edgeY * edgeY)));
    nearest = Math.min(nearest, Math.hypot(pointX - (startX + edgeX * along), pointY - (startY + edgeY * along)));
  }
  return nearest;
}

// the star's thickness at each cell (0 → 1): thin at the edges, a ridge down each arm, fattest in the centre
export function buildThickness() {
  if (measuredThickness) return Float32Array.from(measuredThickness, (value) => value / 255);
  const thickness = new Float32Array(GRID.width * GRID.height);
  const { centreX, centreY, outerRadius } = starGeometry();
  const polygon = buildStarPolygon(centreX, centreY, outerRadius);
  let deepest = 0;
  for (let cellY = 0; cellY < GRID.height; cellY++) {
    for (let cellX = 0; cellX < GRID.width; cellX++) {
      if (!isInsidePolygon(cellX + 0.5, cellY + 0.5, polygon)) continue;
      const depth = distanceToEdges(cellX + 0.5, cellY + 0.5, polygon);
      thickness[cellY * GRID.width + cellX] = depth;
      deepest = Math.max(deepest, depth);
    }
  }
  for (let index = 0; index < thickness.length; index++) thickness[index] = Math.pow(thickness[index] / deepest, 0.7);
  return thickness;
}
