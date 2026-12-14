import { THREATS } from "../threats/threats.js";
import { evening } from "../evening/eveningClock.js";
import { star, placeStar } from "../star/star.js";

// ?try: no game, one button per event, to see each on its own; plus day or night, and the star up (for the magpie king to take).
const EVENTS = [
  ["magpie", "magpie"], ["magpieKing", "magpie king"], ["villageSnowball", "snowball"], ["shootingStar", "shooting star"], ["wishStar", "wishing star"],
  ["firework", "firework"], ["icicle", "icicle"], ["flock", "flock"], ["gust", "gust"], ["storm", "storm"],
];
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
  addButton("day", () => { evening.progress = DAY; });
  addButton("night", () => { evening.progress = NIGHT; });
  addButton("star up", () => { if (star.state !== "up") placeStar(clock.elapsedTime); });
  document.body.append(bar);
  evening.paused = true;
}
