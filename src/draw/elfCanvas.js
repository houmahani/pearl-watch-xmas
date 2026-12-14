import { context, drawOn } from "./overlay.js";
import { ELF } from "../config/elf.js";

// A sharp canvas of a given size in CSS pixels, and a way to draw elves on it at a given scale.
export function createElfCanvas(width, height, className = "") {
  const canvas = document.createElement("canvas");
  canvas.className = className;
  sizeElfCanvas(canvas, width, height);
  return canvas;
}
export function sizeElfCanvas(canvas, width, height) {
  const pixelRatio = Math.min(devicePixelRatio, 2);
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
}
export function drawElvesOn(canvas, scale, drawThem) {
  const canvasContext = canvas.getContext("2d");
  const pixelRatio = canvas.width / parseFloat(canvas.style.width);
  canvasContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  canvasContext.clearRect(0, 0, canvas.width, canvas.height);
  const keepScale = ELF.scale, keepFacing = ELF.facing, keepContext = context;
  drawOn(canvasContext);
  ELF.scale = scale;
  ELF.facing = 1;
  drawThem(canvasContext);
  ELF.scale = keepScale;
  ELF.facing = keepFacing;
  drawOn(keepContext);   // back to wherever the scene was drawing
}
