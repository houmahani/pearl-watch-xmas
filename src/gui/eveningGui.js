import { ELF_NIGHT, ELF_NIGHT_LOOKS } from "../config/evening.js";
import { evening } from "../evening/eveningClock.js";
import { refreshEveningLight } from "../evening/eveningLight.js";
import { gui } from "./gui.js";

// The evening in the panel: scrub the time, stop or speed the clock, try the elves' night looks.
export const eveningFolder = gui.addFolder("evening");
eveningFolder.add(evening, "progress", 0, 1, 0.001).name("time (afternoon → night)").listen();
eveningFolder.add(evening, "paused").name("stop the clock");
eveningFolder.add(evening, "speed", 0, 30, 0.5).name("clock speed");

const elvesFolder = eveningFolder.addFolder("elves at night");
const choice = { look: Object.keys(ELF_NIGHT_LOOKS)[0] };
const colourControls = [
  elvesFolder.addColor(ELF_NIGHT, "fill").name("body").onChange(refreshEveningLight),
  elvesFolder.addColor(ELF_NIGHT, "ink").name("line").onChange(refreshEveningLight),
  elvesFolder.addColor(ELF_NIGHT, "glow").name("light around the line").onChange(refreshEveningLight),
];
elvesFolder.add(choice, "look", Object.keys(ELF_NIGHT_LOOKS)).name("try a look").onChange((name) => {
  Object.assign(ELF_NIGHT, ELF_NIGHT_LOOKS[name]);
  colourControls.forEach((control) => control.updateDisplay());
  refreshEveningLight();
});
elvesFolder.add(ELF_NIGHT, "lineGlowPixels", 0, 10, 0.1).name("glow size (px)").onChange(refreshEveningLight);
elvesFolder.add(ELF_NIGHT, "lineThicker", 0, 1.5, 0.05).name("thicker line").onChange(refreshEveningLight);
