import { BEATS } from "../config/beats.js";
import { currentNight, run, nightLength } from "./chapter.js";
import { game } from "./gameState.js";
import { showTip } from "./tip.js";
import { THREATS } from "../threats/threats.js";
import { launchProjectile } from "../threats/projectiles/projectiles.js";
import { playSound } from "../sound/sounds.js";
import { roomForMagpies } from "./director.js";
import { isQuiet } from "./oneAtATime.js";
import { startFirstSnow } from "../wonders/firstSnow.js";
import { startFrost } from "../wonders/frost.js";
import { startAurora } from "../wonders/aurora.js";
import { startGeese } from "../wonders/geese.js";
import { startGust } from "../weather/gust.js";
import { say } from "../speech/speech.js";
import { coreElves } from "../warmth/warmth.js";

// that elf says it, or any of the four still here
const sayFromOne = (personality, text) => say(coreElves().find((elf) => elf.personality === personality) ?? coreElves()[0], text);
import { startSnowballFight } from "../bonding/snowballFight.js";
import { offerCocoa } from "../bonding/cocoa.js";

const state = { night: -1, fired: new Set(), lastTick: Infinity, rushLaunches: [] };

// What each beat does when its moment comes.
const EVENTS = {
  firstSnow: (seconds) => isQuiet(seconds) && (startFirstSnow(seconds), true),
  frost: (seconds) => isQuiet(seconds) && (startFrost(seconds), true),
  aurora: (seconds) => isQuiet(seconds) && (startAurora(seconds), true),
  geese: (seconds) => isQuiet(seconds) && (startGeese(seconds), true),
  helloTip: (seconds) => isQuiet(seconds) && (sayFromOne("eager", "Psst… hand on me!"), true),
  tickleTip: (seconds) => isQuiet(seconds) && (sayFromOne("clumsy", "No tickling… hee!"), true),
  snowballFight: (seconds) => isQuiet(seconds) && startSnowballFight(seconds) !== false,
  cocoa: (seconds) => isQuiet(seconds) && (offerCocoa(seconds), true),
  gust: (seconds) => { showTip("A gust of wind!"); startGust(seconds, false); },
  storm: (seconds) => { startGust(seconds, true); sayFromOne("perfectionist", "Brrr! A storm!"); },
  icicles: (seconds) => { showTip("Icicles! Tap one before it drops through the tree."); launchProjectile("icicle", seconds, true); },
  wishStar: (seconds) => { if (!isQuiet(seconds)) return false; showTip("A wishing star! Tap it to make a wish."); launchProjectile("wishStar", seconds); },
  // the last stretch: the thieves all come at once, the clock ticks
  midnightRush: (seconds) => {
    showTip("Midnight is near: they all come at once!");
    game.rush = true;
    const kind = currentNight().threats.includes("magpiePair") ? "magpiePair" : "magpie";
    state.rushLaunches = BEATS.rushWaves.map((delay) => ({ at: seconds + delay, kind }));
  },
};

// a moment of tonight is due but waiting for the quiet: the director holds back so it gets its turn
export const beatWaiting = () => (currentNight().beats ?? []).some((beat, index) => game.nightHeld / nightLength() >= beat.at && !state.fired.has(index));

export function resetNightBeats() { Object.assign(state, { night: -1, fired: new Set(), lastTick: Infinity, rushLaunches: [] }); game.rush = false; }

// Each beat of tonight, once, when the night reaches it; in the rush, the waves of thieves and a tick every second to midnight.
export function stepNightBeats(seconds) {
  if (state.night !== run.nightIndex) resetNightBeats(), state.night = run.nightIndex;
  const share = game.nightHeld / nightLength();
  (currentNight().beats ?? []).forEach((beat, index) => {
    if (share < beat.at || state.fired.has(index)) return;
    state.fired.add(index);
    if (beat.tip && !EVENTS[beat.event]) showTip(beat.tip);
    if (EVENTS[beat.event]) { if (EVENTS[beat.event](seconds) === false) state.fired.delete(index); }   // not possible yet: tried again next frame
    else THREATS[beat.event]?.start(seconds, false);   // a threat at its moment
  });
  for (const launch of state.rushLaunches.filter((wave) => seconds >= wave.at && roomForMagpies(wave.kind))) {
    THREATS[launch.kind].start(seconds, false);
    state.rushLaunches.splice(state.rushLaunches.indexOf(launch), 1);
  }
  if (!game.rush) return;
  const left = Math.ceil(nightLength() - game.nightHeld);
  if (left < state.lastTick) { state.lastTick = left; playSound("tick", left <= BEATS.lastTicks); }
}
