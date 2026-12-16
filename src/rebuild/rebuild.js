import { POSE_TIMES } from "../config/elf.js";
import { calmDirector } from "../game/director.js";
import { marvel } from "../wonder/marvel.js";
import { game } from "../game/gameState.js";
import { scatterMagpies } from "../threats/magpie/magpies.js";
import { REBUILD } from "../config/rebuild.js";
import { blowPearlsOff, bringPearlsHome } from "./blowPearls.js";
import { renderer } from "../render/renderer.js";
import { stepHandInCloud, stirStrength } from "./handInCloud.js";
import { burstFlight, driftFlight, gatherFallen, signRebuild } from "./flightField.js";
import { burstOrigin, rebuildActive, rebuildDelta, treeDispersed, zoneUniforms } from "./rebuildUniforms.js";
import { crew } from "../crew/crew.js";
import { requests } from "../crew/board.js";
import { ladders } from "../crew/ladders.js";
import { toppleLadder } from "../crew/toppleLadder.js";
import { assignParts, colourZones, conductors, releaseConductors, stepConductors } from "./conductors.js";
import { stepAskForHelp, stepHelperHands, resetAskForHelp } from "./askForHelp.js";
import { isNightPaused, pauseNight, resumeNight } from "../game/pauseNight.js";
import { triggerGasp } from "../crew/gasp.js";
import { playSound } from "../sound/sounds.js";
import { stepStirSound } from "../sound/stirSound.js";
import { rebuildTree } from "../tree/rebuildTree.js";

// The rebuild, one moment: burst (the cloud), plan (each elf takes a part), return (the parts fly home), landed.
// The midnight finale's cloud stays a cloud (phase cloud) until the next run starts (releaseCloud): then the elves pull it home as the day comes back.
export const rebuild = { phase: "idle", since: 0, pausedNight: false, landedAt: null };   // landedAt: when the tree last came back (null: not tonight)
export const isRebuilding = () => rebuild.phase !== "idle";
export const showsMakers = () => rebuild.phase === "cloud" || rebuild.phase === "return" || rebuild.phase === "landed" || ((rebuild.phase === "plan" || rebuild.phase === "burst") && (rebuild.partsShown || rebuild.finale));

// finale: the midnight burst once the star is up (game/celebrateTheNight.js): allowed after the night is over, and nobody asks the visitor for help
export function startRebuild(cellX, cellY, seconds, { finale = false } = {}) {
  if (isRebuilding() || (!finale && game.phase !== "playing" && game.phase !== "try")) return;   // never once the night is over, but for the finale
  burstOrigin.value.set(cellX, cellY);
  zoneUniforms.forEach((part) => { part.progress.value = 0; part.secondShare.value = 0; part.secondFrom.value = 2; part.maker.value = 0; });
  renderer.compute(burstFlight);
  renderer.compute(gatherFallen);   // and everything already fallen rises with it: the tree comes back whole
  scatterMagpies(seconds);
  blowPearlsOff(cellX, cellY);
  rebuildActive.value = 1;
  Object.assign(rebuild, { phase: "burst", since: seconds, partsShown: false, pausedNight: pauseNight(), finale });
  if (finale) colourZones();   // the end's cloud turns, slowly, to each elf's colour
  for (const elf of crew) toppleLadder(elf, seconds, Math.sign(elf.x - innerWidth / 2) || 1);   // the crash knocks every ladder over
  ladders.length = 0;
  requests.length = 0;   // nobody up a ladder any more: every call for help is void
  for (const elf of crew) Object.assign(elf, { request: null, helpedBy: null });
  for (const elf of crew) if (elf.climb > 0) Object.assign(elf, { climb: 0, onLadder: false, perched: false, task: "rest" });   // everyone down from the ladders
  for (const elf of crew) {
    if (elf.helper) continue;
    const fallFor = POSE_TIMES.tripSeconds;   // the blast knocks all four off their feet
    Object.assign(elf, { tripStart: seconds, tripUntil: seconds + fallFor, blownDownAt: seconds });
    marvel(elf, seconds, { pose: REBUILD.burstPose, duration: REBUILD.burstSeconds + REBUILD.planSeconds * 0.3, delay: fallFor, lookX: innerWidth / 2 });   // back up, they stare at the cloud, mouths open
  }
  triggerGasp(seconds);
  playSound("collapse");
}

