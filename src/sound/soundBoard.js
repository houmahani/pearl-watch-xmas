import { SOUND } from "../config/sound.js";
import { CHARACTERS } from "../data/characters.js";
import { SOUND_NAMES, playSound } from "./sounds.js";
import { babble, gaspSound } from "./elfVoice.js";
import { playSuspensePulse } from "./suspense.js";
import { duckMusic, setMusicOn } from "./music.js";
import { setAmbienceOn } from "./ambience.js";
import { stepStirSound } from "./stirSound.js";

const SUSPENSE_BEATS = 8;
const BIG_KNOCK = 4;
const SAMPLE_LINE = "Hello there, I'm here!";
const STIR_SECONDS = 2.5, STIR_STEP_MS = 30;
// a hand stirring the cloud: speeding up, then slowing to a stop
function playStir() {
  const startedAt = performance.now();
  const timer = setInterval(() => {
    const share = (performance.now() - startedAt) / 1000 / STIR_SECONDS;
    stepStirSound(share >= 1 ? 0 : Math.sin(share * Math.PI), STIR_STEP_MS / 1000);
    if (share >= 1) clearInterval(timer);
  }, STIR_STEP_MS);
}
const toWords = (name) => name.replace(/([A-Z])/g, " $1").toLowerCase();

// the sounds that take a detail get extra buttons: each press of chime climbs the streak, the last tick, a big knock
const extraButtons = (state) => [
  ["chime (streak)", () => playSound("chime", state.streak++ % SOUND.notes.length)],
  ["last tick", () => playSound("tick", true)],
  ["grains (big knock)", () => playSound("grains", BIG_KNOCK)],
];

// ?sound: no game, one button per sound of the game, each elf's voice, the suspense, and the music and the wind in or out.
export function showSoundButtons() {
  const bar = document.createElement("div");
  bar.id = "try-bar";
  const state = { streak: 0, music: true, ambience: true, ducked: false };
  const addButton = (label, onPress) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.addEventListener("click", () => onPress(button));
    bar.append(button);
  };
  for (const name of SOUND_NAMES) addButton(toWords(name), () => playSound(name));
  for (const [label, onPress] of extraButtons(state)) addButton(label, onPress);
  for (const { personality, name } of CHARACTERS) {
    addButton(`${name} talks`, () => babble(personality, SAMPLE_LINE));
    addButton(`${name} gasps`, () => gaspSound(personality));
  }
  addButton("stir the cloud", playStir);
  addButton("suspense", () => { for (let beat = 0; beat < SUSPENSE_BEATS; beat++) setTimeout(() => playSuspensePulse(beat >= SUSPENSE_BEATS / 2), beat * SOUND.suspense.boardSeconds * 1000); });
  addButton("music dip", (button) => { state.ducked = !state.ducked; duckMusic(state.ducked); button.textContent = state.ducked ? "music back up" : "music dip"; });
  addButton("music off", (button) => { state.music = !state.music; setMusicOn(state.music); button.textContent = state.music ? "music off" : "music on"; });
  addButton("wind off", (button) => { state.ambience = !state.ambience; setAmbienceOn(state.ambience); button.textContent = state.ambience ? "wind off" : "wind on"; });
  document.body.append(bar);
}
