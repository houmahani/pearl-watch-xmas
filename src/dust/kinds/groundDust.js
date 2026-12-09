import { WORLD } from "../../config/grid.js";
import { DUST } from "../../config/look.js";
import { pickFrom, randomIn, writeSpeck } from "../writeSpeck.js";

const NEAR_CAMERA_Z = 1.2;   // closer than this, a grain on the ground is out of focus (soft)

// grains that have fallen and lie on the ground: in front, behind and to the sides, thicker around the base
export function placeGroundDust(layout, firstIndex) {
  const { ground } = DUST;
  for (let index = 0; index < ground.count; index++) {
    const z = randomIn(ground.z);
    const nearBase = Math.random() < ground.nearBaseShare;
    const spreadX = nearBase ? ground.baseWidth : ground.x;
    const x = (Math.random() + Math.random() - 1) * spreadX;
    const size = randomIn(ground.size);
    const softness = z > NEAR_CAMERA_Z ? 0.4 : 0.1;
    writeSpeck(layout, firstIndex + index, { position: { x, y: WORLD.bottom + size / 2, z }, size, colour: pickFrom(DUST.colours),
      opacity: randomIn(ground.opacity), softness });
  }
  return ground.count;
}
