import { PLAY } from "../config/play.js";
import { STAR } from "../config/pearls.js";
import { ELF } from "../config/elf.js";
import { cellToScreen } from "../world/screenMapping.js";
import { view } from "../world/view.js";
import { finale, topTipCell } from "../crew/finale.js";
import { elfScale, walkTowards } from "../crew/updateElf.js";
import { treeCentreScreenX } from "../wonder/treeCentre.js";
import { star, placeStar } from "./star.js";

const OFFER = PLAY.star;
const BESIDE_TRUNK = 0.07;   // where the elf stands to hold it out: × the screen's width from the trunk, on its own side

// The elves trust the visitor: one walks out and holds the star up to it. Caught, it flies to the tip; not caught in time, the elf takes it up itself.
export function offerStar(elf, seconds) {
  Object.assign(star, { state: "offered", offeredBy: elf, offeredAt: null });
  elf.task = "starOffer";
  elf.offerX = treeCentreScreenX() + (Math.sign(elf.x - treeCentreScreenX()) || 1) * innerWidth * BESIDE_TRUNK;
}

export function updateStarOffer(elf, deltaSeconds, seconds) {
  if (star.offeredAt === null) {
    if (!walkTowards(elf, elf.offerX, deltaSeconds)) return;
    star.offeredAt = seconds;
  }
  if (seconds - star.offeredAt < OFFER.offerSeconds) return;
  // nobody took it: up it goes, the usual way
  Object.assign(star, { state: "carried", offeredBy: null });
  finale.elf = elf;
  finale.star = true;
  elf.task = "finaleWalk";
  elf.carrying = 1;
}

// where the star is held, above the elf's hands
export function offeredStarPosition() {
  const elf = star.offeredBy, scale = elfScale(elf);
  return { x: elf.x, y: elf.y - (ELF.legLength + ELF.bodyHeight + ELF.headRadius * 2 + ELF.hatHeight + STAR.radius * 1.2) * scale };   // above its hat
}
export const offeredStarAt = (x, y) => star.state === "offered" && star.offeredAt !== null && Math.hypot(offeredStarPosition().x - x, offeredStarPosition().y - y) < PLAY.catchRadius * 1.5;

export function takeOfferedStar(seconds) {
  const from = offeredStarPosition(), elf = star.offeredBy;
  Object.assign(star, { state: "flying", flight: { fromX: from.x, fromY: from.y, start: seconds }, offeredBy: null });
  elf.task = "rest";
  return elf;
}

// the caught star flies up to the tip, then shines
export function stepStarFlight(seconds) {
  if (star.state !== "flying") return;
  const share = Math.min(1, (seconds - star.flight.start) / OFFER.flySeconds);
  const eased = share < 0.5 ? 2 * share * share : 1 - (-2 * share + 2) ** 2 / 2;
  const tip = cellToScreen(topTipCell.x, topTipCell.y);
  const unit = ELF.scale * view.scale;
  star.x = star.flight.fromX + (tip.x - star.flight.fromX) * eased;
  star.y = star.flight.fromY + (tip.y - STAR.radius * unit * 0.6 - star.flight.fromY) * eased;
  if (share >= 1) placeStar(seconds);
}
