import { PROJECTILES } from "../../config/projectiles.js";
import { cellToScreen } from "../../world/screenMapping.js";
import { triggerGasp } from "../../crew/gasp.js";
import { loseStreak } from "../../game/streak.js";
import { countTonight } from "../../game/nightTally.js";
import { warnTheCrew } from "../magpie/warnTheCrew.js";
import { PROJECTILE_KINDS } from "./projectileKinds.js";
import { bounceOffBubble, isShielded } from "../../wish/bubble.js";
import { playSound } from "../../sound/sounds.js";

// Everything flying at the tree right now. Each kind (kinds/) says where it starts, where it aims, what it does on impact and how it is drawn.
export const projectiles = [];

export function launchProjectile(kindName, seconds, teach = false) {
  const kind = PROJECTILE_KINDS[kindName], setting = PROJECTILES[kindName];
  const { from, target } = kind.aim();
  const projectile = { kindName, from, target, startedAt: seconds, flySeconds: setting.flySeconds * (teach ? PROJECTILES.teachSlower : 1), x: from.x, y: from.y, ...kind.extra?.(seconds) };
  projectiles.push(projectile);
  playSound(kind.sounds.launch);
  if (!kind.harmless) warnTheCrew(cellToScreen(target.x, target.y), seconds, projectile.flySeconds);
}

// how far along its flight (0 to 1), after any wait (an icicle grows before it falls)
export const flightShare = (projectile, seconds) => Math.max(0, (seconds - projectile.startedAt - (projectile.waitSeconds ?? 0)) / projectile.flySeconds);

export function stepProjectiles(seconds) {
  for (let index = projectiles.length - 1; index >= 0; index--) {
    const projectile = projectiles[index], setting = PROJECTILES[projectile.kindName];
    const share = Math.min(1, flightShare(projectile, seconds));
    const to = cellToScreen(projectile.target.x, projectile.target.y);
    projectile.x = projectile.from.x + (to.x - projectile.from.x) * share;
    projectile.y = projectile.from.y + (to.y - projectile.from.y) * share - Math.sin(share * Math.PI) * setting.arc;
    if (share < 1) continue;
    const kind = PROJECTILE_KINDS[projectile.kindName];
    projectiles.splice(index, 1);
    if (kind.harmless) continue;   // a wishing star just passes
    if (isShielded(seconds)) { kind.burst(projectile, seconds); bounceOffBubble(projectile.x, projectile.y, seconds); continue; }   // the bubble holds
    kind.hit(projectile, seconds);
    playSound(kind.sounds.hit);
    triggerGasp(seconds);
    loseStreak();
    countTonight(`${projectile.kindName}Hit`);
  }
}

export const projectileAt = (x, y) => projectiles.find((projectile) => Math.hypot(projectile.x - x, projectile.y - y) < PROJECTILES[projectile.kindName].tapRadius);

// Tapped: it bursts where it is (its own way), harmlessly.
export function burstProjectile(projectile, seconds) {
  projectiles.splice(projectiles.indexOf(projectile), 1);
  PROJECTILE_KINDS[projectile.kindName].burst(projectile, seconds);
  playSound(PROJECTILE_KINDS[projectile.kindName].sounds.burst);
  countTonight(`${projectile.kindName}Stopped`);
}
export const resetProjectiles = () => { projectiles.length = 0; };
if (import.meta.env.DEV) window.projectiles = projectiles;   // debug: what is flying at the tree
