import "./styles/main.scss";
// every module, in the order the scene is built

import "./config/grid.js";
import "./tree/treeGeometry.js";
import "./config/settings.js";
import "./config/look.js";
import "./tree/treeThickness.js";
import "./tree/speckPalette.js";
import "./tree/buildTreeGrid.js";
import "./render/renderer.js";
import "./sand/grid.js";
import "./sand/stepSand.js";
import "./sand/knockLoose.js";
import "./sand/elfGpuWork.js";
import "./sand/measureColumns.js";
import "./sand/paintSand.js";
import "./senses/senses.js";
import "./scene/sandSheet.js";
import "./scene/hoverStir.js";
import "./scene/treeTurn.js";
import "./scene/sandDots.js";
import "./scene/paper.js";
import "./scene/floor.js";
import "./scene/groundShadow.js";
import "./scene/haze.js";
import "./dust/dust.js";
import "./input/drag.js";
import "./gui/gui.js";
import "./config/elf.js";
import "./helpers/math.js";
import "./draw/overlay.js";
import "./draw/ink.js";
import "./elf/poses.js";
import "./elf/drawElf.js";
import "./world/screenMapping.js";
import "./crew/holes.js";
import "./crew/senseSand.js";
import "./crew/claims.js";
import "./crew/crew.js";
import "./crew/personalities.js";
import "./crew/gasp.js";
import "./crew/help.js";
import "./crew/finale.js";
import "./crew/perch.js";
import "./crew/updateElf.js";
import "./crew/drawOneElf.js";
import "./crew/idles.js";
import "./crew/play.js";
import "./crew/drawCrew.js";
import "./gui/copySettings.js";
import "./tree/rebuildTree.js";

import * as THREE from "three/webgpu";
import { GRID } from "./config/grid.js";
import { SETTINGS } from "./config/settings.js";
import { DOTS } from "./config/look.js";
import { camera, renderer, scene } from "./render/renderer.js";
import { hit, initialTree } from "./sand/grid.js";
import { sandSteps } from "./sand/stepSand.js";
import { knockLoose } from "./sand/knockLoose.js";
import { armNextJobs, runArmedJobs } from "./sand/elfGpuWork.js";
import { paintSand } from "./sand/paintSand.js";
import { hazeSheet, measurePresence, turnHaze } from "./scene/haze.js";
import { pointer, screenToCell } from "./input/drag.js";
import { fadeHitMemory, noteBreaking } from "./crew/rememberHits.js";
import { appointGuard } from "./crew/standGuard.js";
import { lerp } from "./helpers/math.js";
import { fitWindow } from "./world/fitWindow.js";
import { rememberHole } from "./crew/holes.js";
import { refreshColumns, sensingIsLive } from "./crew/senseSand.js";
import { crew, placeCrewAtHome } from "./crew/crew.js";
import { triggerGasp } from "./crew/gasp.js";
import { checkForHelp, updateHelpersLeaving } from "./crew/help.js";
import { checkForFinale } from "./crew/finale.js";
import { updateElf } from "./crew/updateElf.js";
import { drawCrew } from "./crew/drawCrew.js";
import { stepHoverStir } from "./scene/hoverStir.js";
import { stepTreeTurn } from "./scene/treeTurn.js";
import { stepSenses } from "./senses/senses.js";
import { leaveMark } from "./senses/trailMarks.js";
import { drawSenses, senseView } from "./senses/drawSenses.js";
import { leaveCrewMarks } from "./crew/leaveCrewMarks.js";
import { refreshBowls } from "./crew/readBowls.js";
import { trackWorkStart } from "./crew/shareWork.js";
import { hasWork } from "./crew/updateElf.js";
import { drawIntentions } from "./crew/drawIntentions.js";

addEventListener("resize", fitWindow);
placeCrewAtHome();
export const statusLabel = document.getElementById("status");
export const baseStatus = `${renderer.backend.isWebGPUBackend ? "WebGPU ✓" : "WebGL fallback"}  ·  ${initialTree.grainCount.toLocaleString("en")} grains  ·  drag to knock them loose  ·  ${SETTINGS.crewSize} elves`;
statusLabel.textContent = baseStatus;
export const clock = new THREE.Clock();
export let framesPerSecond = 60;
renderer.setAnimationLoop(() => {
  const deltaSeconds = Math.min(clock.getDelta(), 0.1);
  runArmedJobs();
  if (pointer.down && pointer.screen) {
    const cell = screenToCell(pointer.screen.x, pointer.screen.y);
    hit.cellX.value = cell.x; hit.cellY.value = cell.y;
    renderer.compute(knockLoose);
    if (cell.x > 0 && cell.x < GRID.width && cell.y > 0 && cell.y < GRID.height) {
      rememberHole(cell.x, cell.y);
      leaveMark(cell.x, cell.y, "danger", deltaSeconds);
      if (initialTree.homeMask[Math.floor(cell.y) * GRID.width + Math.floor(cell.x)] === 1) triggerGasp(clock.elapsedTime);
      noteBreaking(pointer.screen.x, cell, deltaSeconds);
    }
  }
  for (let stepIndex = 0; stepIndex < SETTINGS.stepsPerFrame; stepIndex++) {
    renderer.compute(sandSteps[0]);
    renderer.compute(sandSteps[1]);
  }
  leaveCrewMarks(deltaSeconds);
  stepSenses(clock.elapsedTime, deltaSeconds);
  stepHoverStir(deltaSeconds);
  stepTreeTurn(clock.elapsedTime, deltaSeconds);
  turnHaze();
  if (hazeSheet.visible) renderer.compute(measurePresence);
  if (!DOTS.show) renderer.compute(paintSand);
  renderer.render(scene, camera);
  refreshColumns(clock.elapsedTime);
  refreshBowls(clock.elapsedTime);
  const sensingLabel = sensingIsLive() ? "sand sensing: live" : "sand sensing: estimated";
  // frames per second, smoothed, so we can see if the dots cost too much
  framesPerSecond = lerp(framesPerSecond, 1 / Math.max(deltaSeconds, 0.001), 0.05);
  const statusText = `${baseStatus}  ·  ${sensingLabel}  ·  ${Math.round(framesPerSecond)} fps`;
  if (statusLabel.textContent !== statusText) statusLabel.textContent = statusText;
  trackWorkStart(clock.elapsedTime, hasWork());
  checkForHelp(clock.elapsedTime);
  checkForFinale(clock.elapsedTime);
  updateHelpersLeaving(clock.elapsedTime);
  fadeHitMemory(deltaSeconds);
  appointGuard(crew);
  for (const elf of crew) if (clock.elapsedTime >= elf.frozenUntil) updateElf(elf, deltaSeconds);
  armNextJobs();
  drawCrew(clock.elapsedTime, deltaSeconds);
  if (senseView.visible) { drawSenses(); drawIntentions(); }
});
