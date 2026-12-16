// The tree as a patchwork of its makers (src/patchwork/, scene/makerReveal.js): each grain an elf put back shows in that elf's colour.
// day: deeper inks of each elf's colour (its pale colour vanishes on paper), in maker order (Pip, Moss, Frost, Bramble); night: each elf's own colour, shining
// restSeconds: how long the hand rests still over the tree before it shows; stillPixels: how little it may move meanwhile; fadeSeconds: in and out; treeOwnFade: how much the tree's own grains step back
export const PATCHWORK = {
  day: ["#C28A1A", "#4E9A3E", "#2A98B6", "#A44AC6"],
  night: ["#FFD88E", "#A8E6A0", "#8FE0F2", "#D3A4F6"],
  visitor: { day: "#6F7FA8", night: "#F4F6FF" },   // the visitor's own part: slate ink by day, moon white at night
  nightHeat: 1.1,
  restSeconds: 2.2,
  stillPixels: 10,
  fadeSeconds: 0.6,
  treeOwnFade: 0.45,
};
