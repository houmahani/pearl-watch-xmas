import { clock } from "../main.js";
import { resetBirdMoments } from "../bird/birdMoments.js";
import { resetAllPearlsHung } from "../pearls/allPearlsHung.js";
import { finish as finishRebuild, holdsCloud, isRebuilding, rebuild, releaseCloud } from "../rebuild/rebuild.js";
import { forgetTonightsBreaking } from "../visitor/visitorBelief.js";
import { rebuildTree } from "../tree/rebuildTree.js";
import { chooseFirstPearls, pearls, startingState } from "../pearls/pearls.js";
import { star } from "../star/star.js";
import { finale } from "../crew/finale.js";
import { createElf, crew } from "../crew/crew.js";
import { SETTINGS } from "../config/settings.js";
import { requests } from "../crew/board.js";
import { ladders } from "../crew/ladders.js";
import { evening } from "../evening/eveningClock.js";
import { health } from "./treeHealth.js";
import { game } from "./gameState.js";
import { resetDirector } from "./director.js";
import { resetNightBeats } from "./nightBeats.js";
import { resetMagpies } from "../threats/magpie/magpies.js";
import { resetProjectiles } from "../threats/projectiles/projectiles.js";
import { clearTally } from "./nightTally.js";
import { GAME } from "../config/game.js";
import { restartNights } from "./chapter.js";
import { bringEveryoneBack } from "../warmth/warmth.js";
import { resetToppling } from "../crew/toppleLadder.js";
import { resetMind } from "../threats/magpie/magpieMind.js";
import { resetBonding } from "../bonding/bonding.js";
import { resetBubble } from "../wish/bubble.js";
import { stopEndFireworks } from "../wonders/endFireworks.js";
import { resetCelebration } from "./celebrateTheNight.js";

// A fresh run: the tree whole again, the pearls back in the basket, the star waiting, the afternoon back, the elves home.
export function resetRun() {
  resetBirdMoments();
  resetAllPearlsHung();
  const cloud = holdsCloud();   // after the finale: the tree comes home as the day comes back, not in a blink
  if (!cloud) rebuildTree();
  chooseFirstPearls();
  pearls.forEach((pearl, pearlIndex) => Object.assign(pearl, { state: startingState(pearlIndex), carrier: null, flight: null, offer: null, blownOff: false }));
  Object.assign(star, { state: "waiting", placedAt: -Infinity, offeredBy: null, offeredAt: null, flight: null });
  Object.assign(finale, { elf: null, star: false, episodePeak: 0, quietSince: null });
  requests.length = 0;
  ladders.length = 0;
  bringEveryoneBack();   // the helpers go home, those who left come back
  // each of the four fresh, where it stands, keeping what it has learned
  crew.forEach((elf, index) => { crew[index] = createElf(elf.index, { x: elf.x, y: elf.y, home: elf.home, traits: elf.traits }); });
  restartNights();
  evening.progress = GAME.firstDusk;
  health.value = 1;
  Object.assign(game, { held: 0, nightHeld: 0, combo: 0, bestCombo: 0, failed: false });
  resetDirector();
  resetNightBeats();
  resetMagpies();
  resetProjectiles();
  resetToppling();
  resetMind();
  if (isRebuilding() && !cloud) finishRebuild();
  forgetTonightsBreaking();
  rebuild.landedAt = null;
  resetBonding();
  resetBubble();
  stopEndFireworks();
  resetCelebration();
  clearTally();
  if (cloud) releaseCloud(clock.elapsedTime);   // the elves, fresh, take their parts and pull it home
}
