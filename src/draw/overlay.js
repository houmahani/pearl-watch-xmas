// the elves' 2D layers: the overlay on top of everything, and the walker's layer, shown in the 3D scene at the walker's depth (scene/walkerCard.js)
export const overlay = document.getElementById("overlay");
export const walkerLayer = document.createElement("canvas");
const overlayContext = overlay.getContext("2d");
const walkerContext = walkerLayer.getContext("2d");
// what the drawing code draws on: the overlay, unless the walker's layer is switched on
export let context = overlayContext;
export function drawOnWalkerLayer() { context = walkerContext; }
export function drawOnOverlay() { context = overlayContext; }
export function drawOn(canvasContext) { context = canvasContext; }   // any other canvas (the characters page)

export function resizeOverlay() {
  const pixelRatio = Math.min(devicePixelRatio, 2);
  for (const [canvas, canvasContext] of [[overlay, overlayContext], [walkerLayer, walkerContext]]) {
    canvas.width = innerWidth * pixelRatio;
    canvas.height = innerHeight * pixelRatio;
    canvasContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }
}
resizeOverlay();
