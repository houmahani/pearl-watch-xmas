import { GRID } from "../config/grid.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { cellToScreen } from "../world/screenMapping.js";

// where the tree's trunk stands on screen
export const treeCentreScreenX = () => cellToScreen(treeGeometry().centreX, GRID.height).x;
