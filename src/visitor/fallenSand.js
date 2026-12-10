import { GRID } from "../config/grid.js";
import { VISITOR } from "../config/visitor.js";
import { inPixels } from "../world/view.js";
import { cellToScreen, screenXToCell } from "../world/screenMapping.js";
import { findPileNear } from "../crew/claims.js";
import { surfaceScreenY } from "../crew/senseSand.js";

// The column of fallen sand under a point of the screen, or null if the point isn't on the sand on the ground.
export function sandUnder(screenX, screenY) {
  const column = screenXToCell(screenX);
  const pile = findPileNear(column);
  if (pile === null || Math.abs(pile - column) > VISITOR.helpReach) return null;
  const pileScreenX = cellToScreen(pile, GRID.height).x;
  return screenY >= surfaceScreenY(pileScreenX) - inPixels(VISITOR.helpAbovePile) ? pile : null;
}
