

// where the mouse is, from -1 to 1 on each axis (0 = centre of the screen)
export const mouseLean = { targetX: 0, targetY: 0, turn: 0, tilt: 0 };
addEventListener("pointermove", (event) => {
  mouseLean.targetX = event.clientX / innerWidth * 2 - 1;
  mouseLean.targetY = event.clientY / innerHeight * 2 - 1;
});
addEventListener("pointerleave", () => { mouseLean.targetX = 0; mouseLean.targetY = 0; });
