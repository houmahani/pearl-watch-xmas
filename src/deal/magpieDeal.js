import { DEAL } from "../config/deal.js";
import { pearls } from "../pearls/pearls.js";
import { run } from "../game/chapter.js";
import { showChoiceCard } from "../game/cards.js";
import { noteBreakEvidence } from "../visitor/visitorBelief.js";

// The magpies are clever enough to bargain: a pearl tonight, a quiet night tomorrow. The elves see who you deal with.
export const dealTonight = () => DEAL.afterNights.includes(run.nightIndex) && pearls.some((pearl) => pearl.state === "hung");

// then(line): what to say the next morning.
export function showDealCard(then) {
  showChoiceCard({
    kicker: "A note in magpie scrawl",
    title: "One pearl, and we leave you be",
    line: "Give us a pearl tonight. Tomorrow night, we stay away. Mostly.",
    postcard: { top: "MAGPIES", bottom: "SINCERELY" },
    choices: [
      { label: "Give them a pearl", pick: () => { acceptDeal(); then("The magpies keep their word… mostly. The elves saw you deal with them."); } },
      { label: "Never", pick: () => { run.nudge = DEAL.spite; then("The magpies are furious. They're coming in numbers."); } },
    ],
  });
}

function acceptDeal() {
  const pearl = pearls.filter((candidate) => candidate.state === "hung").sort((one, other) => one.spot.y - other.spot.y)[0];   // they want the highest
  if (pearl) pearl.state = "lost";
  run.nudge = DEAL.truce;
  noteBreakEvidence(DEAL.elvesSawWorth);
}
