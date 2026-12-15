export const PUPPET_PALETTE = { paper: "#F6E8DC", ink: "#2F2823", shadow: "rgba(47,40,35,0.10)", blush: "rgba(214,140,128,0.32)" };
// a slender fine-line elf, in elf units (ELF.scale turns them into pixels)
// hatHeight: how tall the hat stands above the head; hatLean: how far its tip leans back; earLength: the pointed ear; pompomRadius, handRadius, eyeRadius: the small round bits
export const ELF = {
  scale: 2.3, lineWidth: 0.75, boilAmount: 0.35, boilRate: 10,
  headRadius: 7, hatHeight: 13, hatLean: 0.35, earLength: 2.5, bodyHeight: 16, bodyWidth: 11, legLength: 13, armLength: 12,
  pompomRadius: 1.7, handRadius: 0.9, eyeRadius: 0.55, facing: 1,
};

// a walk round the tree (crew/treeLap.js): an elf at rest sometimes takes one; ?orbit: one runs round without stopping
// lapSeconds: once round; leadSeconds: out from its spot and back; width/depthShare: the loop's size against the tree's base (half width, half depth); frontMargin: how far in front of the base an elf at home stands (world units)
// growWithDepth: how much of the perspective's growth and shrink it takes (1 = all: a giant in front of the tree; 0 = none: the same size all round)
export const LAP = { lapSeconds: 14, leadSeconds: 1.2, widthShare: 1.2, depthShare: 1.1, frontMargin: 0.03, growWithDepth: 0.2 };

// seconds for the poses that tell a little story (elf/poses/)
export const POSE_TIMES = { tripSeconds: 3.2, yawnSeconds: 4.5, peekabooSeconds: 2.6, pickUpSeconds: 3.4, sneezeSeconds: 3.2, blowKissSeconds: 2.8,
  gaspRise: 0.18, gaspHold: 0.45, gaspSettle: 0.75 };   // a gasp: quick in, held, softly out
