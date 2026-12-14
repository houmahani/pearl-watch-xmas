import { renderer } from "../render/renderer.js";
import { counters } from "../sand/grid.js";

const READ_EVERY = 0.1;   // seconds
const BOWL_OFFSET = 3;    // counters[3 + elf index] is that elf's bowl
// The CPU's copy of every bowl, a frame or two late; readAt says when that copy left the GPU.
export const bowls = { contents: new Uint32Array(0), readAt: -Infinity };
const reading = { busy: false, lastTime: -Infinity };

export function refreshBowls(seconds) {
  if (reading.busy || seconds - reading.lastTime < READ_EVERY) return;
  reading.busy = true;
  reading.lastTime = seconds;
  renderer.getArrayBufferAsync(counters.value)
    .then((buffer) => { bowls.contents = new Uint32Array(buffer); bowls.readAt = seconds; })
    .catch(() => {})
    .finally(() => { reading.busy = false; });
}
export const grainsInBowl = (elf) => bowls.contents[BOWL_OFFSET + elf.index] ?? 0;
// True once a reading taken after this moment has arrived.
export const bowlsReadSince = (seconds) => bowls.readAt > seconds;
if (import.meta.env.DEV) window.bowls = bowls;   // debug: what each elf holds
