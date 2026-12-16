// Where the tree sits on the grid, measured from its reference image ("Sapin de Noël en pointillisme éthéré").
// imageBox, heightShare and widthStretch must stay in step with tools/gridFit.py. core / topTip / perch are fractions of the tree's box.
// homeSpots: where the crew lives, as shares of the tree's half width (inner pair, outer pair); homeStroll: how far (same share) a resting elf wanders from it, every so often (s); homeMargin: px kept from the screen's edge
export const TREE = {
  imageBox: { left: 430, right: 1250, top: 60, bottom: 760 }, heightShare: 0.97, widthStretch: 1,   // bottom: the dense base, so the tree stands on the ground
  core: { x: 0.49, y: 0.6 }, topTip: { x: 0.5, y: 0 }, perch: { x: 0.69, y: 0.47 },
  homeSpots: [0.5, 0.78],   // close together, a little family: each pair side by side
  homeStroll: { share: 0.22, every: [8, 16] },
  homeMargin: 50,
  fill: 0.4,   // rough share of the tree's cells that hold a grain (for estimates)
};
