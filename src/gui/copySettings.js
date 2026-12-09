import { STAR } from "../config/star.js";
import { SETTINGS } from "../config/settings.js";
import { DOTS, FLOOR, VOLUME } from "../config/look.js";
import { hit, slideChance } from "../sand/grid.js";
import { centreWash, dotContrast, dotCrispness, dotJitter, dotSize, dotSpread, dotStrength, edgeTranslucency, volumeDepth } from "../scene/sandDots.js";
import { paperFibres, paperGrain } from "../scene/paper.js";
import { centreLight, edgeVeil, hazeSaturation, hazeStrength } from "../scene/haze.js";
import { gui } from "./gui.js";
import { ELF } from "../config/elf.js";

// gui/copySettings.js: copy every current value as text, to paste back into the code
export function collectSettings() {
  return {
    stepsPerFrame: SETTINGS.stepsPerFrame,
    slideChance: slideChance.value,
    hitRadius: hit.radius.value,
    bowlSize: SETTINGS.bowlSize,
    walkSpeed: SETTINGS.walkSpeed,
    climbSpeed: SETTINGS.climbSpeed,
    paintTime: SETTINGS.paintTime,
    elfScale: ELF.scale,
    dotSize: dotSize.value, bigDots: dotSpread.value, scatter: dotJitter.value,
    floatHeight: DOTS.hover, floatSpeed: DOTS.hoverSpeed,
    thickness: volumeDepth.value, glowStrength: hazeStrength.value, centreLight: centreLight.value, edgeGlow: edgeVeil.value, centreWash: centreWash.value, edgeSpecks: edgeTranslucency.value, glowRichness: hazeSaturation.value, crispness: dotCrispness.value, paperGrain: paperGrain.value, paperFibres: paperFibres.value, grainContrast: dotContrast.value, centreDensity: STAR.centreBoost, overallDensity: STAR.densityGain, dotDarkness: dotStrength.value, turnAmount: VOLUME.sway, mouseTurn: VOLUME.mouseTurn, starShadow: FLOOR.shadow, mouseTilt: VOLUME.mouseTilt, mouseFollow: VOLUME.mouseFollow, turnSpeed: VOLUME.swaySpeed,
  };
}
export const copiedText = { value: "" };
export const copiedField = gui.add(copiedText, "value").name("settings");
gui.add({
  copy: async () => {
    const text = JSON.stringify(collectSettings(), null, 2);
    copiedText.value = JSON.stringify(collectSettings());
    copiedField.updateDisplay();
    try { await navigator.clipboard.writeText(text); copyButton.name("copied ✓"); }
    catch { copyButton.name("select the field above"); }
    setTimeout(() => copyButton.name("copy settings"), 1500);
  },
}, "copy");
export const copyButton = gui.controllers[gui.controllers.length - 1].name("copy settings");
