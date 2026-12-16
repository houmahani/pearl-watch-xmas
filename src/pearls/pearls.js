import { PEARLS } from "../config/pearls.js";
import { GRID } from "../config/grid.js";
import { cellToScreen, groundScreenY } from "../world/screenMapping.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { inPixels } from "../world/view.js";
import { buildPearlSpots } from "./pearlSpots.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";
import { stepPearlFlight } from "./pearlFlight.js";
import { stepOfferedPearl } from "../play/invitePearl.js";
import { playSound } from "../sound/sounds.js";
import { decideWhoChases } from "../pearlCatch/decideToChase.js";
import { clock } from "../main.js";

// the lowest few already hang when we arrive (the elves have begun), the rest wait to be brought
// which pearls hang when the night starts: hungAtStart of them, at random among the startFromLowest lowest spots (drawn again each run)
let hungFirst = new Set();
export function chooseFirstPearls() {
  const lowest = Array.from({ length: PEARLS.startFromLowest }, (_, index) => index).sort(() => Math.random() - 0.5);
  hungFirst = new Set(lowest.slice(0, PEARLS.hungAtStart));
}
chooseFirstPearls();
export const startingState = (pearlIndex) => (ADDRESS_OPTIONS.pearlsUp || hungFirst.has(pearlIndex) ? "hung" : "later");
// Every pearl: its spot on the tree (cells), its colour, and where it is: in the basket, carried (by an elf), offered (tossed up to the visitor), flying (caught), hung, falling or fallen (screen x, y).
// night: which night the elves bring it (the lowest spots first); "later" until then. A pearl a thief takes is lost for good.
export const pearls = buildPearlSpots().sort((first, second) => second.y - first.y).map((spot, pearlIndex) => ({
  spot, colour: PEARLS.colours[pearlIndex % PEARLS.colours.length], night: Math.floor(pearlIndex / PEARLS.perNight),
  state: startingState(pearlIndex), carrier: null, x: 0, y: 0, speedX: 0, speedY: 0, hungAt: -Infinity,
}));
// the elves bring tonight's pearls (and any earlier ones not yet out) to the basket
export function bringPearlsFor(nightIndex) {
  for (const pearl of pearls) if (pearl.state === "later" && pearl.night <= nightIndex) pearl.state = "basket";
}
// the score: pearls on the tree, out of those brought so far
export const pearlScore = () => ({
  kept: pearls.filter((pearl) => pearl.state === "hung").length,
  brought: pearls.filter((pearl) => pearl.state !== "later").length,
  lost: pearls.filter((pearl) => pearl.state === "lost").length,
  given: pearls.filter((pearl) => pearl.state === "given").length,   // taken down to warm a sick elf
});
export const basketScreenX = () => cellToScreen(treeGeometry().centreX + PEARLS.basketShare * treeGeometry().width / 2, GRID.height).x;
// the next pearl in the basket nobody has taken: the one for the lowest spot, so the decoration climbs towards the star
export const nextBasketPearl = () => pearls.filter((pearl) => pearl.state === "basket" && !pearl.carrier).sort((first, second) => second.spot.y - first.spot.y)[0];
export const allPearlsHung = () => pearls.every((pearl) => pearl.state === "hung");
// the thieves took them all: no pearl left to hang tonight
export const everyPearlStolen = () => pearls.some((pearl) => pearl.state === "lost") && pearls.every((pearl) => pearl.state === "lost" || pearl.state === "later");
export const pearlsHung = () => pearls.filter((pearl) => pearl.state === "hung").length;

// A knock round this cell (radius in cells) shakes the hung pearls there loose: they fall from their spot.
export function loosenPearls(cellX, cellY, radius) {
  for (const pearl of pearls) {
    if (pearl.state !== "hung" || Math.hypot(pearl.spot.x - cellX, pearl.spot.y - cellY) > radius + PEARLS.shakenLoose) continue;
    const screen = cellToScreen(pearl.spot.x, pearl.spot.y);
    Object.assign(pearl, { state: "falling", x: screen.x, y: screen.y, speedX: (Math.random() - 0.5) * inPixels(160), speedY: -inPixels(80), gravity: PEARLS.gravity,
      dropped: true, dropHeight: groundScreenY() - screen.y });   // shaken from high it shatters on the snow (pearlCatch/pearlCatch.js)
    decideWhoChases(pearl, clock.elapsedTime);   // the free elves who can get under it in time run for it
  }
}

// Falling pearls drop, bounce on the snow and roll to a stop; caught ones fly to the tree; tossed ones wait for the visitor.
export function stepPearls(deltaSeconds, seconds) {
  const ground = groundScreenY();
  for (const pearl of pearls) {
    if (pearl.state === "flying") stepPearlFlight(pearl, seconds);
    if (pearl.state === "offered") stepOfferedPearl(pearl, seconds);
    if (pearl.state !== "falling") continue;
    pearl.speedY += inPixels(pearl.gravity ?? PEARLS.gravity) * deltaSeconds;   // a pearl dropped by a magpie falls gentler (pearlCatch/)
    pearl.x += pearl.speedX * deltaSeconds;
    pearl.y += pearl.speedY * deltaSeconds;
    pearl.speedX *= Math.max(0, 1 - PEARLS.roll * deltaSeconds);
    if (pearl.y < ground) continue;
    if (pearl.speedY > inPixels(120)) playSound("pearlLands");
    pearl.y = ground;
    pearl.speedY *= -PEARLS.bounce;
    if (Math.abs(pearl.speedY) < inPixels(40) && Math.abs(pearl.speedX) < inPixels(8)) pearl.state = "fallen";
  }
}
if (import.meta.env.DEV) window.pearls = pearls;   // debug: read their states in the console
