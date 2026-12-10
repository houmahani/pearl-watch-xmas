import { uniform } from "three/tsl";
import { MAGIC } from "../config/look.js";
import { pointer } from "../input/drag.js";
import { lerp } from "../helpers/math.js";

// how far the tree is turned on its trunk (radians): a slow sway of its own, plus the cursor across the window
export const treeTurn = uniform(0);
const gaze = { x: 0 };   // -1 to 1 across the window, eased

export function stepTreeTurn(seconds, deltaSeconds) {
  if (pointer.screen) gaze.x = lerp(gaze.x, pointer.screen.x / innerWidth * 2 - 1, Math.min(1, deltaSeconds * MAGIC.gazeFollow));
  treeTurn.value = Math.sin(seconds * Math.PI * 2 / MAGIC.turnSeconds) * MAGIC.turnAngle + gaze.x * MAGIC.gazeTurn;
}
