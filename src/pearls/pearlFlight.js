import { PLAY } from "../config/play.js";
import { cellToScreen } from "../world/screenMapping.js";

// A pearl flies from where the visitor caught it to its spot on the tree, in a soft arc, and hangs there.
export function sendPearlToTree(pearl, fromX, fromY, seconds) {
  Object.assign(pearl, { state: "flying", carrier: "hand", flight: { fromX, fromY, start: seconds } });
}

export function stepPearlFlight(pearl, seconds) {
  const share = Math.min(1, Math.max(0, (seconds - pearl.flight.start) / PLAY.flySeconds));   // a start in the future: it waits its turn
  const to = cellToScreen(pearl.spot.x, pearl.spot.y);
  const eased = 1 - (1 - share) ** 3;
  const distance = Math.hypot(to.x - pearl.flight.fromX, to.y - pearl.flight.fromY);
  pearl.x = pearl.flight.fromX + (to.x - pearl.flight.fromX) * eased;
  pearl.y = pearl.flight.fromY + (to.y - pearl.flight.fromY) * eased - Math.sin(share * Math.PI) * distance * PLAY.flyArc;
  if (share >= 1) Object.assign(pearl, { state: "hung", carrier: null, flight: null });
}
