import { float, vec2, vec3, sin, cos, time, exp, screenUV, color } from "three/tsl";
import { SKY_WASHES } from "../config/look.js";
import { eveningLight } from "../evening/eveningLight.js";

const SCREEN_ASPECT_GUESS = 1.6;

// Big soft watercolour blooms drifting slowly on the day sky, so it is never flat; they fade out as the tree's night glow comes.
export function addSkyWashes(sky) {
  let coloured = sky;
  SKY_WASHES.blooms.forEach((bloom, index) => {
    const pace = time.mul(Math.PI * 2 / bloom.seconds);
    const centre = vec2(bloom.at[0], 1 - bloom.at[1]).add(vec2(sin(pace.add(index * 1.7)), cos(pace.mul(0.8).add(index))).mul(bloom.drift));
    const apart = screenUV.sub(centre).mul(vec2(SCREEN_ASPECT_GUESS, 1)).div(vec2(bloom.size[0] * SCREEN_ASPECT_GUESS, bloom.size[1]));
    const amount = exp(apart.dot(apart).negate()).mul(SKY_WASHES.strength).mul(float(1).sub(eveningLight.glow));
    coloured = coloured.mul(vec3(1).sub(amount)).add(color(bloom.colour).mul(amount));
  });
  return coloured;
}
