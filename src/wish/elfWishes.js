import { nextBasketPearl, pearls } from "../pearls/pearls.js";
import { sendPearlToTree } from "../pearls/pearlFlight.js";
import { crew } from "../crew/crew.js";
import { coreElves, departed, nameOf } from "../warmth/warmth.js";
import { WARMTH } from "../config/warmth.js";
import { showTip } from "../game/tip.js";
import { raiseBubble } from "./bubble.js";

// What each of the four would wish for right now, from what is happening to it (the most pressing first): its own need, or a friend's, or the tree's.
// Each wish: who makes it, its words, how pressing it is, and what granting it does.
export function elfWishes(fromX, fromY, seconds) {
  const elves = coreElves().filter((elf) => !elf.leaving);
  const wishes = elves.map((elf) => ownWish(elf, fromX, fromY, seconds));
  const gone = departed[0];
  if (gone && wishes.length) {
    const friend = wishes.sort((one, other) => one.urgency - other.urgency)[0];   // the one who needs least wishes for its friend
    Object.assign(friend, { kind: "home", words: `Bring ${nameOf(gone)} home`, urgency: 5, grant: () => bringHome(gone) });
  }
  const chosen = wishes.sort((one, other) => other.urgency - one.urgency).slice(0, 2);
  if (chosen.length === 2 && chosen[0].kind === chosen[1].kind) Object.assign(chosen[1], pearlUpWish(fromX, fromY, seconds));   // two different wishes, or it's no choice
  return chosen;
}

function ownWish(elf, fromX, fromY, seconds) {
  if (elf.ill) return { elf, kind: "well", words: "Make me well", urgency: 4, grant: () => { Object.assign(elf, { ill: false, chill: 0, coldPace: 1 }); showTip(`${nameOf(elf)} is up and well!`); } };
  if (elf.chill > 0) return { elf, kind: "warm", words: "Keep me warm tonight", urgency: 3, grant: () => { elf.cocoa = true; showTip(`${nameOf(elf)} will sleep warm.`); } };
  const lost = pearls.find((pearl) => pearl.state === "lost");
  if (lost) return { elf, kind: "pearl", words: "Our stolen pearl back", urgency: 2, grant: () => { sendPearlToTree(lost, fromX, fromY, seconds); showTip("A stolen pearl comes back!"); } };
  return { elf, kind: "bubble", words: "Keep the magpies away", urgency: 1, grant: () => { raiseBubble(seconds); showTip("A bubble round the tree!"); } };
}

const pearlUpWish = (fromX, fromY, seconds) => ({ kind: "pearlUp", words: "A pearl up on the tree", grant: () => {
  const waiting = pearls.find((pearl) => pearl.state === "fallen") ?? nextBasketPearl();
  if (waiting) { waiting.offer = null; sendPearlToTree(waiting, fromX, fromY, seconds); }
  showTip("A pearl flies up to the tree!");
} });

function bringHome(elf) {
  departed.splice(departed.indexOf(elf), 1);
  Object.assign(elf, { leaving: false, ill: false, chill: 0, coldPace: 1, home: elf.homeSpot ?? innerWidth / 2, task: "rest", frozenUntil: 0 });
  elf.x = elf.homeSpot < innerWidth / 2 ? -WARMTH.leaveMargin : innerWidth + WARMTH.leaveMargin;
  crew.push(elf);
  showTip(`${nameOf(elf)} walks back through the snow!`);
}
