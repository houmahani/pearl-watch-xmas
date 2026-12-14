import { projectiles } from "./projectiles.js";
import { PROJECTILE_KINDS } from "./projectileKinds.js";
import { drawBits } from "./debris.js";

// Everything in flight, each its own way, then the bits flying from bursts and impacts.
export function drawProjectiles(seconds) {
  for (const projectile of projectiles) PROJECTILE_KINDS[projectile.kindName].draw(projectile, seconds);
  drawBits(seconds);
}
