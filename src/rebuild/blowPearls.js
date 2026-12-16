import { REBUILD } from "../config/rebuild.js";
import { pearls } from "../pearls/pearls.js";
import { sendPearlToTree } from "../pearls/pearlFlight.js";
import { cellToScreen } from "../world/screenMapping.js";
import { inPixels } from "../world/view.js";

// The crash blows every hung pearl off the tree, away from where the king hit; they lie in the snow, and fly home with the tree.
export function blowPearlsOff(originCellX, originCellY) {
  const origin = cellToScreen(originCellX, originCellY);
  for (const pearl of pearls) {
    if (pearl.state !== "hung") continue;
    const spot = cellToScreen(pearl.spot.x, pearl.spot.y);
    const length = Math.hypot(spot.x - origin.x, spot.y - origin.y) || 1;
    const speed = inPixels(REBUILD.pearlBlow.speed * (0.7 + Math.random() * 0.6));
    Object.assign(pearl, { state: "falling", blownOff: true, x: spot.x, y: spot.y, speedX: (spot.x - origin.x) / length * speed, speedY: (spot.y - origin.y) / length * speed - inPixels(REBUILD.pearlBlow.lift) });
  }
}

// the tree is back: each pearl it lost flies up to its own spot, one after the other
export function bringPearlsHome(seconds) {
  pearls.filter((pearl) => pearl.blownOff && (pearl.state === "fallen" || pearl.state === "falling") && !pearl.carrier).forEach((pearl, order) => {
    pearl.blownOff = false;
    sendPearlToTree(pearl, pearl.x, pearl.y, seconds + order * REBUILD.pearlBlow.homeStagger);
  });
}
