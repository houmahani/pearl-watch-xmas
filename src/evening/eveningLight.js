import { Color } from "three/webgpu";
import { uniform } from "three/tsl";
import { ELF_NIGHT, EVENING } from "../config/evening.js";
import { elfNight } from "./elfNight.js";
import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { mixHex } from "../helpers/color.js";

const FIRST = EVENING.moments[0];
// what every layer reads from the evening: the sky's two colours and how much light each kind of thing gives
export const eveningLight = {
  skyTop: uniform(new Color(FIRST.skyTop)), skyHorizon: uniform(new Color(FIRST.skyHorizon)),
  glow: uniform(FIRST.glow), dots: uniform(FIRST.dots), stars: uniform(FIRST.stars), dust: uniform(FIRST.dust), shadowLight: uniform(FIRST.shadowLight), wash: uniform(FIRST.wash),
};
const DAY_LINE_WIDTH = ELF.lineWidth;
const NUMBERS = ["glow", "dots", "stars", "dust", "shadowLight", "wash"];

// the two moments around a point of the evening, and how far we are from the first to the second
function findMoments(progress) {
  const nextIndex = Math.max(1, EVENING.moments.findIndex((moment) => moment.at >= progress));
  const before = EVENING.moments[nextIndex - 1], after = EVENING.moments[nextIndex];
  return { before, after, amount: Math.min(1, Math.max(0, (progress - before.at) / (after.at - before.at))) };
}

const applied = { progress: -1, pageSky: "", lineGlow: "" };

// Sets the sky, the light and the elves' ink for this point of the evening (only when it moved: the page's colour costs a style pass).
export function applyEveningLight(progress) {
  if (progress === applied.progress) return;
  applied.progress = progress;
  const { before, after, amount } = findMoments(progress);
  const blend = (key) => mixHex(before[key], after[key], amount);
  eveningLight.skyTop.value.set(blend("skyTop"));
  eveningLight.skyHorizon.value.set(blend("skyHorizon"));
  for (const key of NUMBERS) eveningLight[key].value = before[key] + (after[key] - before[key]) * amount;
  // the elves turn into drawings of light at the lighting-up, quickly
  elfNight.amount = Math.min(1, Math.max(0, (progress - ELF_NIGHT.switchAt) / ELF_NIGHT.switchLength));
  PUPPET_PALETTE.ink = mixHex(blend("ink"), ELF_NIGHT.ink, elfNight.amount);
  PUPPET_PALETTE.paper = mixHex(blend("elfFill"), ELF_NIGHT.fill, elfNight.amount);
  ELF.lineWidth = DAY_LINE_WIDTH * (1 + ELF_NIGHT.lineThicker * elfNight.amount);
  const lineGlow = ELF_NIGHT.lineGlow.replace("A", (ELF_NIGHT.lineGlowAlpha * elfNight.amount).toFixed(2));
  if (lineGlow !== applied.lineGlow) document.getElementById("overlay").style.filter = elfNight.amount > 0 ? `drop-shadow(0 0 ${ELF_NIGHT.lineGlowPixels}px ${lineGlow})` : "";
  applied.lineGlow = lineGlow;
  const pageSky = blend("skyHorizon");
  if (pageSky === applied.pageSky) return;
  applied.pageSky = pageSky;
  document.documentElement.style.setProperty("--sky", pageSky);
  document.documentElement.style.setProperty("--verdict-ink", blend("words"));
}
