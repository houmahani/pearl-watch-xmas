import { showChoiceCard } from "../game/cards.js";
import { pauseNight, resumeNight } from "../game/pauseNight.js";
import { showTip } from "../game/tip.js";
import { say } from "../speech/speech.js";
import { nameOf } from "../warmth/warmth.js";
import { elfWishes } from "./elfWishes.js";

const PASSED_OVER_DELAY_MS = 1200;   // the one passed over speaks once the card has gone

// A wish on the star: two elves each wish for something, the night holds still, and only one wish comes true. The other remembers (leftOut).
export function makeAWish(fromX, fromY, seconds) {
  const wishes = elfWishes(fromX, fromY, seconds);
  if (!wishes.length) return;
  if (wishes.length === 1 || !pauseNight()) { wishes[0].grant(); return; }
  showChoiceCard({
    kicker: "A wishing star",
    title: "One wish",
    line: `${nameOf(wishes[0].elf)} and ${nameOf(wishes[1].elf)} both wish. Only one comes true.`,
    choices: wishes.map((wish) => ({ label: `${nameOf(wish.elf)}: “${wish.words}”`, pick: () => { resumeNight(); grantOne(wish, wishes); } })),
    postcard: { top: "WISH", bottom: "ONLY ONE" },
  });
}

function grantOne(granted, wishes) {
  granted.grant();
  const passedOver = wishes.find((wish) => wish !== granted).elf;
  passedOver.leftOut += 1;   // it holds it against you, like a cold night
  setTimeout(() => { say(passedOver, "Oh…", undefined, { urgent: true }); showTip(`${nameOf(passedOver)} won't forget.`); }, PASSED_OVER_DELAY_MS);
}
