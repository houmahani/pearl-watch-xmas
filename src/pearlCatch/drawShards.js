import { SHATTER } from "../config/pearlCatch.js";
import { ELF } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { view } from "../world/view.js";
import { shards } from "./pearlCatch.js";

// The shards of a shattered pearl on the snow, fading.
export function drawShards(seconds) {
  const radius = SHATTER.shardSize * ELF.scale * view.scale;
  for (const shard of shards) {
    context.globalAlpha = Math.max(0, 1 - (seconds - shard.brokeAt) / SHATTER.lifetime);
    context.fillStyle = shard.colour;
    context.beginPath();
    context.arc(shard.x, shard.y, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}
