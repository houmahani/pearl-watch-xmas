import { PERSONALITIES } from "../crew/personalities.js";
import { TRAIT_LABELS, WEIGHT_LABELS } from "../data/characters.js";
import { CHARACTERS_PAGE } from "../config/charactersPage.js";

const PERCENT = 100;

// The character's numbers as bars: its traits (0 → full), and what it likes (right) or avoids (left) when choosing a gap.
export function drawTraits(listElement, personality) {
  const traits = PERSONALITIES[personality];
  const traitRows = Object.entries(TRAIT_LABELS).map(([key, label]) => {
    const [low, high] = CHARACTERS_PAGE.traitRanges[key];
    const share = Math.min(1, Math.max(0, (traits[key] - low) / (high - low)));
    return row(label, traits[key], `<span class="bar" style="width:${share * PERCENT}%"></span>`);
  });
  const weightRows = Object.entries(WEIGHT_LABELS).map(([key, label]) => {
    const value = traits.weights[key] ?? 0;
    const share = Math.min(1, Math.abs(value) / CHARACTERS_PAGE.weightRange) / 2;
    const side = value >= 0 ? `left:50%` : `right:50%`;
    return row(label, value, `<span class="bar ${value >= 0 ? "likes" : "avoids"}" style="${side};width:${share * PERCENT}%"></span>`, "two-sided");
  });
  listElement.innerHTML = `<h4>Traits</h4>${traitRows.join("")}<h4>Choosing a gap <small>avoids ← → likes</small></h4>${weightRows.join("")}`;
}
function row(label, value, bar, kind = "") {
  return `<div class="trait"><span class="label">${label}</span><span class="track ${kind}">${bar}</span><span class="value">${Number(value).toFixed(2)}</span></div>`;
}
