import "./styles/main.scss";
// every module, in the order the scene is built

import "./config/grid.js";
import "./config/star.js";
import "./star/starGeometry.js";
import "./config/settings.js";
import "./config/look.js";
import "./star/starShape.js";
import "./data/speckPalette.js";
import "./star/styleDensity.js";
import "./star/buildStarGrid.js";
import "./render/renderer.js";
import "./sand/grid.js";
import "./sand/stepSand.js";
import "./sand/knockLoose.js";
import "./sand/elfGpuWork.js";
import "./sand/measureColumns.js";
import "./sand/paintSand.js";
import "./scene/sandSheet.js";
import "./scene/sandDots.js";
import "./scene/paper.js";
import "./scene/floor.js";
import "./scene/haze.js";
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
import "./star/rebuildStar.js";
import "./input/mouseLean.js";

import * as THREE from "three/webgpu";
import { GRID } from "./config/grid.js";
import { SETTINGS } from "./config/settings.js";
import { DOTS, FLOOR, VOLUME } from "./config/look.js";
import { camera, renderer, scene } from "./render/renderer.js";
import { hit, initialStar } from "./sand/grid.js";
import { sandSteps } from "./sand/stepSand.js";
import { knockLoose } from "./sand/knockLoose.js";
import { armNextJobs, runArmedJobs } from "./sand/elfGpuWork.js";
import { paintSand } from "./sand/paintSand.js";
import { hoverWorld, starPivotY, swayAngle, tiltAngle } from "./scene/sandDots.js";
import { shadowStrength, starShadow } from "./scene/floor.js";
import { hazeSheet, measurePresence } from "./scene/haze.js";
import { pointer, screenToCell } from "./input/drag.js";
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
import { mouseLean } from "./input/mouseLean.js";

addEventListener("resize", fitWindow);
placeCrewAtHome();
export const statusLabel = document.getElementById("status");
export const baseStatus = `${renderer.backend.isWebGPUBackend ? "WebGPU ✓" : "WebGL fallback"}  ·  ${initialStar.grainCount.toLocaleString("en")} grains  ·  drag to knock them loose  ·  ${SETTINGS.crewSize} elves`;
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
      if (initialStar.starMask[Math.floor(cell.y) * GRID.width + Math.floor(cell.x)] === 1) triggerGasp(clock.elapsedTime);
    }
  }
  for (let stepIndex = 0; stepIndex < SETTINGS.stepsPerFrame; stepIndex++) {
    renderer.compute(sandSteps[0]);
    renderer.compute(sandSteps[1]);
  }
  hoverWorld.value = Math.sin(clock.elapsedTime * DOTS.hoverSpeed) * DOTS.hover * (DOTS.show ? 1 : 0);
  // the star leans towards the mouse, slowly catching up; the gentle sway stays underneath
  const follow = 1 - Math.exp(-VOLUME.mouseFollow * deltaSeconds);
  mouseLean.turn += (mouseLean.targetX * VOLUME.mouseTurn - mouseLean.turn) * follow;
  mouseLean.tilt += (mouseLean.targetY * VOLUME.mouseTilt - mouseLean.tilt) * follow;
  swayAngle.value = Math.sin(clock.elapsedTime * VOLUME.swaySpeed) * VOLUME.sway + mouseLean.turn;
  tiltAngle.value = mouseLean.tilt;
  hazeSheet.position.y = starPivotY + hoverWorld.value;   // floats with the star
  hazeSheet.rotation.y = swayAngle.value;                 // and turns and tilts with it
  hazeSheet.rotation.x = tiltAngle.value;
  starShadow.position.x = Math.sin(swayAngle.value) * 0.12;                    // slides a little as the star turns
  const floatAmount = DOTS.hover > 0 ? hoverWorld.value / DOTS.hover : 0;      // -1 (low) → 1 (high)
  shadowStrength.value = FLOOR.shadow * (1 - floatAmount * 0.15);              // higher star, fainter shadow
  if (hazeSheet.visible) renderer.compute(measurePresence);
  if (!DOTS.show) renderer.compute(paintSand);
  renderer.render(scene, camera);
  refreshColumns(clock.elapsedTime);
  const sensingLabel = sensingIsLive() ? "sand sensing: live" : "sand sensing: estimated";
  // frames per second, smoothed, so we can see if the dots cost too much
  framesPerSecond = lerp(framesPerSecond, 1 / Math.max(deltaSeconds, 0.001), 0.05);
  const statusText = `${baseStatus}  ·  ${sensingLabel}  ·  ${Math.round(framesPerSecond)} fps`;
  if (statusLabel.textContent !== statusText) statusLabel.textContent = statusText;
  checkForHelp(clock.elapsedTime);
  checkForFinale(clock.elapsedTime);
  updateHelpersLeaving(clock.elapsedTime);
  for (const elf of crew) if (clock.elapsedTime >= elf.frozenUntil) updateElf(elf, deltaSeconds);
  armNextJobs();
  drawCrew(clock.elapsedTime, deltaSeconds);
});
