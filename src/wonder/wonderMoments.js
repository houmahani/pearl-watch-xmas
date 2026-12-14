import { WONDER_MOMENTS } from "../config/wonder.js";
import { crew } from "../crew/crew.js";
import { evening } from "../evening/eveningClock.js";
import { treeCentreScreenX } from "./treeCentre.js";
import { marvel } from "./marvel.js";
import { behold } from "../wonders/behold.js";

const SKY_LOOK = 0.25;   // share of the screen's width past the elf where one points at the sky
let lastProgress = null;

// As the evening passes each moment, the elves at rest stop and marvel, one after another.
export function stepWonderMoments(seconds) {
  const progress = evening.progress;
  if (lastProgress !== null) {
    for (const moment of WONDER_MOMENTS) if (lastProgress < moment.at && progress >= moment.at) startMoment(moment, seconds);
  }
  lastProgress = progress;
}

// the first time the tree lights up: everyone on the ground stops, in awe, then each celebrates its own way
const FIRST_LIGHTS = { aweSeconds: 5, reactSeconds: 3.5, stagger: 0.8, reactions: { eager: "cheer", sleepy: "blowKiss", perfectionist: "slowClap", clumsy: "dance" }, words: "lightingUp", answer: "lightingUpAnswer" };
let litOnce = false;

function startMoment(moment, seconds) {
  if (moment.firstTime && !litOnce) { litOnce = true; behold(seconds, { ...FIRST_LIGHTS, lookX: treeCentreScreenX() }); return; }
  const resting = crew.filter((elf) => !elf.helper && elf.task === "rest" && elf.climb <= 0);
  const chosen = moment.who === "one" ? [resting[Math.floor(Math.random() * resting.length)]].filter(Boolean) : resting;
  chosen.forEach((elf, order) => {
    const lookX = moment.look === "tree" ? treeCentreScreenX() : elf.x + Math.sign(innerWidth / 2 - elf.x || 1) * innerWidth * SKY_LOOK;
    marvel(elf, seconds, { pose: moment.pose, duration: moment.seconds, delay: chosen.length > 1 ? (order / (chosen.length - 1)) * moment.stagger : 0, lookX });
  });
}
