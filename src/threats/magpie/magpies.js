import { startRebuild } from "../../rebuild/rebuild.js";
import { MAGPIE } from "../../config/magpies.js";
import { cellToScreen } from "../../world/screenMapping.js";
import { knockAt } from "../../sand/knockAt.js";
import { pearls } from "../../pearls/pearls.js";
import { triggerGasp } from "../../crew/gasp.js";
import { choosePearl } from "./choosePearl.js";
import { warnTheCrew } from "./warnTheCrew.js";
import { pressureNow } from "../../game/director.js";
import { loseStreak } from "../../game/streak.js";
import { countTonight } from "../../game/nightTally.js";
import { star } from "../../star/star.js";
import { screenToCell } from "../../input/drag.js";
import { GRID } from "../../config/grid.js";
import { initialTree } from "../../sand/grid.js";
import { bounceOffBubble, isShielded } from "../../wish/bubble.js";
import { say } from "../../speech/speech.js";
import { callOutMagpie } from "./callOut.js";
import { coreElves } from "../../warmth/warmth.js";
import { marvel } from "../../wonder/marvel.js";
import { sendCatcher } from "../../crew/catchFalling.js";
import { EXPERIENCE } from "../../config/experience.js";
import { dropPearl } from "../../pearlCatch/pearlCatch.js";
import { STORM } from "../../config/weather.js";
import { blownOffset } from "../../weather/blownAway.js";
import { keepClearOfStamp } from "./keepClearOfStamp.js";

const LOSS_WORDS = ["Our pearl!", "Not that one!", "Less light tonight…"];
let lastLoss = 0;
import { playSound } from "../../sound/sounds.js";
import { knockLaddersNear } from "../../crew/toppleLadder.js";
import { chooseSide, noteShoo } from "./magpieMind.js";
import { announceKing, feelImpact, kingStageSeconds, kingTarget, moveKing, windUp } from "./kingCharge.js";

const SCREEN_MARGIN = 90;
const STAGES = ["arrive", "eye", "dive", "flee"];
// Every magpie on its way: the pearl it wants (or the tree cell it pecks), its stage, where it is.
export const magpies = [];

const stageSeconds = (magpie, stage) => {
  if (magpie.king && kingStageSeconds(stage)) return kingStageSeconds(stage);   // its own charge (kingCharge.js)
  if (stage === "flee" && magpie.blownAt !== undefined) return STORM.blowAway.magpieSeconds;   // carried off by the storm
  if (stage === "flee" && magpie.shooedAt !== null) return MAGPIE.shooedFleeSeconds;   // chased: gone at once, the first one too
  const quick = stage === "flee" ? 1 : 1 + (MAGPIE.paceAtMidnight - 1) * pressureNow();   // faster as midnight comes
  return MAGPIE[`${stage}Seconds`] * quick * (magpie.teach ? MAGPIE.teachSlower : 1) * (magpie.variant.pace ?? 1);
};

// king: the magpie king, after the star at the tip; it takes several taps. variant: a kind of magpie (MAGPIE.variants: fast, big, hidden)
export function launchMagpie(seconds, teach = false, king = false, fromSide = null, variantName = null) {
  const variant = MAGPIE.variants[variantName] ?? {};
  const side = fromSide ?? chooseSide();   // where the visitor guards least, mostly
  const target = king ? kingTarget() : choosePearl(side);
  // it comes in from a side at any height, or from the top; it hovers on its own spot round the target
  const fromTop = fromSide === null && !variant.quiet && Math.random() < MAGPIE.fromTopChance;
  const start = fromTop ? { x: innerWidth * (0.15 + Math.random() * 0.7), y: -SCREEN_MARGIN } : { x: side < 0 ? -SCREEN_MARGIN : innerWidth + SCREEN_MARGIN, y: innerHeight * (0.05 + Math.random() * 0.6) };
  const angle = -Math.PI / 2 + side * (MAGPIE.lookoutAngle[0] + Math.random() * (MAGPIE.lookoutAngle[1] - MAGPIE.lookoutAngle[0]));
  const distance = MAGPIE.lookoutDistance[0] + Math.random() * (MAGPIE.lookoutDistance[1] - MAGPIE.lookoutDistance[0]);
  const magpie = { target, side, teach, stage: "arrive", stageStart: seconds, ...start, offset: { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance }, carrying: null, shooedAt: null, king, variant, tapsLeft: king ? MAGPIE.king.taps : variant.taps ?? 1 };
  magpie.from = { x: magpie.x, y: magpie.y };
  if (target.pearl) target.pearl.eyedBy = magpie;
  magpies.push(magpie);
  if (!variant.quiet) playSound("magpieCall");
  if (king) announceKing(magpie, seconds);
}

