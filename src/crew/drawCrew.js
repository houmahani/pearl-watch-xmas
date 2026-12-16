import { drawVisitorHold } from "./visitorHold.js";
import { drawRebuild } from "../rebuild/drawRebuild.js";
import { drawChoices } from "./drawChoice.js";
import { drawDefence } from "./drawDefence.js";
import { context } from "../draw/overlay.js";
import { setBoilFrame } from "../draw/ink.js";
import { crew, updateCalmTime } from "./crew.js";
import { gaspAmount } from "./gasp.js";
import { drawTwinkle, finale } from "./finale.js";
import { REST_TASKS } from "./updateElf.js";
import { drawOneElf } from "./drawOneElf.js";
import { updateIdles } from "./idles.js";
import { drawTossedGrain } from "./play.js";
import { drawTossedSand } from "./drawTossedSand.js";
import { drawLadders, foldIdleLadders } from "./ladders.js";
import { drawOrbitRunner } from "./orbitRunner.js";
import { hideWalkerCard } from "../scene/walkerCard.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";
import { drawFootprints } from "../snow/footprints.js";
import { drawBasket, drawCarriedPearl, drawTreePearls } from "../pearls/drawPearls.js";
import { drawShards } from "../pearlCatch/drawShards.js";
import { ladderSway } from "../weather/stormLadders.js";
import { groundScreenY } from "../world/screenMapping.js";
import { drawStar, drawStarInHand } from "../star/drawStar.js";
import { drawSnowball } from "../play/drawSnowball.js";
import { drawMagpies } from "../threats/magpie/drawMagpie.js";
import { drawFallingLadders } from "./toppleLadder.js";
import { drawBonding } from "../bonding/bonding.js";
import { drawEndFireworks } from "../wonders/endFireworks.js";
import { drawBubble } from "../wish/bubble.js";
import { drawSpeech } from "../speech/speech.js";
import { drawGeese } from "../wonders/geese.js";
import { drawProjectiles } from "../threats/projectiles/drawProjectiles.js";

export function drawCrew(seconds, deltaSeconds) {
  context.clearRect(0, 0, innerWidth, innerHeight);
  setBoilFrame(seconds);
  drawGeese(seconds);   // high in the sky, behind the crew
  drawFootprints(seconds);   // under everything the crew draws
  drawTreePearls(seconds);
  drawShards(seconds);
  drawStar(seconds);
  drawBasket(seconds);
  const everyoneHome = crew.every((elf) => elf.helper || (REST_TASKS.has(elf.task) && !(elf.task === "rest" && elf.hole)));
  const finaleRunning = finale.elf !== null || seconds < finale.cheerUntil;
  updateCalmTime(everyoneHome && !finaleRunning, deltaSeconds);
  updateIdles(seconds);
  hideWalkerCard();
  if (ADDRESS_OPTIONS.orbit) drawOrbitRunner(seconds);
  foldIdleLadders(seconds, crew);
  drawLadders((elf) => ladderSway(elf, seconds));
  for (const elf of [...crew].sort((one, other) => Number(Boolean(one.onTower)) - Number(Boolean(other.onTower)))) {   // one on a friend's shoulders is drawn in front of it
    elf.surprise = gaspAmount(elf, seconds);
    const sway = ladderSway(elf, seconds), ground = groundScreenY();
    context.save();
    if (sway) { context.translate(elf.x, ground); context.rotate(sway); context.translate(-elf.x, -ground); }   // up a ladder in the storm: it leans with it
    drawOneElf(elf, seconds);
    drawCarriedPearl(elf, seconds);
    context.restore();
  }
  drawTossedGrain(seconds);
  drawTossedSand(seconds);
  drawDefence(seconds);
  drawChoices();
  drawVisitorHold(seconds);
  drawRebuild(seconds);
  drawTwinkle(seconds);
  drawStarInHand(seconds);
  drawFallingLadders(seconds);
  drawBonding(seconds);
  drawBubble(seconds);
  drawSpeech();
  drawProjectiles(seconds);
  drawEndFireworks(seconds);
  drawMagpies(seconds);
  drawSnowball(seconds);   // on the glass, over everything
}
