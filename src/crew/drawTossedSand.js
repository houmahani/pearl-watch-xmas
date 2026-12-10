import { context } from "../draw/overlay.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { TEAMWORK } from "../config/teamwork.js";
import { inPixels } from "../world/view.js";
import { groundScreenY } from "../world/screenMapping.js";
import { pseudoRandom } from "../helpers/math.js";
import { crew } from "./crew.js";
import { elfScale } from "./updateElf.js";
import { handHeight } from "./play.js";

const FLYING_GRAINS = 14;
const GRAIN_RADIUS = 1.4;    // px
const SPREAD = 10;           // px: how loose the little cloud of grains is
const ARC_HEIGHT = 30;       // px above the straight line

// The grains a carrier tosses up, flying in a small cloud to the elf on the ladder.
export function drawTossedSand(seconds) {
  context.fillStyle = PUPPET_PALETTE.ink;
  for (const elf of crew) {
    if (elf.task !== "tossUp" || !elf.request) continue;
    const climber = elf.request.from;
    const progress = (seconds - elf.tossStart - TEAMWORK.tossRelease) / (TEAMWORK.tossTime - TEAMWORK.tossRelease);
    if (progress < 0 || progress > 1) continue;
    const start = { x: elf.x, y: elf.y - handHeight(elf) * 1.3 };
    const end = { x: climber.x, y: groundScreenY() - (climber.climb + ELF.legLength + ELF.bodyHeight) * elfScale(climber) };
    for (let grainIndex = 0; grainIndex < FLYING_GRAINS; grainIndex++) {
      const lag = pseudoRandom(grainIndex + 3) * 0.25;
      const grainProgress = Math.min(1, Math.max(0, (progress - lag) / (1 - lag)));
      const spread = inPixels(SPREAD) * (1 - grainProgress);
      const x = start.x + (end.x - start.x) * grainProgress + (pseudoRandom(grainIndex + 40) - 0.5) * spread;
      const y = start.y + (end.y - start.y) * grainProgress - Math.sin(grainProgress * Math.PI) * inPixels(ARC_HEIGHT) + (pseudoRandom(grainIndex + 80) - 0.5) * spread;
      context.beginPath();
      context.arc(x, y, inPixels(GRAIN_RADIUS), 0, Math.PI * 2);
      context.fill();
    }
  }
}
