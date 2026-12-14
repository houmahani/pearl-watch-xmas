import { audio, setMuted } from "./audio.js";

// A small button top right to turn the sound off and on (the M key does the same).
export function showSoundToggle() {
  const button = document.createElement("button");
  button.id = "sound-toggle";
  const label = () => { button.textContent = audio.muted ? "sound off" : "sound on"; };
  button.addEventListener("click", () => { setMuted(!audio.muted); label(); });
  addEventListener("keydown", () => setTimeout(label));
  label();
  document.body.append(button);
}
