import { askingLadderAt, holdLadderFor } from "../crew/visitorHold.js";
import { firstMagpie } from "../threats/magpie/firstMagpieHint.js";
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
import { burstProjectile, projectileAt } from "../threats/projectiles/projectiles.js";
import { answerBonding, bondingAt } from "../bonding/bonding.js";

const BASKET_REACH = 2;
const BONDING_KINDS = new Set(["throwBack", "dropped", "cocoa", "giveCocoa", "dozer", "playBack"]);   // time with the elves (bonding/)   // × catchRadius round the basket

// a falling pearl moves: the eye lags behind it, so a tap anywhere on the stretch it just fell through counts, with more reach
function nearFallingPearl(pearl, x, y) {
  const backX = pearl.x - pearl.speedX * PLAY.falling.lagSeconds, backY = pearl.y - pearl.speedY * PLAY.falling.lagSeconds;
  const alongX = pearl.x - backX, alongY = pearl.y - backY;
  const lengthSquared = alongX * alongX + alongY * alongY;
  const share = lengthSquared ? Math.max(0, Math.min(1, ((x - backX) * alongX + (y - backY) * alongY) / lengthSquared)) : 1;
  return Math.hypot(backX + alongX * share - x, backY + alongY * share - y) < PLAY.catchRadius * PLAY.falling.reach;
}

// What the visitor's hand can take here: a magpie to shoo, a pearl falling, tossed up to it or lying in the snow, the next one in the basket, or the star held out to it.
export function catchableAt(x, y) {
  const magpie = magpieAt(x, y);
  if (magpie) return { kind: "magpie", magpie };
  const flying = projectileAt(x, y);
  if (flying) return { kind: "projectile", flying };
  const ladderClimber = askingLadderAt(x, y);
  if (ladderClimber) return { kind: "ladder", climber: ladderClimber };
  const bonding = bondingAt(x, y);
  if (bonding) return bonding;
  if (offeredStarAt(x, y)) return { kind: "star" };
  const near = (pearl) => pearl.state === "falling" ? nearFallingPearl(pearl, x, y) : Math.hypot(pearl.x - x, pearl.y - y) < PLAY.catchRadius;
  const loose = pearls.find((pearl) => (pearl.state === "offered" || pearl.state === "fallen" || pearl.state === "falling") && near(pearl));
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
  const found = press.found ?? catchableAt(press.x, press.y);   // what was under the hand when it pressed (a falling pearl has moved since)
  if (!found) return;
  if (found.kind === "magpie") {
    burstFeathers(found.magpie.x, found.magpie.y, seconds);
    firstMagpie.shooed = true;
    if (shooMagpie(found.magpie, seconds)) { cheerTheSave(found.magpie.x, seconds); countTonight("magpieChased"); }
    return;
  }
  if (found.kind === "ladder") { holdLadderFor(found.climber); return; }   // held while the press lasts (crew/visitorHold.js)
  if (found.kind === "projectile") { burstProjectile(found.flying, seconds); cheerTheSave(found.flying.x, seconds); return; }
  if (BONDING_KINDS.has(found.kind)) { answerBonding(found, seconds); return; }
  let thanker = null;
  if (found.kind === "star") thanker = takeOfferedStar(seconds);
  else {
    thanker = found.pearl.offer?.by ?? null;
    const from = found.fromBasket ? { x: basketScreenX(), y: groundScreenY() } : { x: found.pearl.x, y: found.pearl.y };
    if (found.pearl.state === "falling") cheerTheSave(found.pearl.x, seconds);   // caught in mid-air: a save, with its chime
    Object.assign(found.pearl, { offer: null, dropped: false, gravity: null });   // the elves racing for it stop (pearlCatch/updateChaser)
    sendPearlToTree(found.pearl, from.x, from.y, seconds);
  }
  noteHelpEvidence(seconds);
  thanker ??= crew.filter((elf) => elf.task === "rest" && !elf.helper).sort((one, other) => Math.abs(one.x - press.x) - Math.abs(other.x - press.x))[0];
  if (!thanker) return;
  thankElf(thanker, seconds);
  answerHelp(thanker, seconds);
}
