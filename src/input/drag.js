import { screenToWorld, worldToCell } from "../world/screenMapping.js";

export const pointer = { down: false, screen: null };
export const screenToCell = (clientX, clientY) => worldToCell(screenToWorld(clientX, clientY));
addEventListener("pointerdown", (event) => {
  if (event.target.closest(".lil-gui, #controls")) return;
  pointer.down = true; pointer.screen = { x: event.clientX, y: event.clientY };
});
addEventListener("pointermove", (event) => { pointer.screen = { x: event.clientX, y: event.clientY }; });
addEventListener("pointerup", () => { pointer.down = false; });
addEventListener("pointercancel", () => { pointer.down = false; });
