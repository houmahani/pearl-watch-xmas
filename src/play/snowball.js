import { PLAY } from "../config/play.js";
import { ELF } from "../config/elf.js";
import { crew } from "../crew/crew.js";
import { elfScale } from "../crew/updateElf.js";
import { pointer } from "../input/drag.js";
import { belief } from "../visitor/visitorBelief.js";
import { marvel } from "../wonder/marvel.js";
import { canPlay } from "./canPlay.js";
import { jolt } from "../helpers/jolt.js";
import { playSound } from "../sound/sounds.js";
import { game } from "../game/gameState.js";

const BALL = PLAY.snowball;
const RELEASE = 0.35;   // seconds into the throw when it leaves the hands
// the snowball in the air (from the elf's hands towards the glass), and the splats melting on the glass
export const snowball = { flying: null, splats: [], readyAt: 0 };

// A naughty visitor gets a snowball now and then: an elf on the ground turns to us and throws it at the glass, where the hand is.
export function stepSnowball(seconds, deltaSeconds) {
  snowball.splats = snowball.splats.filter((splat) => seconds - splat.at < BALL.meltSeconds);
  if (snowball.flying) {
    const ball = snowball.flying;
    if (seconds - ball.start >= BALL.flySeconds) {
      snowball.splats.push({ x: ball.toX, y: ball.toY, at: seconds, seed: Math.random() * 100 });
      jolt(BALL.shakeSeconds);
      playSound("splat");
      snowball.flying = null;
      marvel(ball.by, seconds, { pose: "laugh", duration: BALL.laughSeconds, facingUs: true });
    }
    return;
  }
  if (game.phase === "arrival" || game.phase === "card") return;   // not in the first seconds: the rescue is the answer then
  if (!belief.label.includes("breaker") || seconds < snowball.readyAt || Math.random() > BALL.chance * deltaSeconds) return;
  const throwers = crew.filter((elf) => canPlay(elf, seconds));
  const elf = throwers[Math.floor(Math.random() * throwers.length)];
  if (!elf) return;
  snowball.readyAt = seconds + BALL.cooldown;
  throwAtTheGlass(elf, seconds, pointer.screen);
}

// An elf turns to us and throws a snowball at the glass (at the target, or somewhere in the middle).
export function throwAtTheGlass(elf, seconds, target = null) {
  const scale = elfScale(elf);
  const at = target ?? { x: innerWidth * (0.3 + Math.random() * 0.4), y: innerHeight * (0.3 + Math.random() * 0.3) };
  snowball.flying = { by: elf, start: seconds + RELEASE, fromX: elf.x, fromY: elf.y - (ELF.legLength + ELF.bodyHeight + ELF.armLength) * scale, toX: at.x, toY: at.y };
  marvel(elf, seconds, { pose: "tossUp", duration: RELEASE + BALL.flySeconds, facingUs: true, scene: { release: RELEASE } });
  setTimeout(() => playSound("whoosh"), RELEASE * 1000);
}
if (import.meta.env.DEV) window.bonding = { snowball, throwAtTheGlass };   // debug: a snowball at the glass
