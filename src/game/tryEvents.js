import { startRebuild } from "../rebuild/rebuild.js";
import { startEndFireworks } from "../wonders/endFireworks.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { THREATS } from "../threats/threats.js";
import { evening } from "../evening/eveningClock.js";
import { star, placeStar } from "../star/star.js";
import { startFirstSnow } from "../wonders/firstSnow.js";
import { startFrost } from "../wonders/frost.js";
import { startAurora } from "../wonders/aurora.js";
import { startGeese } from "../wonders/geese.js";

// ?try: no game, one button per event and per wonder, to see each on its own; plus day or night, and the star up (for the magpie king to take).
const EVENTS = [
  ["magpie", "magpie"], ["magpieKing", "magpie king"], ["villageSnowball", "snowball"], ["shootingStar", "shooting star"], ["wishStar", "wishing star"],
  ["firework", "firework"], ["icicle", "icicle"], ["flock", "flock"], ["gust", "gust"], ["storm", "storm"],
];
// the wonders of the nights
const WONDER_BUTTONS = [["first snow", startFirstSnow], ["frost", startFrost], ["northern lights", startAurora], ["wild geese", startGeese]];
const DAY = 0.15, NIGHT = 0.95;

export function showTryButtons(clock) {
  const bar = document.createElement("div");
  bar.id = "try-bar";
  const addButton = (label, onPress) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.addEventListener("click", onPress);
    bar.append(button);
  };
  for (const [kind, label] of EVENTS) addButton(label, () => THREATS[kind].start(clock.elapsedTime, false));
  for (const [label, start] of WONDER_BUTTONS) addButton(label, () => start(clock.elapsedTime));
  addButton("rebuild", () => startRebuild(treeGeometry().centreX, treeGeometry().centreY, clock.elapsedTime));
  addButton("fireworks", () => startEndFireworks(clock.elapsedTime));
  addButton("day", () => { evening.progress = DAY; });
  addButton("night", () => { evening.progress = NIGHT; });
  addButton("star up", () => { if (star.state !== "up") placeStar(clock.elapsedTime); });
  document.body.append(bar);
  evening.paused = true;
}