// where its target is on screen (a pearl moves only if knocked, then it goes for the spot)
const targetScreen = (magpie) => cellToScreen(magpie.target.cell.x, magpie.target.cell.y);
// where it hovers, kept inside the screen so its ring and its words show on a narrow phone
const keepOnScreen = (value, size) => Math.min(Math.max(value, MAGPIE.lookoutMargin), size - MAGPIE.lookoutMargin);
const lookout = (magpie) => keepClearOfStamp({ x: keepOnScreen(targetScreen(magpie).x + magpie.offset.x, innerWidth), y: keepOnScreen(targetScreen(magpie).y + magpie.offset.y, innerHeight) });
const ease = (share) => 1 - (1 - share) ** 2;

export function stepMagpies(seconds) {
  for (let index = magpies.length - 1; index >= 0; index--) {
    const magpie = magpies[index];
    const share = Math.min(1, (seconds - magpie.stageStart) / stageSeconds(magpie, magpie.stage));
    if (magpie.king) moveKing(magpie, share, seconds);
    else moveMagpie(magpie, share, seconds);
    if (magpie.carrying) Object.assign(magpie.carrying, { x: magpie.x, y: magpie.y + 10 });
    if (magpie.target.pearl && magpie.target.pearl.state !== "hung" && (magpie.stage === "arrive" || magpie.stage === "eye")) changeTarget(magpie, seconds);   // its pearl fell or was taken
    brushTheTree(magpie, seconds);
    if (magpie.variant.decoy && magpie.stage === "eye" && seconds - (magpie.calledAt ?? -Infinity) > MAGPIE.chatterEvery) { magpie.calledAt = seconds; playSound("magpieCall"); }
    if (share < 1) continue;
    if (magpie.stage === "flee") { finishFlight(magpie, seconds); magpies.splice(index, 1); continue; }
    if (magpie.stage === "eye" && magpie.variant.decoy) { magpie.stage = "dive"; }   // a decoy never dives: it just leaves
    else if (magpie.stage === "dive" && isShielded(seconds)) { bounceOffBubble(magpie.x, magpie.y, seconds); bounceAway(magpie, seconds); continue; }
    else if (magpie.stage === "dive") grab(magpie, seconds);
    nextStage(magpie, seconds);
    if (magpie.stage === "eye" && magpie.king) windUp(magpie, seconds);
    else if (magpie.stage === "eye") { callOutMagpie(magpie, seconds); warnTheCrew(magpie, seconds, stageSeconds(magpie, "eye") + stageSeconds(magpie, "dive")); }
  }
}

// on its way to its lookout, eyeing its pearl, diving, fleeing
function moveMagpie(magpie, share, seconds) {
  if (magpie.stage === "arrive") moveBetween(magpie, magpie.from, lookout(magpie), ease(share));
  if (magpie.stage === "eye") { const spot = lookout(magpie); magpie.x = spot.x + Math.sin(seconds * 3) * 6; magpie.y = spot.y + Math.sin(seconds * 5) * 4; }
  if (magpie.stage === "dive") moveBetween(magpie, lookout(magpie), targetScreen(magpie), share * share);
  if (magpie.stage === "flee" && magpie.blownAt !== undefined) {
    const carried = blownOffset(magpie.blownAt, magpie.blownDirection, seconds);
    Object.assign(magpie, { x: magpie.from.x + carried.x, y: magpie.from.y + carried.y });
  } else if (magpie.stage === "flee") moveBetween(magpie, magpie.from, { x: magpie.side < 0 ? innerWidth + SCREEN_MARGIN : -SCREEN_MARGIN, y: -SCREEN_MARGIN }, magpie.shooedAt === null ? share * share : ease(share));   // chased: off like a shot
}

