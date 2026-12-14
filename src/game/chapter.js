import { GAME } from "../config/game.js";
import { NIGHTS } from "../data/chapters.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";

// Which night the run is on (index in NIGHTS); ?chapter=3 starts on the third.
const FIRST_NIGHT = Math.min(NIGHTS.length, Math.max(1, ADDRESS_OPTIONS.chapter ?? 1)) - 1;
// nudge: pressure added to tonight by a deal with the magpies (or a refusal)
// how long tonight lasts: a bonding night is longer, to spend time with the elves
export const nightLength = () => currentNight().seconds ?? GAME.nightSeconds;
export const run = { nightIndex: FIRST_NIGHT, nudge: 0 };
export const currentNight = () => NIGHTS[run.nightIndex];
export const isLastNight = () => run.nightIndex === NIGHTS.length - 1;
export const restartNights = () => { run.nightIndex = FIRST_NIGHT; run.nudge = 0; };
