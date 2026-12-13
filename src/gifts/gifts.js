import { GIFTS } from "../config/gifts.js";
import { GRID } from "../config/grid.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { cellToScreen } from "../world/screenMapping.js";

// Every gift: where it stands, its size and colours, and how far it is wrapped (0 = not started, 1 = done); wrapper: the elf wrapping it.
export const gifts = GIFTS.spots.map((share, giftIndex) => ({
  share, size: GIFTS.sizes[giftIndex % GIFTS.sizes.length], paper: GIFTS.paper[giftIndex % GIFTS.paper.length],
  ribbon: GIFTS.ribbon[giftIndex % GIFTS.ribbon.length], wrapped: 0, wrapper: null,
}));
export const giftScreenX = (gift) => cellToScreen(treeGeometry().centreX + gift.share * treeGeometry().width / 2, GRID.height).x;
