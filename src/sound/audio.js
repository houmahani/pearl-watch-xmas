import { SOUND } from "../config/sound.js";

// The audio context and the master volume. Browsers only allow sound after the visitor's first press, so it starts then; the M key (or the button) mutes.
export const audio = { context: null, master: null, muted: false };

// iPhones only let sound play from a tap: a touch's end counts as one, its start does not; a paused context (a phone call, the page hidden) wakes on the next tap
const TAP_EVENTS = ["pointerdown", "touchend", "click"];

function startAudio() {
  if (audio.context) { if (audio.context.state !== "running") audio.context.resume().catch(() => {}); return; }
  if (navigator.audioSession) navigator.audioSession.type = "playback";   // iPhone: play even with the silent switch on, like a video
  audio.context = new AudioContext();
  audio.context.resume().catch(() => {});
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
  for (const name of TAP_EVENTS) addEventListener(name, startAudio, { capture: true });
  addEventListener("keydown", (event) => {
    startAudio();
    if (event.key.toLowerCase() === SOUND.muteKey && !event.metaKey && !event.ctrlKey) setMuted(!audio.muted);
  });
}
// true once sound can play
export const canPlay = () => audio.context !== null && audio.context.state === "running";
