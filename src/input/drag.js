import { VISITOR } from "../config/visitor.js";
import { screenToWorld, worldToCell } from "../world/screenMapping.js";

// press: where and when the hand went down, and how far it has moved since; taps: quick presses that barely moved (clicks)
export const pointer = { down: false, screen: null, press: null, taps: [] };
export const screenToCell = (clientX, clientY) => worldToCell(screenToWorld(clientX, clientY));
export const nowSeconds = () => performance.now() / 1000;
addEventListener("pointerdown", (event) => {
  if (event.target.closest(".lil-gui, #controls, #sound-toggle, #try-bar, #card")) return;
  pointer.down = true; pointer.screen = { x: event.clientX, y: event.clientY };
  pointer.press = { x: event.clientX, y: event.clientY, time: nowSeconds(), travelled: 0, intent: null, strokeNoted: false };
});
addEventListener("pointermove", (event) => {
  pointer.screen = { x: event.clientX, y: event.clientY };
  if (pointer.down && pointer.press) pointer.press.travelled = Math.max(pointer.press.travelled, Math.hypot(event.clientX - pointer.press.x, event.clientY - pointer.press.y));
});
// a finger lifted leaves no hand behind (a mouse stays where it is)
const liftHand = (event) => { pointer.down = false; if (event.pointerType !== "mouse") pointer.screen = null; };
addEventListener("pointerup", (event) => {
  const press = pointer.press;
  if (pointer.down && press && press.travelled < VISITOR.tapMove && nowSeconds() - press.time < VISITOR.tapTime) pointer.taps.push(press);
  liftHand(event);
});
addEventListener("pointercancel", liftHand);
if (import.meta.env.DEV) window.pointer = pointer;   // debug: the hand
