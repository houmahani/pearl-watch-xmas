import { GRID } from "../config/grid.js";
import { inPixels, updateView } from "./view.js";
import { cellToScreen, screenXToCell } from "./screenMapping.js";
import { fitCamera } from "../render/renderer.js";
import { fitMinimumDot } from "../scene/sandDots.js";
import { resizeOverlay } from "../draw/overlay.js";
import { refitWalkerCard } from "../scene/walkerCard.js";
import { crew, placeCrewAtHome } from "../crew/crew.js";
import { HELPER_OFFSCREEN_START } from "../crew/help.js";

const isOffscreen = (screenX) => screenX < 0 || screenX > innerWidth;

// a helper's home off the screen stays just off the same side
function computeHelperHome(homeCellX) {
  const distance = inPixels(HELPER_OFFSCREEN_START);
  return homeCellX < GRID.width / 2 ? -distance : innerWidth + distance;
}

// refits the whole scene to the window; each elf keeps its spot on the sand
export function fitWindow() {
  const before = crew.map((elf) => ({ x: screenXToCell(elf.x), home: screenXToCell(elf.home), homeOffscreen: elf.helper && isOffscreen(elf.home) }));
  updateView();
  fitCamera();
  fitMinimumDot();
  resizeOverlay();
  refitWalkerCard();
  crew.forEach((elf, elfIndex) => {
    const { x, home, homeOffscreen } = before[elfIndex];
    elf.x = cellToScreen(x, 0).x;
    elf.home = homeOffscreen ? computeHelperHome(home) : cellToScreen(home, 0).x;
    elf.y = 0;   // eases back onto the sand next frame
  });
  placeCrewAtHome();
}
