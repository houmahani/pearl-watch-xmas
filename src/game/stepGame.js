import { sendBirdsAway } from "../bird/bird.js";
import { sendGeeseAway } from "../wonders/geese.js";
import { scatterMagpies } from "../threats/magpie/magpies.js";
import { GAME } from "../config/game.js";
import { EXPERIENCE } from "../config/experience.js";
import { GRID } from "../config/grid.js";
import { EVENING } from "../config/evening.js";
import { initialTree } from "../sand/grid.js";
import { knockAt } from "../sand/knockAt.js";
import { evening } from "../evening/eveningClock.js";
import { triggerGasp } from "../crew/gasp.js";
import { briefTheCrew } from "./briefTheCrew.js";
import { bringPearlsFor, pearlScore, everyPearlStolen } from "../pearls/pearls.js";
import { paceBasketFrom } from "../pearls/pearlJob.js";
import { clock } from "../main.js";
import { game, keepBest } from "./gameState.js";
import { health, stepTreeHealth } from "./treeHealth.js";
import { showOpeningCard, showFallCard, showRecapCard, showWinCard, showLostCard } from "./cards.js";
import { grieveTheNight, keepGrieving } from "./grieveTheNight.js";
import { clearTally, tally } from "./nightTally.js";
import { NIGHTS } from "../data/chapters.js";
import { resetMagpies } from "../threats/magpie/magpies.js";
import { resetProjectiles } from "../threats/projectiles/projectiles.js";
import { isLastNight, run, nightLength } from "./chapter.js";
import { resetRun } from "./resetRun.js";
import { renewTheTree, stepRenewal } from "./renewTheTree.js";
import { delightInTheCloud } from "./delightInTheCloud.js";
import { stepAllPearlsHung } from "../pearls/allPearlsHung.js";
import { stepDirector } from "./director.js";
import { forgetCheckpoint, restoreCheckpoint, saveCheckpoint } from "./checkpoint.js";
import { resetNightBeats, stepNightBeats } from "./nightBeats.js";
import { playSound } from "../sound/sounds.js";
import { spendTheNight } from "../warmth/warmth.js";
import { dealTonight, showDealCard } from "../deal/magpieDeal.js";
import { forgetSome } from "../threats/magpie/magpieMind.js";
import { showTip } from "./tip.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";
import { stepArrival } from "../arrival/arrival.js";
import { startCelebration, stepCelebration, celebrationOver } from "./celebrateTheNight.js";
import { midnightIsDue } from "./midnight.js";
import { teaseStar } from "../star/star.js";
import { resetBirdMoments, stepBirdMoments } from "../bird/birdMoments.js";

const COLLAPSE_RADIUS = 11;  // cells per knock as the tree falls
const startPlaying = () => { game.phase = "playing"; bringPearlsFor(run.nightIndex); paceBasketFrom(clock.elapsedTime); saveCheckpoint(); playSound("bell"); briefTheCrew(clock.elapsedTime); };
if (ADDRESS_OPTIONS.try || ADDRESS_OPTIONS.sound) game.phase = "try";   // otherwise the arrival: no card until the visitor has met the elves (arrival/arrival.js)

