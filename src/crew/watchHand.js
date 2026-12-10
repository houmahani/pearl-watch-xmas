import { ELF } from "../config/elf.js";
import { VISITOR } from "../config/visitor.js";
import { noticeDistance } from "../visitor/crewWariness.js";
import { pointer } from "../input/drag.js";
import { inPixels } from "../world/view.js";

const HEAD_HEIGHT = ELF.legLength + ELF.bodyHeight + ELF.headRadius;   // elf units from the feet to the eyes

// Where the elf's eyes point: eased toward the visitor's hand, in the elf's own facing.
export function gazeAt(elf, footY, scale) {
  const target = { x: 0, y: 0 };
  if (pointer.screen) {
    const deltaX = pointer.screen.x - elf.x;
    const deltaY = pointer.screen.y - (footY - HEAD_HEIGHT * scale);
    const length = Math.hypot(deltaX, deltaY) || 1;
    target.x = (deltaX / length) * ELF.facing;
    target.y = deltaY / length;
  }
  elf.gaze ??= { x: 0, y: 0 };
  elf.gaze.x += (target.x - elf.gaze.x) * VISITOR.gazeEase;
  elf.gaze.y += (target.y - elf.gaze.y) * VISITOR.gazeEase;
  return { x: elf.gaze.x * VISITOR.eyeShift, y: elf.gaze.y * VISITOR.eyeShift };
}
// A resting elf turns to face the hand when it comes close.
export function faceTheHand(elf) {
  if (elf.task !== "rest" || !pointer.screen) return;
  if (Math.abs(pointer.screen.x - elf.x) < inPixels(noticeDistance())) ELF.facing = Math.sign(pointer.screen.x - elf.x) || ELF.facing;
}
