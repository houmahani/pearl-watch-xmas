

export const PUPPET_PALETTE = { paper: "#F6E8DC", ink: "#2F2823", shadow: "rgba(47,40,35,0.10)" };
export const ELF = {
  scale: 2.0, lineWidth: 1.1, boilAmount: 0.45, boilRate: 10,
  headRadius: 9, hatHeight: 24, hatLean: 0.5, bodyHeight: 15, bodyWidth: 13, legLength: 13, armLength: 12, facing: 1,
};

// ?orbit: one elf runs round the tree, to check its depth (crew/orbitRunner.js)
// lapSeconds: one lap; width/depthShare: the loop's size against the tree's base (half width, half depth); hidden: how much the tree hides it at the back
export const ORBIT = { lapSeconds: 14, widthShare: 1.2, depthShare: 1.1, hidden: 0.92 };
