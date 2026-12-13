import { PEARLS } from "../config/pearls.js";
import { GRID } from "../config/grid.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { inPixels } from "../world/view.js";
import { buildPearlSpots } from "./pearlSpots.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

// Every pearl: its spot on the tree (cells), its colour, and where it is: in the basket, carried (by an elf), hung, falling or fallen (screen x, y).
export const pearls = buildPearlSpots().map((spot, pearlIndex) => ({
  spot, colour: PEARLS.colours[pearlIndex % PEARLS.colours.length], state: ADDRESS_OPTIONS.pearlsUp ? "hung" : "basket", carrier: null, x: 0, y: 0, speedX: 0, speedY: 0, hungAt: -Infinity,
}));
export const basketScreenX = () => cellToScreen(treeGeometry().centreX + PEARLS.basketShare * treeGeometry().width / 2, GRID.height).x;
export const allPearlsHung = () => pearls.every((pearl) => pearl.state === "hung");
export const pearlsHung = () => pearls.filter((pearl) => pearl.state === "hung").length;

// A knock round this cell (radius in cells) shakes the hung pearls there loose: they fall from their spot.
export function loosenPearls(cellX, cellY, radius) {
  for (const pearl of pearls) {
    if (pearl.state !== "hung" || Math.hypot(pearl.spot.x - cellX, pearl.spot.y - cellY) > radius + PEARLS.shakenLoose) continue;
    const screen = cellToScreen(pearl.spot.x, pearl.spot.y);
    Object.assign(pearl, { state: "falling", x: screen.x, y: screen.y, speedX: (Math.random() - 0.5) * inPixels(160), speedY: -inPixels(80) });
  }
}

// Falling pearls drop, bounce on the snow and roll to a stop.
export function stepPearls(deltaSeconds) {
  const ground = groundScreenY();
  for (const pearl of pearls) {
    if (pearl.state !== "falling") continue;
    pearl.speedY += inPixels(PEARLS.gravity) * deltaSeconds;
    pearl.x += pearl.speedX * deltaSeconds;
    pearl.y += pearl.speedY * deltaSeconds;
    pearl.speedX *= Math.max(0, 1 - PEARLS.roll * deltaSeconds);
    if (pearl.y < ground) continue;
    pearl.y = ground;
    pearl.speedY *= -PEARLS.bounce;
    if (Math.abs(pearl.speedY) < inPixels(40) && Math.abs(pearl.speedX) < inPixels(8)) pearl.state = "fallen";
  }
}
