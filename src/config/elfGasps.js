import { ELF } from "./elf.js";

// How each elf gasps when the tree is hit (elf/gasp.js): arm angles [shoulder, elbow] in degrees, or hands reaching for a body point;
// the face it pulls (bulge > 0.5: eyes popping, drawn as rings); where it looks; how high it jumps (elf units).
export const GASPS = {
  // jumps with both arms flung up, eyes popping, mouth wide open
  eager: {
    strength: 1, frontArm: [120, -30], backArm: [-125, 30], headTilt: -6, hatSway: -0.35, hipLift: 0, jump: 3,
    face: { lids: 0, brow: -0.6, browLift: 1, smile: 0, open: 0.85, bulge: 1 },
  },
  // jolted awake: eyes snap wide open, a hand to its heart, the hat flips
  sleepy: {
    strength: 1, frontArm: [20, 10], backArm: [-15, 10], reach: { front: { at: "chest", x: 1.5, y: 1 } }, headTilt: 6, hatSway: 0.6, hipLift: 0.6, jump: 1,
    face: { lids: 0, brow: -0.7, browLift: 1, smile: -0.2, open: 0.35, bulge: 1.5 },
  },
  // both hands to its mouth, looking up at the tree
  perfectionist: {
    strength: 1, frontArm: [40, 130], backArm: [30, 135], reach: { front: { at: "mouth", x: 1, y: 0.4 }, back: { at: "mouth", x: 1.8, y: 1.2 } },
    headTilt: 18, gaze: { x: 0.3, y: -1 }, hatSway: 0.25, hipLift: 0, jump: 0,
    face: { lids: 0, brow: -0.9, browLift: 1, smile: -0.4, open: 0.3, bulge: 0.4 },
  },
  // drops on its bottom, hands over its head, eyes squeezed shut
  clumsy: {
    strength: 1, frontArm: [-60, 10], backArm: [-80, 10], reach: { front: { at: "headTop", x: 1.5, y: 0.6 }, back: { at: "headTop", x: -2, y: 1 } },
    headTilt: -14, hatSway: 0.5, hipLift: -ELF.legLength + 1.5, jump: 0, sitDown: true,
    face: { lids: 0.95, brow: -1, browLift: 0.6, smile: -0.6, open: 0, bulge: 0 },
  },
};
export const DEFAULT_GASP = GASPS.eager;