// the crash scares every other magpie off: they flee, with whatever they carry
// king: midnight sends even the king away (in the rebuild it is the one that crashed)
// A storm: every magpie about is blown away downwind (direction: 1 to the right), tumbling; the wind tears its pearl from its beak and the elves race for it.
export function blowMagpiesAway(seconds, direction) {
  for (const magpie of magpies) {
    if (magpie.king && MAGPIE.king.unstoppable) continue;
    if (magpie.carrying) { dropPearl(magpie.carrying, seconds); magpie.carrying = null; }
    if (magpie.target.pearl) magpie.target.pearl.eyedBy = null;
    Object.assign(magpie, { side: -direction, shooedAt: seconds, tapsLeft: 0, stage: "flee", stageStart: seconds, from: { x: magpie.x, y: magpie.y }, blownAt: seconds, blownDirection: direction });
  }
}

// emptyHandedOnly: only those not carrying a pearl leave (the director's mercy)
export function scatterMagpies(seconds, { king = false, emptyHandedOnly = false } = {}) {
  for (const magpie of magpies) if ((king || !magpie.king) && magpie.stage !== "flee" && !(emptyHandedOnly && magpie.carrying)) {
    if (magpie.target.pearl) magpie.target.pearl.eyedBy = null;
    Object.assign(magpie, { shooedAt: seconds, tapsLeft: 0, stage: "flee", stageStart: seconds, from: { x: magpie.x, y: magpie.y } });
  }
}

// another hung pearl on its side, or it gives up and leaves (not a theft, not a save)
function changeTarget(magpie, seconds) {
  magpie.target.pearl.eyedBy = null;
  const next = choosePearl(magpie.side);
  if (next.pearl) { magpie.target = next; next.pearl.eyedBy = magpie; return; }
  Object.assign(magpie, { shooedAt: seconds, stage: "flee", stageStart: seconds, from: { x: magpie.x, y: magpie.y } });
}

// over the tree, its wingbeats knock grains loose: a magpie left alone wears the tree away even before it steals
function brushTheTree(magpie, seconds, radius = MAGPIE.dustRadius) {
  if (!EXPERIENCE.treeBreaks) return false;
  if (seconds - (magpie.brushedAt ?? -Infinity) < MAGPIE.dustEvery) return;
  const cell = screenToCell(magpie.x, magpie.y);
  const column = Math.round(cell.x), row = Math.round(cell.y);
  if (column < 0 || column >= GRID.width || row < 0 || row >= GRID.height || initialTree.homeMask[row * GRID.width + column] !== 1) return;
  magpie.brushedAt = seconds;
  knockAt(column, row, radius, { shakesPearls: false });   // wings and scrambles wear the tree, only a grab takes pearls down
  return true;
}

function moveBetween(magpie, from, to, share) {
  magpie.x = from.x + (to.x - from.x) * share;
  magpie.y = from.y + (to.y - from.y) * share - Math.sin(share * Math.PI) * 30;
}
function nextStage(magpie, seconds) {
  magpie.stage = STAGES[STAGES.indexOf(magpie.stage) + 1];
  magpie.stageStart = seconds;
  magpie.from = { x: magpie.x, y: magpie.y };
}

// at the end of the dive: the pearl if it still hangs there, and grains torn round it; with no pearl, a peck at the tree
function grab(magpie, seconds) {
  const { cell, pearl } = magpie.target;
  if (magpie.king) {
    if (star.state === "up") { star.state = "stolen"; magpie.carryingStar = true; }
    feelImpact();
    startRebuild(magpie.target.cell.x, magpie.target.cell.y, seconds);   // it crashes into the tree's heart: the whole tree bursts into a cloud from there
    return;
  }
  if (pearl?.state === "hung") {
    Object.assign(pearl, { state: "stolen", carrier: "magpie" });
    magpie.carrying = pearl;
    playSound("stolen");
  }
  if (pearl) triggerGasp(seconds);
  if (!EXPERIENCE.treeBreaks) return;
  knockAt(cell.x, cell.y, pearl ? MAGPIE.knockRadius : MAGPIE.peckRadius);
  sendCatcher(cell.x, seconds);   // the grains rain down: the nearest free elf runs under them with its bowl
  knockLaddersNear(magpie.x, magpie.y, seconds);   // an elf up a ladder close by goes over
  if (!pearl) countTonight("magpiePecked");
  triggerGasp(seconds);
}

