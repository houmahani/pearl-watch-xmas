import { inCells } from "./grid.js";

export const PALETTE = { paper: "#F6EEE7", ink: "#2F2823" };   // paper measured from the style frame
export const PAPER = { grain: 0.012, fibres: 0.008 };
// an abstract floor that recedes behind the elves, and the floating star's soft shadow on it
export const FLOOR = { tone: "#E9DACD", horizonTone: "#F8EEE6", depth: 40, distanceFade: 0.35, shadow: 0.22, shadowColour: "#9C7C73" };   // depth in world units: far enough to reach the horizon   // how visible the paper texture is
// each grain is drawn as its own round dot (sizes in cells)
export const DOTS = { show: true, size: 0.7, crispness: 1, contrast: 2.5, minPixels: 1.3, sizeSpread: 1.6, jitter: 0.9, hover: 0.012, hoverSpeed: 0.8 };
// the star as a real volume: each grain becomes several dots spread through the star's thickness
// the coloured glow behind the specks, taken from the style frame (specks blurred away)
export const HAZE = { show: true, strength: 0.15, centreLight: 0.6, cream: "#FCD5BA", edgeVeil: 0.5, block: inCells(8), saturation: 1.3 };   // block: cells per side of one 'presence' square
// mouseTurn / mouseTilt: how far (radians) the star turns towards the cursor; mouseFollow: how quickly it catches up
export const VOLUME = { mouseTurn: 0.45, mouseTilt: 0.3, mouseFollow: 3, dotsPerGrain: 2, depth: 0.3, dotStrength: 1, thickPower: 0.7, edgeTranslucency: 0.3, centreWash: 0.7, sway: 0.2, swaySpeed: 0.25 };   // depth in world units (front to centre); sway in radians
