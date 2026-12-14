import { WARMTH } from "../config/warmth.js";
import { ELF } from "../config/elf.js";
import { drawElf } from "../elf/drawElf.js";
import { createElfCanvas, drawElvesOn } from "../draw/elfCanvas.js";
import { coreElves, departed, nameOf, warmPlaces } from "./warmth.js";
import { run } from "../game/chapter.js";

const SIZE = WARMTH.portrait;
// what tonight will do to it
function stateOf(elf, warm) {
  if (warm) return elf.chill > 0 ? "warm: gets better" : "warm";
  if (elf.chill + 1 >= WARMTH.leaveAfter) return "will leave";
  if (elf.chill + 1 >= WARMTH.illAfter) return "will fall ill";
  return "will shiver";
}

// The midnight choice: the four elves on the card, as many warm as the light allows. A tap on one gives it the warmth or takes it back.
// Fills the container, keeps the portraits moving while the card is up, and returns who was chosen.
export function buildWarmthChoice(container) {
  const elves = coreElves(), places = Math.min(warmPlaces(), elves.length);
  // by default the coldest are warmed first
  const warm = new Set([...elves].sort((one, other) => other.chill - one.chill).slice(0, places));
  const heading = document.createElement("p");
  heading.className = "warmth-heading";
  const row = document.createElement("div");
  row.className = "warmth-row";
  const portraits = elves.map((elf) => {
    const button = document.createElement("button");
    button.className = "warmth-elf";
    const canvas = createElfCanvas(SIZE.width, SIZE.height);
    const name = Object.assign(document.createElement("span"), { className: "warmth-name", textContent: nameOf(elf).replace("The ", "") });
    const state = Object.assign(document.createElement("span"), { className: "warmth-state" });
    button.append(canvas, name, state);
    button.addEventListener("click", () => {
      if (warm.has(elf)) warm.delete(elf);
      else if (warm.size < places) warm.add(elf);
      label();
    });
    row.append(button);
    return { elf, button, canvas, state };
  });
  for (const gone of departed) row.append(Object.assign(document.createElement("span"), { className: "warmth-gone", textContent: `${nameOf(gone).replace("The ", "")} went home` }));
  const label = () => {
    const cold = elves.length - warm.size;
    heading.textContent = cold === 0 ? "Enough light to keep everyone warm tonight." : `Light for ${places} of ${elves.length}. Who stays out in the cold?`;
    for (const portrait of portraits) {
      const isWarm = warm.has(portrait.elf);
      portrait.button.classList.toggle("warm", isWarm);
      portrait.state.textContent = stateOf(portrait.elf, isWarm);
    }
  };
  label();
  const explain = Object.assign(document.createElement("p"), { className: "warmth-explain", textContent: "The pearls you saved are the elves' light for the night. Left in the cold, an elf slows down, then falls ill, then leaves." });
  container.replaceChildren(...(run.nightIndex === 0 ? [explain] : []), heading, row);
  const animate = (time) => {
    if (!container.isConnected || container.closest("[hidden]")) return;
    for (const portrait of portraits) drawElvesOn(portrait.canvas, SIZE.scale * portrait.elf.size, () => {
      ELF.facing = 1;
      drawElf(SIZE.width / 2, SIZE.height * 0.92, warm.has(portrait.elf) ? "idle" : "shiver", time / 1000 + portrait.elf.phase, { reaction: portrait.elf.personality, mood: warm.has(portrait.elf) ? "snug" : "cold" });
    });
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
  return () => warm;
}
