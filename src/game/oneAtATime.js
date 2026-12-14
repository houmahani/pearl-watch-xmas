import { ONE_AT_A_TIME } from "../config/oneAtATime.js";
import { magpies } from "../threats/magpie/magpies.js";
import { projectiles } from "../threats/projectiles/projectiles.js";
import { fight } from "../bonding/snowballFight.js";
import { cocoa } from "../bonding/cocoa.js";
import { meeting } from "../bonding/meetTheCrew.js";
import { play } from "../bonding/playWithUs.js";
import { snowball } from "../play/snowball.js";

// One thing at a time: a magpie, something flying, a moment with the elves. Whatever comes next waits for the last to end, and a breath after it.
const state = { lastBusyAt: -Infinity };

export const threatsOn = () => magpies.length > 0 || projectiles.length > 0;
export const momentOn = (seconds) => fight.on || cocoa.state !== "none" || seconds < meeting.until || play.elf !== null || snowball.flying !== null;
export const somethingOn = (seconds) => threatsOn() || momentOn(seconds);

// called every frame: remembers when something last went on
export function stepOneAtATime(seconds) { if (somethingOn(seconds)) state.lastBusyAt = seconds; }
// nothing on, and a breath since the last thing ended
export const isQuiet = (seconds) => !somethingOn(seconds) && seconds - state.lastBusyAt >= ONE_AT_A_TIME.breathSeconds;
export const resetOneAtATime = () => { state.lastBusyAt = -Infinity; };
