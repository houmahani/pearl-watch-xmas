import { PLAY } from "../config/play.js";
import { crew } from "../crew/crew.js";
import { groundScreenY, cellToScreen } from "../world/screenMapping.js";
import { treeGeometry } from "../tree/treeGeometry.js";
import { elfScale } from "../crew/updateElf.js";
import { ELF } from "../config/elf.js";
import { lerp } from "../helpers/math.js";
import { belief } from "../visitor/visitorBelief.js";
import { marvel } from "../wonder/marvel.js";
import { treeCentreScreenX } from "../wonder/treeCentre.js";
import { nextBasketPearl, pearls } from "../pearls/pearls.js";
import { canPlay } from "./canPlay.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

const INVITE = PLAY.invite;
const invitation = { nextAt: null };
const SHRUG_SECONDS = 1.8;

// Now and then an elf at rest turns to the visitor and tosses a pearl up to it: it hangs in the air, glowing, waiting to be caught.
export function stepInvitations(seconds) {
  const testing = ADDRESS_OPTIONS.invite;
  invitation.nextAt ??= seconds + (testing ? 2 : INVITE.firstAfter);
  if (seconds < invitation.nextAt) return;
  invitation.nextAt = seconds + (testing ? INVITE.testEvery : lerp(INVITE.everyMin, INVITE.everyMax, Math.random()));
  if (belief.label.includes("breaker") || pearls.some((pearl) => pearl.state === "offered")) return;   // no games with a breaker
  const pearl = nextBasketPearl();
  const elves = crew.filter((elf) => canPlay(elf, seconds));
  const elf = elves[Math.floor(Math.random() * elves.length)];
  if (!pearl || !elf) return;
  const scale = elfScale(elf);
  const hands = { x: elf.x, y: elf.y - (ELF.legLength + ELF.bodyHeight + ELF.armLength) * scale };
  const ground = groundScreenY(), tipY = cellToScreen(treeGeometry().topTip.x, treeGeometry().topTip.y).y;
  const hover = { x: lerp(elf.x, treeCentreScreenX(), 0.25), y: ground - (ground - tipY) * INVITE.height };
  Object.assign(pearl, { state: "offered", carrier: "hand", offer: { by: elf, from: hands, hover, start: seconds + INVITE.release } });
  marvel(elf, seconds, { pose: "tossUp", duration: INVITE.release + INVITE.hoverSeconds + INVITE.riseSeconds, facingUs: true, scene: { release: INVITE.release } });
}

// the tossed pearl rises from the elf's hands, bobs in the air; nobody caught it: it falls into the snow and the elf shrugs
export function stepOfferedPearl(pearl, seconds) {
  const { from, hover, start, by } = pearl.offer;
  const rising = Math.max(0, Math.min(1, (seconds - start) / INVITE.riseSeconds));
  const eased = 1 - (1 - rising) ** 3;
  pearl.x = lerp(from.x, hover.x, eased);
  pearl.y = lerp(from.y, hover.y, eased) + (rising >= 1 ? Math.sin(seconds * 2.4) * 4 : 0);
  if (seconds - start < INVITE.riseSeconds + INVITE.hoverSeconds) return;
  Object.assign(pearl, { state: "falling", carrier: null, speedX: 0, speedY: 0, offer: null });
  marvel(by, seconds, { pose: "shrug", duration: SHRUG_SECONDS, facingUs: true });
}
