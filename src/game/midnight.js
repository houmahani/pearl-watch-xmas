import { GAME } from "../config/game.js";
import { game } from "./gameState.js";
import { nightLength } from "./chapter.js";
import { isRebuilding, rebuild } from "../rebuild/rebuild.js";
import { magpies } from "../threats/magpie/magpies.js";

const kingStillComing = () => magpies.some((magpie) => magpie.king && magpie.stage !== "flee");

// Midnight: when the night's time is up, or a breath after the magpie king's rebuilt tree lands (the night's last moment);
// never while the king is still on its way or the tree is still a cloud.
export function midnightIsDue(seconds) {
  if (isRebuilding() || kingStillComing()) return false;
  const landed = rebuild.landedAt !== null && seconds - rebuild.landedAt >= GAME.midnightAfterLanding;
  if (landed) game.nightHeld = Math.max(game.nightHeld, nightLength());   // the HUD reads midnight too
  return landed || game.nightHeld >= nightLength();
}
