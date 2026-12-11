import { ELF } from "../config/elf.js";
import { VISITOR } from "../config/visitor.js";
import { noticeDistance } from "../visitor/crewWariness.js";
import { pointer } from "../input/drag.js";
import { birdOnScreen } from "../bird/bird.js";
import { inPixels } from "../world/view.js";

const HEAD_HEIGHT = ELF.legLength + ELF.bodyHeight + ELF.headRadius;   // elf units from the feet to the eyes

// Where the elf's eyes point: eased toward a passing bird, or else the visitor's hand, in the elf's own facing.
export function gazeAt(elf, footY, scale) {
  const target = { x: 0, y: 0 };
  const looked = birdOnScreen() ?? pointer.screen;
  if (looked) {
    const deltaX = looked.x - elf.x;
    const deltaY = looked.y - (footY - HEAD_HEIGHT * scale);
    const length = Math.hypot(deltaX, deltaY) || 1;
    target.x = (deltaX / length) * ELF.facing;
    target.y = deltaY / length;
  }
  elf.gaze ??= { x: 0, y: 0 };
  elf.gaze.x += (target.x - elf.gaze.x) * VISITOR.gazeEase;
  elf.gaze.y += (target.y - elf.gaze.y) * VISITOR.gazeEase;
  return { x: elf.gaze.x * VISITOR.eyeShift, y: elf.gaze.y * VISITOR.eyeShift };
}
// A resting elf turns to face the hand when it comes close, and only turns round again once the hand is well past it (no flicking side to side).
export function faceTheHand(elf) {
  const offset = pointer.screen ? pointer.screen.x - elf.x : Infinity;
  if (elf.task !== "rest" || Math.abs(offset) >= inPixels(noticeDistance())) { elf.handSide = null; return; }
  if (Math.abs(offset) > inPixels(VISITOR.turnDeadZone) || !elf.handSide) elf.handSide = Math.sign(offset) || elf.facing;
  ELF.facing = elf.handSide;
}
