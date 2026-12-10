import GUI from "lil-gui";
import { inCells, inGrains } from "../config/grid.js";
import { SETTINGS } from "../config/settings.js";
import { DOTS, FLOOR, VOLUME } from "../config/look.js";
import { hit, slideChance } from "../sand/grid.js";
import { sandSheet } from "../scene/sandSheet.js";
import { centreWash, dotCrispness, dotJitter, dotSize, dotStrength, edgeTranslucency, sandDots, volumeDepth } from "../scene/sandDots.js";
import { paperFibres, paperGrain } from "../scene/paper.js";
import { floorDistanceFade, floorSheet } from "../scene/floor.js";
import { shadowStrength } from "../scene/groundShadow.js";
import { centreLight, edgeVeil, hazeSaturation, hazeSheet, hazeStrength } from "../scene/haze.js";
import { ELF } from "../config/elf.js";
import { rebuildTree } from "../tree/rebuildTree.js";
import { senseView } from "../senses/drawSenses.js";

export const gui = new GUI({ title: "sand" });
const SMALL_SCREEN_WIDTH = 600;   // px: below this the panel starts folded, out of the tree's way
if (innerWidth < SMALL_SCREEN_WIDTH) gui.close();
gui.add(SETTINGS, "stepsPerFrame", 1, inCells(8), 1).name("fall speed");
gui.add(slideChance, "value", 0, 1, 0.01).name("slide (lower = steeper piles)");
gui.add(hit.radius, "value", inCells(2), inCells(20), 1).name("hit size");
gui.add(SETTINGS, "bowlSize", inGrains(10), inGrains(1000), 5).name("grains per bowl");
gui.add(SETTINGS, "walkSpeed", 20, 600, 5).name("elf walk speed");
gui.add(SETTINGS, "climbSpeed", 10, 500, 5).name("elf climb speed");
gui.add(SETTINGS, "paintTime", 0.1, 2, 0.05).name("paint time (s)");
export const looks = gui.addFolder("look");
looks.add(DOTS, "show").name("round dots (off = old pixels)").onChange((on) => { sandDots.visible = on; sandSheet.visible = !on; });
looks.add(dotSize, "value", 0.2, 2, 0.05).name("dot size");
looks.add(dotJitter, "value", 0, 2, 0.05).name("scatter");
looks.add(volumeDepth, "value", 0, 0.6, 0.01).name("tree thickness");
looks.add(dotStrength, "value", 0.05, 1, 0.01).name("dot darkness");
looks.add(hazeSheet, "visible").name("glow");
looks.add(hazeStrength, "value", 0, 2, 0.01).name("glow strength (body)");
looks.add(centreLight, "value", 0, 2, 0.01).name("centre light");
looks.add(edgeVeil, "value", 0, 1, 0.01).name("glow at the edges");
looks.add(centreWash, "value", 0, 1, 0.01).name("centre washes specks");
looks.add(edgeTranslucency, "value", 0, 1, 0.01).name("edge specks opacity");
looks.add(hazeSaturation, "value", 0, 2.5, 0.01).name("glow colour richness");
looks.add(dotCrispness, "value", 0, 1, 0.01).name("grain crispness");
looks.add(paperGrain, "value", 0, 0.05, 0.001).name("paper grain");
looks.add(paperFibres, "value", 0, 0.05, 0.001).name("paper fibres");
looks.add(shadowStrength, "value", 0, 2, 0.01).name("tree shadow");
looks.add(floorSheet, "visible").name("floor");
looks.add(floorDistanceFade, "value", 0, 1.5, 0.01).name("floor fade to horizon");

gui.add(ELF, "scale", 0.6, 5, 0.05).name("elf size");
export const debugFolder = gui.addFolder("debug");
debugFolder.add(senseView, "visible").name("what the elves sense");

