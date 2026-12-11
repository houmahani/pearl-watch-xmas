import GUI from "lil-gui";
import { ELF } from "../config/elf.js";
import { PERSONALITIES } from "../crew/personalities.js";
import { CHARACTERS } from "../data/characters.js";
import { CHARACTERS_PAGE } from "../config/charactersPage.js";

const PROPORTIONS = { headRadius: [4, 12], earLength: [0, 9], hatHeight: [4, 30], hatLean: [-0.5, 1.5], bodyHeight: [8, 26], bodyWidth: [6, 18], legLength: [6, 24], armLength: [6, 20], lineWidth: [0.3, 2], boilAmount: [0, 1.5] };
const WEIGHT_STEP = 0.05;

// Live sliders: the elves' shared design, and each character's traits; "copy settings" puts them on the clipboard.
export function buildTuning(onTraitsChange) {
  const gui = new GUI({ title: "tune the crew" });
  const design = gui.addFolder("design (all elves)");
  for (const [key, [low, high]] of Object.entries(PROPORTIONS)) design.add(ELF, key, low, high, 0.1);
  for (const character of CHARACTERS) {
    const traits = PERSONALITIES[character.personality];
    const folder = gui.addFolder(character.title).close();
    for (const [key, [low, high]] of Object.entries(CHARACTERS_PAGE.traitRanges)) folder.add(traits, key, low, high, 0.05).onChange(onTraitsChange);
    const weights = folder.addFolder("choosing a gap").close();
    for (const key of Object.keys(traits.weights)) weights.add(traits.weights, key, -CHARACTERS_PAGE.weightRange, CHARACTERS_PAGE.weightRange, WEIGHT_STEP).onChange(onTraitsChange);
  }
  gui.add({ copy: () => navigator.clipboard.writeText(settingsText()) }, "copy").name("copy settings");
}
function settingsText() {
  const proportions = Object.fromEntries(Object.keys(PROPORTIONS).map((key) => [key, ELF[key]]));
  const characters = Object.fromEntries(CHARACTERS.map(({ personality }) => [personality, PERSONALITIES[personality]]));
  return JSON.stringify({ proportions, characters }, null, 2);
}