// the finale's cloud, swirling until the visitor plays again: the elves take their parts and pull the tree home
export const holdsCloud = () => rebuild.phase === "cloud";
export function releaseCloud(seconds) {
  if (!holdsCloud()) return;
  assignParts(seconds);
  nextPhase("plan", seconds);
}

export function stepRebuild(seconds, deltaSeconds) {
  if (!isRebuilding()) return;
  const elapsed = seconds - rebuild.since;
  stepHandInCloud(deltaSeconds);
  stepStirSound(rebuild.phase === "landed" ? 0 : stirStrength(), deltaSeconds);
  rebuildDelta.value = deltaSeconds;
  renderer.compute(driftFlight);
  stepDispersed(deltaSeconds);
  if (rebuild.phase === "burst" && elapsed > REBUILD.burstSeconds) { if (rebuild.finale) nextPhase("cloud", seconds); else { assignParts(seconds); nextPhase("plan", seconds); } }
  else if (rebuild.phase === "plan" && elapsed > REBUILD.planSeconds / (rebuild.finale ? REBUILD.finaleFaster : 1)) nextPhase("return", seconds);
  else if (rebuild.phase === "return") {
    for (const part of conductors.parts) {
      part.uniforms.progress.value += deltaSeconds * (part.pace + (part.boost ?? 0)) * (rebuild.finale ? REBUILD.finaleFaster : 1) / REBUILD.zoneSeconds;
      part.boost = (part.boost ?? 0) * Math.exp(-deltaSeconds / REBUILD.boostSeconds);   // each tap's pull fades
    }
    if (!rebuild.finale) stepAskForHelp(seconds);
    if (conductors.parts.every((part) => part.uniforms.progress.value >= 1)) { nextPhase("landed", seconds); if (!rebuild.finale) bringPearlsHome(seconds); playSound("cheer"); }   // a fresh run: the pearls start again from the basket
  } else if (rebuild.phase === "landed" && elapsed > REBUILD.endSeconds) finish(seconds);
  if (rebuild.phase === "plan" && elapsed > REBUILD.planSeconds * 0.3) rebuild.partsShown = true;
  stepConductors(seconds, deltaSeconds);
  stepHelperHands();
}

// the glow fades out as the tree bursts, and comes back as its parts fly home
function stepDispersed(deltaSeconds) {
  const parts = conductors.parts;
  const back = rebuild.phase === "return" || rebuild.phase === "landed" ? parts.reduce((sum, part) => sum + Math.min(1, part.uniforms.progress.value), 0) / Math.max(1, parts.length) : 0;
  const target = 1 - back;
  const step = deltaSeconds / REBUILD.dispersedSeconds;
  treeDispersed.value += Math.max(-step, Math.min(step, target - treeDispersed.value));
}
function nextPhase(phase, seconds) { Object.assign(rebuild, { phase, since: seconds }); }

// every grain home and signed by whoever brought it back (also to cut it short when the run starts again)
export function finish(seconds = null) {
  if (rebuild.finale) rebuildTree();   // a fresh run: every grain home and the tree's own again (no signatures from last night)
  else renderer.compute(signRebuild);
  rebuildActive.value = 0;
  treeDispersed.value = 0;
  stepStirSound(0, 0);
  releaseConductors();
  resetAskForHelp();
  if (rebuild.pausedNight && isNightPaused()) resumeNight({ shiftThieves: false });   // the magpies flew on during the rebuild
  if (seconds !== null) calmDirector(seconds + REBUILD.calmAfter);   // a breath before the magpies come back
  Object.assign(rebuild, { phase: "idle", pausedNight: false, landedAt: seconds, finale: false });
}
