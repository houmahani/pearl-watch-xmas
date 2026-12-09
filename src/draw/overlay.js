

export const overlay = document.getElementById("overlay");
export const context = overlay.getContext("2d");
export function resizeOverlay() {
  const pixelRatio = Math.min(devicePixelRatio, 2);
  overlay.width = innerWidth * pixelRatio;
  overlay.height = innerHeight * pixelRatio;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}
resizeOverlay();
