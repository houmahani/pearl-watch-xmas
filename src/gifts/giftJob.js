import { GIFTS } from "../config/gifts.js";
import { crew } from "../crew/crew.js";
import { elfScale, walkTowards } from "../crew/updateElf.js";
import { giftScreenX, gifts } from "./gifts.js";

export const GIFT_TASKS = new Set(["giftWalk", "giftWrap"]);
const BESIDE_GIFT = 9;   // elf units between the elf and the gift it wraps

// With nothing to repair and no pearl for it, a free elf wraps the next gift where it will stand.
export function startGiftJob(elf, seconds) {
  if (elf.helper || seconds < elf.frozenUntil) return false;
  if (crew.filter((other) => GIFT_TASKS.has(other.task)).length >= GIFTS.workers) return false;
  const gift = gifts.find((candidate) => candidate.wrapped < 1 && !candidate.wrapper);
  if (!gift) return false;
  gift.wrapper = elf;
  elf.gift = gift;
  elf.task = "giftWalk";
  return true;
}

export function updateGiftElf(elf, deltaSeconds) {
  const gift = elf.gift, giftX = giftScreenX(gift);
  const side = Math.sign(elf.x - giftX) || 1;
  if (elf.task === "giftWalk") {
    if (!walkTowards(elf, giftX + side * BESIDE_GIFT * elfScale(elf), deltaSeconds)) return;
    elf.facing = -side;
    elf.task = "giftWrap";
  } else if (elf.task === "giftWrap") {
    elf.facing = Math.sign(giftX - elf.x) || 1;
    gift.wrapped = Math.min(1, gift.wrapped + deltaSeconds / GIFTS.wrapSeconds);
    if (gift.wrapped < 1) return;
    gift.wrapper = null;
    elf.gift = null;
    elf.task = "rest";
  }
}
