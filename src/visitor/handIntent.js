import { VISITOR } from "../config/visitor.js";
import { nowSeconds, pointer } from "../input/drag.js";
import { sandUnder } from "./fallenSand.js";
import { birdNear } from "../bird/bird.js";
import { catchableAt } from "../play/catchThings.js";

// What the hand is doing this frame. A press on the fallen sand waits to see if it's a click (help);
// it breaks once it drags or is held. A press on a bird shoos it, on a pearl or the star held out catches it. A press anywhere else breaks at once.
export const hand = { breaking: false };

export function updateHand() {
  const press = pointer.press;
  // read even once released: a quick tap can begin and end within one frame
  if (press && !press.intent && !pointer.down && !press.readAfterRelease) {
    press.readAfterRelease = true;
    if (catchableAt(press.x, press.y)) press.intent = "catch";
    else if (birdNear(press.x, press.y)) press.intent = "shooBird";
  }
  if (!pointer.down || !press || !pointer.screen) { hand.breaking = false; return; }
  press.intent ??= catchableAt(press.x, press.y) ? "catch" : birdNear(press.x, press.y) ? "shooBird" : sandUnder(press.x, press.y) === null ? "break" : "maybe";
  if (press.intent === "maybe" && (press.travelled >= VISITOR.tapMove || nowSeconds() - press.time > VISITOR.tapTime)) press.intent = "break";
  hand.breaking = press.intent === "break";
}
