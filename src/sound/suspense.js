import { SOUND } from "../config/sound.js";
import { canPlay } from "./audio.js";
import { playTone } from "./synth.js";
import { duckMusic } from "./music.js";
import { magpies } from "../threats/magpie/magpies.js";

const SUSPENSE = SOUND.suspense;
const state = { on: false, nextPulseAt: 0, pulse: 0 };
const now = () => performance.now() / 1000;

// While a magpie comes for a pearl: the music dips and a low pulse beats under a high trembling pair, quicker while it eyes the pearl; silence when it is gone.
export function stepSuspense() {
  const coming = magpies.filter((magpie) => magpie.shooedAt === null && magpie.stage !== "flee" && !magpie.variant.quiet);
  const on = coming.length > 0 && canPlay();
  if (on !== state.on) { state.on = on; duckMusic(on); state.nextPulseAt = now(); }
  if (!on || now() < state.nextPulseAt) return;
  const eyeing = coming.some((magpie) => magpie.stage === "eye");
  playSuspensePulse(eyeing);
  state.nextPulseAt = now() + (eyeing ? SUSPENSE.eyePulseSeconds : SUSPENSE.pulseSeconds);
}

// one beat: the low pulse and a high note of the trembling pair (stronger while a magpie eyes its pearl)
export function playSuspensePulse(eyeing = false) {
  playTone({ frequency: SUSPENSE.low, type: "sine", level: SOUND.levels.suspense, attack: 0.01, decay: 0.3, glideTo: SUSPENSE.low * 0.9 });
  const high = SUSPENSE.high[state.pulse % SUSPENSE.high.length];
  playTone({ frequency: high, type: "sine", level: SOUND.levels.suspense * (eyeing ? 0.35 : 0.2), attack: 0.05, decay: 0.25 });
  state.pulse += 1;
}
