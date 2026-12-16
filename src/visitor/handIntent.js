import { VISITOR } from "../config/visitor.js";
import { nowSeconds, pointer } from "../input/drag.js";
import { birdNear } from "../bird/bird.js";
import { catchableAt } from "../play/catchThings.js";
import { noteMiss } from "../threats/magpie/drawMagpieCues.js";

// What the hand is doing this frame. A press on the fallen sand waits to see if it's a click (help);
// it breaks once it drags or is held. A press on a bird shoos it, on a pearl or the star held out catches it. Anywhere else too, only a drag or a hold breaks: a tap meant for a magpie never hurts the tree.
export const hand = { breaking: false };

export function updateHand() {
  const press = pointer.press;
  // read even once released: a quick tap can begin and end within one frame
  if (press && !press.intent && !pointer.down && !press.readAfterRelease) {
    press.readAfterRelease = true;
    press.found = catchableAt(press.x, press.y);
    if (press.found) press.intent = "catch";
    else if (birdNear(press.x, press.y)) press.intent = "shooBird";
  }
  if (press && !pointer.down && !press.missChecked) {   // a tap that caught nothing, near a magpie: show the miss
    press.missChecked = true;
    if (!press.intent || press.intent === "maybe") noteMiss(press.x, press.y);
  }
  if (!pointer.down || !press || !pointer.screen) { hand.breaking = false; return; }
  if (!press.intent) press.found = catchableAt(press.x, press.y);   // decided as it presses: a falling pearl won't wait
  press.intent ??= press.found ? "catch" : birdNear(press.x, press.y) ? "shooBird" : "maybe";   // a quick tap never breaks: only a drag or a hold
  if (press.intent === "maybe" && (press.travelled >= VISITOR.tapMove || nowSeconds() - press.time > VISITOR.tapTime)) press.intent = "break";
  hand.breaking = press.intent === "break";
}
