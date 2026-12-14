import { WARMTH } from "../config/warmth.js";
import { ELF } from "../config/elf.js";
import { drawElf } from "../elf/drawElf.js";
import { createElfCanvas, drawElvesOn } from "../draw/elfCanvas.js";
import { coreElves, departed, nameOf, traitOf, warmPlaces } from "./warmth.js";
import { holdsItAgainstYou } from "./coldElf.js";
import { pearls } from "../pearls/pearls.js";
import { run } from "../game/chapter.js";
import { ELF_LOOKS } from "../config/elfLooks.js";
import { HELPED_REACTIONS } from "../config/wonder.js";

const SIZE = WARMTH.portrait;
// what tonight will do to it
function stateOf(elf, warm) {
  if (elf.cocoa) return "warm: its cocoa";
  if (warm && holdsItAgainstYou(elf)) return "warm, still hurt";
  if (warm) return elf.chill > 0 ? "warm: gets better" : "warm";
  if (elf.chill + 1 >= WARMTH.leaveAfter) return "will leave";
  if (elf.chill + 1 >= WARMTH.illAfter) return "will fall ill";
  return "will shiver";
}

// Under a sick elf: take a pearl down from the tree to warm it. It gets better at once; the tree has one pearl less (and less light for the others).
function buildPearlGift(elf, then) {
  const gift = Object.assign(document.createElement("span"), { className: "warmth-gift", textContent: "give it a pearl" });
  gift.addEventListener("click", (event) => {
    event.stopPropagation();   // not a tap on the elf itself
    const pearl = pearls.filter((candidate) => candidate.state === "hung").sort((one, other) => other.hungAt - one.hungAt)[0];
    if (!pearl) { gift.textContent = "no pearl left"; return; }
    pearl.state = "given";
    Object.assign(elf, { ill: false, chill: 0, coldPace: 1 });
    gift.replaceWith(Object.assign(document.createElement("span"), { className: "warmth-state", textContent: "a pearl to warm it" }));
    then();
  });
  return gift;
}

// Warm, it faces us and thanks us its own way, gesture after gesture; just left out, it looks at us, hurt; cold, it shivers.
function portraitPose(elf, isWarm, now, hurtSince) {
  if (isWarm && holdsItAgainstYou(elf)) return { pose: "idle", seconds: now, mood: "sulk", facingUs: false };   // warm, but still hurt
  if (isWarm) {
    const gestures = [HELPED_REACTIONS[elf.personality]?.pose, ...(ELF_LOOKS[elf.personality]?.greetings ?? ["wave"])].filter(Boolean);
    const turn = Math.floor((now + elf.phase) / WARMTH.gestureSeconds);
    return { pose: gestures[turn % gestures.length], seconds: (now + elf.phase) % WARMTH.gestureSeconds, mood: "delighted" };
  }
  if (hurtSince !== undefined && now - hurtSince < WARMTH.hurtSeconds) return { pose: "idle", seconds: now, mood: "sad" };
  return { pose: "shiver", seconds: now + elf.phase, mood: "cold" };
}

// The midnight choice: the four elves on the card, as many warm as the light allows. A tap on one gives it the warmth or takes it back.
// Fills the container, keeps the portraits moving while the card is up, and returns who was chosen.
export function buildWarmthChoice(container) {
  const elves = coreElves();
  let places = Math.min(warmPlaces(), elves.length);
  // by default the coldest are warmed first
  const hurtAt = new Map();   // when each one's warmth was taken away
  const cocoaWarm = elves.filter((elf) => elf.cocoa);   // warm anyway: they had their cocoa
  const warm = new Set([...cocoaWarm, ...elves.filter((elf) => !elf.cocoa).sort((one, other) => other.chill - one.chill).slice(0, places)]);
  const free = () => warm.size - cocoaWarm.length;   // the light's places in use
  const heading = document.createElement("p");
  heading.className = "warmth-heading";
  const row = document.createElement("div");
  row.className = "warmth-row";
  const portraits = elves.map((elf) => {
    const button = document.createElement("button");
    button.className = "warmth-elf";
    button.style.setProperty("--elf-colour", ELF_LOOKS[elf.personality]?.colour ?? "var(--warm-glow)");   // each in its own colour, as on its pompom and scarf
    const canvas = createElfCanvas(SIZE.width, SIZE.height);
    const name = Object.assign(document.createElement("span"), { className: "warmth-name", textContent: nameOf(elf), title: traitOf(elf) });
    const state = Object.assign(document.createElement("span"), { className: "warmth-state" });
    button.append(canvas, name, state);
    if (elf.ill) button.append(buildPearlGift(elf, () => { places = Math.min(warmPlaces(), elves.length); while (free() > places) warm.delete([...warm].filter((one) => !one.cocoa).at(-1)); label(); }));
    button.addEventListener("click", () => {
      if (elf.cocoa) return;
      if (warm.has(elf)) { warm.delete(elf); hurtAt.set(elf, performance.now() / 1000); }
      else if (free() < places) warm.add(elf);
      label();
    });
    row.append(button);
    return { elf, button, canvas, state };
  });
  for (const gone of departed) row.append(Object.assign(document.createElement("span"), { className: "warmth-gone", textContent: `${nameOf(gone)} went home` }));
  const label = () => {
    const cold = elves.length - warm.size;
    const needing = elves.length - cocoaWarm.length;
    heading.textContent = cold === 0 ? "Enough light to keep everyone warm tonight." : `Light for ${places} of ${needing}. Who stays out in the cold?`;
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
      const { pose, seconds, mood, facingUs = true } = portraitPose(portrait.elf, warm.has(portrait.elf), time / 1000, hurtAt.get(portrait.elf));
      ELF.facing = facingUs ? 1 : -1;
      drawElf(SIZE.width / 2, SIZE.height * 0.92, pose, seconds, { reaction: portrait.elf.personality, mood, facingUs });
    });
    requestAnimationFrame(animate);
  };
  requestAnimationFrame(animate);
  return () => warm;
}
