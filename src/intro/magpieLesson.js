import { INTRO } from "../config/intro.js";
import { createElfCanvas } from "../draw/elfCanvas.js";
import { burstFeathers } from "../threats/magpie/drawMagpie.js";
import { playSound } from "../sound/sounds.js";
import { drawMagpieLesson } from "./drawMagpieLesson.js";

const LESSON = INTRO.lesson;
const now = () => performance.now() / 1000;

// The opening card's lesson: a magpie eyeing a pearl, a ring and "tap it to shoo!"; a tap sends it off in feathers; left alone it dives and steals the pearl.
// Either way it comes back to be tapped again.
export function buildMagpieLesson() {
  const canvas = createElfCanvas(LESSON.width, LESSON.height, "magpie-lesson");
  const lesson = { stage: "hover", since: now(), shoos: 0, stolen: false, branchEmpty: false, feathers: [], at: { ...LESSON.magpie }, said: null, saidUntil: 0 };
  canvas.addEventListener("pointerdown", (event) => {
    const bounds = canvas.getBoundingClientRect();
    const scale = bounds.width / LESSON.width;   // the card may be zoomed on a phone
    const x = (event.clientX - bounds.left) / scale, y = (event.clientY - bounds.top) / scale;
    if ((lesson.stage !== "hover" && lesson.stage !== "dive") || Math.hypot(x - lesson.at.x, y - lesson.at.y) > LESSON.tapReach) return;
    shoo(lesson);
  });
  const animate = () => {
    if (!canvas.isConnected || canvas.closest("[hidden]")) return;
    stepLesson(lesson);
    drawMagpieLesson(canvas, lesson, now());
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
  return canvas;
}

function shoo(lesson) {
  burstFeathers(lesson.at.x, lesson.at.y, now(), lesson.feathers);
  playSound("flutter");
  Object.assign(lesson, { stage: "flee", since: now(), from: { ...lesson.at }, shoos: lesson.shoos + 1, said: "shooed", saidUntil: now() + LESSON.shooWordSeconds });
}

const easeOut = (share) => 1 - (1 - share) ** 2;
const between = (from, to, share) => ({ x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share });

// one stage a frame: each reads the time spent in its own stage
function stepLesson(lesson) {
  const elapsed = now() - lesson.since, home = LESSON.magpie;
  if (lesson.stage === "hover") {
    lesson.at = { x: home.x, y: home.y + Math.sin(now() * home.bobSpeed) * home.bob };
    if (elapsed > LESSON.eyeSeconds) Object.assign(lesson, { stage: "dive", since: now(), from: { ...lesson.at } });
  } else if (lesson.stage === "dive") {
    lesson.at = between(lesson.from, LESSON.pearl, Math.min(1, elapsed / LESSON.diveSeconds) ** 2);
    if (elapsed > LESSON.diveSeconds) { playSound("stolen"); Object.assign(lesson, { stage: "steal", since: now(), from: { ...lesson.at }, stolen: true, branchEmpty: true, said: "stolen", saidUntil: now() + LESSON.stolenWordSeconds }); }
  } else if (lesson.stage === "steal") {
    lesson.at = between(lesson.from, LESSON.away, easeOut(Math.min(1, elapsed / LESSON.stealSeconds)));
    if (elapsed > LESSON.stealSeconds + LESSON.stolenAwaySeconds) Object.assign(lesson, { stage: "return", since: now(), stolen: false });   // the branch stays bare until it is back
  } else if (lesson.stage === "flee") {
    lesson.at = between(lesson.from, LESSON.away, easeOut(Math.min(1, elapsed / LESSON.fleeSeconds)));
    if (elapsed > LESSON.fleeSeconds + LESSON.awaySeconds) Object.assign(lesson, { stage: "return", since: now() });
  } else if (lesson.stage === "return") {
    lesson.at = between(LESSON.away, home, easeOut(Math.min(1, elapsed / LESSON.returnSeconds)));
    if (elapsed > LESSON.returnSeconds) Object.assign(lesson, { stage: "hover", since: now(), branchEmpty: false });   // a new pearl on the branch
  }
}