// the bubble holds: it bounces off and leaves empty-handed (not a theft, not a save)
function bounceAway(magpie, seconds) {
  if (magpie.target.pearl) magpie.target.pearl.eyedBy = null;
  Object.assign(magpie, { shooedAt: seconds, tapsLeft: 0, stage: "flee", stageStart: seconds, from: { x: magpie.x, y: magpie.y } });
}

// a pearl gone is light gone: one of the four on the ground shivers and says so
function feelTheLoss(seconds) {
  const onTheGround = coreElves().filter((elf) => elf.climb <= 0 && !elf.ill);
  const elf = onTheGround[Math.floor(Math.random() * onTheGround.length)];
  if (!elf) return;
  marvel(elf, seconds, { pose: "shiver", duration: 2, facingUs: true });
  lastLoss = (lastLoss + 1 + Math.floor(Math.random() * (LOSS_WORDS.length - 1))) % LOSS_WORDS.length;   // never the same words twice in a row
  say(elf, LOSS_WORDS[lastLoss]);
}

// it got away: the pearl is lost for good, and the streak of saves with it
function finishFlight(magpie, seconds) {
  if (magpie.carrying) { Object.assign(magpie.carrying, { state: "lost", lostAt: seconds }); countTonight("pearlStolen"); feelTheLoss(seconds); }
  if (magpie.carryingStar) { star.state = "waiting"; countTonight("starStolen"); }
  if (magpie.target.pearl) magpie.target.pearl.eyedBy = null;
  if (magpie.shooedAt === null && !magpie.variant.decoy) loseStreak();   // a decoy leaving was never a theft
}

// Tapped: it lets go of the pearl (which falls back into the snow) and flees. The king only backs off and comes again, until its last tap.
export function shooMagpie(magpie, seconds) {
  if (magpie.king && MAGPIE.king.unstoppable) { playSound("flutter"); return false; }   // too big: it comes crashing through whatever we do
  magpie.tapsLeft -= 1;
  noteShoo(magpie.x);
  playSound("flutter");
  if (magpie.tapsLeft > 0) {
    Object.assign(magpie, { stage: "arrive", stageStart: seconds, from: { x: magpie.x, y: magpie.y } });
    magpie.offset = { x: -magpie.offset.x, y: magpie.offset.y * 1.3 };
    return false;
  }
  if (magpie.carryingStar) { star.state = "up"; magpie.carryingStar = false; }
  magpie.brushedAt = -Infinity;
  if (brushTheTree(magpie, seconds, MAGPIE.scrambleRadius)) sendCatcher(screenToCell(magpie.x, magpie.y).x, seconds);   // it scrambles off the branches, grains rain
  if (magpie.carrying) dropPearl(magpie.carrying, seconds);   // it falls, and the elves decide who races for it
  if (magpie.target.pearl) magpie.target.pearl.eyedBy = null;
  magpie.carrying = null;
  magpie.shooedAt = seconds;
  magpie.stage = "flee";
  magpie.stageStart = seconds;
  magpie.from = { x: magpie.x, y: magpie.y };
  return true;
}
export const magpieAt = (x, y) => magpies.find((magpie) => magpie.shooedAt === null && magpie.stage !== "flee" && Math.hypot(magpie.x - x, magpie.y - y) < MAGPIE.tapRadius)
  ?? magpies.find((magpie) => magpie.shooedAt === null && magpie.carrying && Math.hypot(magpie.x - x, magpie.y - y) < MAGPIE.tapRadius);
export const resetMagpies = () => { magpies.length = 0; for (const pearl of pearls) pearl.eyedBy = null; };
if (import.meta.env.DEV) window.magpies = magpies;   // debug: the thieves under way
