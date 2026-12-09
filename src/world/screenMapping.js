import { GRID, WORLD } from "../config/grid.js";
import { hoverWorld } from "../scene/sandDots.js";
import { view } from "./view.js";

// world ↔ screen ↔ cell conversions
const worldToScreenX = (worldX) => innerWidth / 2 + worldX * view.pixelsPerWorld;
const worldToScreenY = (worldY) => innerHeight / 2 - worldY * view.pixelsPerWorld;
export const screenToWorldX = (screenX) => (screenX - innerWidth / 2) / view.pixelsPerWorld;
export const screenToWorldY = (screenY) => (innerHeight / 2 - screenY) / view.pixelsPerWorld;
// how many screen pixels the star is lifted right now (the elves on it move with it)
export const hoverScreen = () => hoverWorld.value * view.pixelsPerWorld;
export function cellToScreen(cellX, cellY) {
  const worldX = cellX / GRID.width * WORLD.width - WORLD.width / 2;
  const worldY = WORLD.bottom + WORLD.height - cellY / GRID.height * WORLD.height;
  return { x: worldToScreenX(worldX), y: worldToScreenY(worldY) };
}
export function screenXToCell(screenX) {
  return (screenToWorldX(screenX) + WORLD.width / 2) / WORLD.width * GRID.width;
}
export const groundScreenY = () => cellToScreen(0, GRID.height).y;
