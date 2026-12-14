import { pearls, nextBasketPearl } from "./pearls.js";
import { sendPearlToTree } from "./pearlFlight.js";
import { showTip } from "../game/tip.js";

// A wish on the star: a stolen pearl comes back and flies to its spot; with none stolen, one waiting (in the snow or the basket) flies up.
export function grantWish(fromX, fromY, seconds) {
  const lost = pearls.find((pearl) => pearl.state === "lost");
  const waiting = pearls.find((pearl) => pearl.state === "fallen") ?? nextBasketPearl();
  const pearl = lost ?? waiting;
  if (!pearl) { showTip("Wish made. The tree is all lit."); return; }
  pearl.offer = null;
  sendPearlToTree(pearl, fromX, fromY, seconds);
  showTip(lost ? "Wish granted: a stolen pearl comes back!" : "Wish granted: a pearl flies up to the tree!");
}
