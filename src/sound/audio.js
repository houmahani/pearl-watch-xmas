import { SOUND } from "../config/sound.js";

// The audio context and the master volume. Browsers only allow sound after the visitor's first press, so it starts then; the M key (or the button) mutes.
export const audio = { context: null, master: null, muted: false };

function startAudio() {
  if (audio.context) return;
  audio.context = new AudioContext();
  audio.master = audio.context.createGain();
  audio.master.gain.value = audio.muted ? 0 : SOUND.volume;
  audio.master.connect(audio.context.destination);
  startedListeners.forEach((listener) => listener());
}
const startedListeners = [];
export const whenAudioStarts = (listener) => (audio.context ? listener() : startedListeners.push(listener));

export function setMuted(muted) {
  audio.muted = muted;
  if (audio.master) audio.master.gain.setTargetAtTime(muted ? 0 : SOUND.volume, audio.context.currentTime, 0.05);
}

export function listenForAudio() {
  addEventListener("pointerdown", startAudio, { capture: true });
  addEventListener("keydown", (event) => {
    startAudio();
    if (event.key.toLowerCase() === SOUND.muteKey && !event.metaKey && !event.ctrlKey) setMuted(!audio.muted);
  });
}
// true once sound can play
export const canPlay = () => audio.context !== null && audio.context.state === "running";