// The run: each night lasts nightSeconds, from dusk to midnight, then the next one starts; below the line the tree falls apart and the run is over;
// Christmas Eve held, the star goes up.
export function stepGame(seconds, deltaSeconds) {
  stepTreeHealth(deltaSeconds);
  if (game.phase === "try") return;
  evening.paused = game.phase !== "playing";
  const startOfNight = run.nightIndex === 0 ? GAME.firstDusk : GAME.dusk;
  evening.speed = EVENING.seconds * (1 - startOfNight) / nightLength();   // dusk to midnight in one night
  stepRenewal(seconds);
  if (game.phase === "card" && game.failed) keepGrieving(seconds);   // a lost night: they stay heartbroken under the card
  else if (game.phase === "card") delightInTheCloud(seconds);   // the end's cloud: the elves enjoy it while we play with it
  if (game.phase === "arrival" && stepArrival(seconds)) { game.phase = "card"; showOpeningCard(startPlaying); }
  if (game.phase === "playing") {
    game.held += deltaSeconds;
    game.nightHeld += deltaSeconds;
    stepNightBeats(seconds);   // tonight's moments first: the director fills the quiet between them
    stepBirdMoments(seconds);
    stepAllPearlsHung(seconds);
    stepDirector(seconds);
    if (EXPERIENCE.treeBreaks && health.value < GAME.fallBelow) { game.phase = "falling"; game.fellAt = seconds; triggerGasp(seconds); playSound("collapse"); }
    else if (everyPearlStolen()) loseEveryPearl(seconds);
    else if (midnightIsDue(seconds)) endTheNight(seconds);
  } else if (game.phase === "falling") {
    if (Math.random() < GAME.collapseKnocks * deltaSeconds / GAME.collapseSeconds) knockSomewhere();
    if (seconds - game.fellAt >= GAME.collapseSeconds) {
      game.phase = "card";
      showFallCard(pearlScore(), keepBest(run.nightIndex + 1), () => { resetRun(); restoreCheckpoint(); startPlaying(); });   // tonight again, as it began
    }
  } else if (game.phase === "won" && !game.failed) {
    stepCelebration(seconds);
    if (celebrationOver()) showEndCard();
  } else if (game.phase === "won" && seconds - game.wonAt >= GAME.winCardAfter) showEndCard();
}
// the end of the run: the win card (or the lost one), then a whole new run
function showEndCard() {
  game.phase = "card";
  keepBest(run.nightIndex + 1);
  (game.failed ? showLostCard : showWinCard)(game.finalScore ?? pearlScore(), () => { forgetCheckpoint(); renewTheTree(clock.elapsedTime, () => { resetRun(); startPlaying(); }); });   // the tree rebuilt at night, then the day, then the new night
}

// Midnight: on to the next night (back to dusk), or on Christmas Eve the star goes up and the game is won.
function endTheNight(seconds) {
  game.rush = false;
  scatterMagpies(seconds, { king: true });   // midnight: the thieves leave, all of them
  sendBirdsAway(seconds);   // and nothing else flies over the end
  sendGeeseAway(seconds);
  if (isLastNight()) {
    game.phase = "won";
    game.wonAt = seconds;
    game.finalScore = pearlScore();   // counted now: the burst blows the pearls off the tree
    game.failed = game.finalScore.kept < GAME.starNeeds;
    if (game.failed) { teaseStar(seconds); grieveTheNight(seconds); return; }   // not enough light: the star sputters and dies, no northern lights
    startCelebration(seconds);   // everyone down, one carries the star up, the sky answers, they thank us
    return;
  }
  game.phase = "card";
  run.nudge = 0;
  if (dealTonight()) showDealCard((dealNews) => showRecap([dealNews]));
  else showRecap([]);
}

// every pearl stolen: nothing left to save, the night ends right here, the four heartbroken
function loseEveryPearl(seconds) {
  game.rush = false;
  scatterMagpies(seconds, { king: true });
  sendBirdsAway(seconds);
  sendGeeseAway(seconds);
  Object.assign(game, { phase: "won", wonAt: seconds, finalScore: pearlScore(), failed: true });
  grieveTheNight(seconds);
}

// what happened tonight and who sleeps warm, then the next night, and in the morning the news
function showRecap(news) {
  showRecapCard(tally, pearlScore(), NIGHTS[run.nightIndex + 1].date, (warmOnes) => {
    news.push(...spendTheNight(warmOnes));
    startNextNight();
    news.forEach(showTip);
  });
}

// after the recap: the next night, at dusk, with the sky cleared of last night's thieves
function startNextNight() {
  run.nightIndex += 1;
  game.nightHeld = 0;
  evening.progress = GAME.dusk;
  resetMagpies();
  forgetSome();
  resetProjectiles();
  resetNightBeats();
  clearTally();
  startPlaying();
}

function knockSomewhere() {
  for (let attempt = 0; attempt < 20; attempt++) {
    const column = Math.floor(Math.random() * GRID.width), row = Math.floor(Math.random() * GRID.height);
    if (initialTree.homeMask[row * GRID.width + column] !== 1) continue;
    knockAt(column, row, COLLAPSE_RADIUS);
    return;
  }
}
