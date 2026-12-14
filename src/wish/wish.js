import { nextBasketPearl, pearls } from "../pearls/pearls.js";
import { sendPearlToTree } from "../pearls/pearlFlight.js";
import { crew } from "../crew/crew.js";
import { coreElves, departed, nameOf } from "../warmth/warmth.js";
import { showChoiceCard } from "../game/cards.js";
import { pauseNight, resumeNight } from "../game/pauseNight.js";
import { showTip } from "../game/tip.js";
import { WARMTH } from "../config/warmth.js";
import { raiseBubble } from "./bubble.js";

const shortName = nameOf;

// What a wish can do right now: a stolen pearl back, a sick elf well, an elf who left home again (only the ones that mean something tonight), or a bubble round the tree; never fewer than two.
function wishesNow(fromX, fromY, seconds) {
  const wishes = [];
  const lost = pearls.find((pearl) => pearl.state === "lost");
  if (lost) wishes.push({ label: "A stolen pearl comes back", pick: () => { sendPearlToTree(lost, fromX, fromY, seconds); showTip("Wish granted: a stolen pearl comes back!"); } });
  const ill = coreElves().find((elf) => elf.ill);
  if (ill) wishes.push({ label: `${nameOf(ill)} gets better`, pick: () => { Object.assign(ill, { ill: false, chill: 0, coldPace: 1 }); showTip(`Wish granted: ${shortName(ill)} is up and well!`); } });
  const gone = departed[0];
  if (gone) wishes.push({ label: `${nameOf(gone)} comes home`, pick: () => bringHome(gone) });
  wishes.push({ label: "A bubble round the tree", pick: () => { raiseBubble(seconds); showTip("Wish granted: a bubble round the tree. Nothing gets in for a while!"); } });
  if (wishes.length === 1) wishes.unshift({ label: "A pearl flies up", pick: () => pearlUp(fromX, fromY, seconds) });
  return wishes;
}

function pearlUp(fromX, fromY, seconds) {
  const waiting = pearls.find((pearl) => pearl.state === "fallen") ?? nextBasketPearl();
  if (waiting) { waiting.offer = null; sendPearlToTree(waiting, fromX, fromY, seconds); }
  showTip("Wish granted: a pearl flies up to the tree!");
}

function bringHome(elf) {
  departed.splice(departed.indexOf(elf), 1);
  Object.assign(elf, { leaving: false, ill: false, chill: 0, coldPace: 1, home: elf.homeSpot ?? innerWidth / 2, task: "rest", frozenUntil: 0 });
  elf.x = elf.homeSpot < innerWidth / 2 ? -WARMTH.leaveMargin : innerWidth + WARMTH.leaveMargin;
  crew.push(elf);
  showTip(`Wish granted: ${shortName(elf)} walks back through the snow!`);
}

// A wish on the star: the night holds still and the visitor chooses.
export function makeAWish(fromX, fromY, seconds) {
  const wishes = wishesNow(fromX, fromY, seconds);
  if (!pauseNight()) { wishes[0].pick(); return; }
  showChoiceCard({
    kicker: "A wishing star",
    title: "Make a wish",
    line: "Only one.",
    choices: wishes.map((wish) => ({ label: wish.label, pick: () => { resumeNight(); wish.pick(); } })),
    postcard: { top: "WISH", bottom: "ONLY ONE" },
  });
}
