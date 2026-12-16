import { WARMTH } from "../config/warmth.js";
import { ELF } from "../config/elf.js";
import { ELF_LOOKS } from "../config/elfLooks.js";
import { drawElf } from "../elf/drawElf.js";
import { createElfCanvas, drawElvesOn } from "../draw/elfCanvas.js";
import { coreElves, nameOf, traitOf } from "./warmth.js";
import { homeOf } from "../crew/crew.js";

const SIZE = WARMTH.portrait;
const GREETING_SECONDS = 2.6;   // each greets in its own way, over and over, a little out of step

// The opening card's heart: the four, live, each on its own colour, saying hello.
export function buildMeetTheFour(container) {
  const row = Object.assign(document.createElement("div"), { className: "warmth-row meet-the-four" });
  const portraits = coreElves().sort((one, other) => homeOf(one) - homeOf(other)).map((elf) => {   // left to right, as they stand round the tree
    const tile = Object.assign(document.createElement("div"), { className: "warmth-elf warm" });
    tile.style.setProperty("--elf-colour", ELF_LOOKS[elf.personality]?.colour ?? "var(--warm-glow)");
    const canvas = createElfCanvas(SIZE.width, SIZE.height);
    tile.append(canvas, Object.assign(document.createElement("span"), { className: "warmth-name", textContent: nameOf(elf), title: traitOf(elf) }));
    row.append(tile);
    return { elf, canvas };
  });
  container.replaceChildren(row);
  const animate = (time) => {
    if (!container.isConnected || container.closest("[hidden]")) return;
    portraits.forEach(({ elf, canvas }, order) => drawElvesOn(canvas, SIZE.scale * elf.size, () => {
      ELF.facing = 1;
      const greetings = ELF_LOOKS[elf.personality]?.greetings ?? ["wave"];
      const seconds = time / 1000 + order * 0.7;
      drawElf(SIZE.width / 2, SIZE.height * 0.92, greetings[Math.floor(seconds / GREETING_SECONDS) % greetings.length], seconds % GREETING_SECONDS, { reaction: elf.personality, facingUs: true });
    }));
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
}
