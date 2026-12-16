import { CATCH } from "../config/pearlCatch.js";
import { inPixels } from "../world/view.js";

// seconds until a dropped pearl gets down to this screen y (it accelerates: ½·g·t² + speed·t = distance)
export function secondsToFallTo(pearl, screenY) {
  const gravity = inPixels(CATCH.fallGravity), distance = screenY - pearl.y;
  if (distance <= 0) return 0;
  return (-pearl.speedY + Math.sqrt(pearl.speedY ** 2 + 2 * gravity * distance)) / gravity;
}
// where it will be across the screen by then
export const landingX = (pearl, screenY) => pearl.x + pearl.speedX * secondsToFallTo(pearl, screenY);
