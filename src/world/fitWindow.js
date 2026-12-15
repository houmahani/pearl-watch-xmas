import { updateView } from "./view.js";
import { cellToScreen, screenXToCell } from "./screenMapping.js";
import { fitCamera } from "../render/renderer.js";
import { fitMinimumDot } from "../scene/sandDots.js";
import { resizeOverlay } from "../draw/overlay.js";
import { refitWalkerCard } from "../scene/walkerCard.js";
import { crew, placeCrewAtHome } from "../crew/crew.js";

// refits the whole scene to the window; each elf keeps its spot on the sand
export function fitWindow() {
  const before = crew.map((elf) => ({ x: screenXToCell(elf.x), home: screenXToCell(elf.home) }));
  updateView();
  fitCamera();
  fitMinimumDot();
  resizeOverlay();
  refitWalkerCard();
  crew.forEach((elf, elfIndex) => {
    const { x, home } = before[elfIndex];
    elf.x = cellToScreen(x, 0).x;
    elf.home = cellToScreen(home, 0).x;
    elf.y = 0;   // eases back onto the sand next frame
  });
  placeCrewAtHome();
}
