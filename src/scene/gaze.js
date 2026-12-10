import { uniform } from "three/tsl";
import { MAGIC } from "../config/look.js";
import { pointer } from "../input/drag.js";
import { lerp } from "../helpers/math.js";

// where the visitor looks from: the cursor shifts the point of view a little, so front and back dots slide past each other
// (-1 to 1 across and down the window, eased)
export const gazeX = uniform(0);
export const gazeY = uniform(0);

export function stepGaze(deltaSeconds) {
  if (!pointer.screen) return;
  const follow = Math.min(1, deltaSeconds * MAGIC.gazeFollow);
  gazeX.value = lerp(gazeX.value, pointer.screen.x / innerWidth * 2 - 1, follow);
  gazeY.value = lerp(gazeY.value, pointer.screen.y / innerHeight * 2 - 1, follow);
}
