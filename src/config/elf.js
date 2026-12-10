

export const PUPPET_PALETTE = { paper: "#F6E8DC", ink: "#2F2823", shadow: "rgba(47,40,35,0.10)" };
export const ELF = {
  scale: 2.0, lineWidth: 1.1, boilAmount: 0.45, boilRate: 10,
  headRadius: 9, hatHeight: 24, hatLean: 0.5, bodyHeight: 15, bodyWidth: 13, legLength: 13, armLength: 12, facing: 1,
};

// a walk round the tree (crew/treeLap.js): an elf at rest sometimes takes one; ?orbit: one runs round without stopping
// lapSeconds: once round; leadSeconds: out from its spot and back; width/depthShare: the loop's size against the tree's base (half width, half depth); frontMargin: how far in front of the base an elf at home stands (world units)
export const LAP = { lapSeconds: 14, leadSeconds: 1.2, widthShare: 1.2, depthShare: 1.1, frontMargin: 0.03 };
