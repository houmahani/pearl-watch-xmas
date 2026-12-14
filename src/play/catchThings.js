import { PLAY } from "../config/play.js";
import { pointer } from "../input/drag.js";
import { crew } from "../crew/crew.js";
import { pearls, basketScreenX, nextBasketPearl } from "../pearls/pearls.js";
import { sendPearlToTree } from "../pearls/pearlFlight.js";
import { groundScreenY } from "../world/screenMapping.js";
import { noteHelpEvidence } from "../visitor/visitorBelief.js";
import { thankElf } from "../visitor/thank.js";
import { answerHelp } from "../wonder/answerHelp.js";
import { offeredStarAt, takeOfferedStar } from "../star/offerStar.js";
import { magpieAt, shooMagpie } from "../threats/magpie/magpies.js";
import { burstFeathers } from "../threats/magpie/drawMagpie.js";
import { cheerTheSave } from "../game/cheerTheSave.js";
import { countTonight } from "../game/nightTally.js";
import { loadScreen, shakeOff, snowLoadAt } from "../threats/snowLoad/snowLoads.js";
import { puffSnow } from "../threats/snowLoad/drawSnowLoads.js";

const BASKET_REACH = 2;   // × catchRadius round the basket

// What the visitor's hand can take here: a magpie to shoo, heavy snow to shake off, a pearl tossed up to it, one lying in the snow, the next one in the basket, or the star held out to it.
export function catchableAt(x, y) {
  const magpie = magpieAt(x, y);
  if (magpie) return { kind: "magpie", magpie };
  const snow = snowLoadAt(x, y);
  if (snow) return { kind: "snow", snow };
  if (offeredStarAt(x, y)) return { kind: "star" };
  const near = (pearl) => Math.hypot(pearl.x - x, pearl.y - y) < PLAY.catchRadius;
  const loose = pearls.find((pearl) => (pearl.state === "offered" || pearl.state === "fallen") && near(pearl));
  if (loose) return { kind: "pearl", pearl: loose };
  const fromBasket = nextBasketPearl();
  if (fromBasket && Math.hypot(basketScreenX() - x, groundScreenY() - y) < PLAY.catchRadius * BASKET_REACH) return { kind: "pearl", pearl: fromBasket, fromBasket: true };
  return null;
}

// A press on something to catch: it flies up to the tree (pearl) or to the tip (star). It counts as helping; an elf thanks the visitor.
export function answerCatch(seconds) {
  document.body.style.cursor = pointer.screen && !pointer.down && catchableAt(pointer.screen.x, pointer.screen.y) ? "pointer" : "";
  const press = pointer.press;
  if (press?.intent !== "catch" || press.caught) return;
  press.caught = true;
  const found = catchableAt(press.x, press.y);
  if (!found) return;
  if (found.kind === "magpie") { shooMagpie(found.magpie, seconds); burstFeathers(found.magpie.x, found.magpie.y, seconds); cheerTheSave(found.magpie.x, seconds); countTonight("magpieChased"); return; }
  if (found.kind === "snow") { const screen = loadScreen(found.snow); shakeOff(found.snow); puffSnow(screen.x, screen.y, seconds); cheerTheSave(screen.x, seconds); return; }
  let thanker = null;
  if (found.kind === "star") thanker = takeOfferedStar(seconds);
  else {
    thanker = found.pearl.offer?.by ?? null;
    const from = found.fromBasket ? { x: basketScreenX(), y: groundScreenY() } : { x: found.pearl.x, y: found.pearl.y };
    found.pearl.offer = null;
    sendPearlToTree(found.pearl, from.x, from.y, seconds);
  }
  noteHelpEvidence(seconds);
  thanker ??= crew.filter((elf) => elf.task === "rest" && !elf.helper).sort((one, other) => Math.abs(one.x - press.x) - Math.abs(other.x - press.x))[0];
  if (!thanker) return;
  thankElf(thanker, seconds);
  answerHelp(thanker, seconds);
}
