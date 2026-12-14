import { float, vec2, hash, mix, smoothstep, sin, time, screenUV, color } from "three/tsl";
import { STARS } from "../config/evening.js";
import { eveningLight } from "./eveningLight.js";
import { addSkyWonders } from "../wonders/skyWonders.js";

const SCREEN_ASPECT_GUESS = 1.6;   // squares across for one down, so the star squares stay square on a wide screen

// The sky of the evening: horizon colour low, top colour high.
export const skyColour = mix(eveningLight.skyHorizon, eveningLight.skyTop, smoothstep(float(0.85), float(0.05), screenUV.y));

// Stars: one in a few thousand tiny squares, high in the sky, each a soft point twinkling at its own pace, showing as night falls.
const starSquare = screenUV.mul(vec2(STARS.size, STARS.size / SCREEN_ASPECT_GUESS)).floor();
const starRoll = hash(starSquare.x.add(starSquare.y.mul(4513)));
const inSquare = screenUV.mul(vec2(STARS.size, STARS.size / SCREEN_ASPECT_GUESS)).fract().sub(0.5).length();
const highEnough = smoothstep(float(1 - STARS.from), float(0.1), screenUV.y);
const twinkle = sin(time.mul(STARS.twinkleSpeed).mul(starRoll.mul(900).fract().add(0.5)).add(starRoll.mul(6283))).mul(0.35).add(0.65);
const brightness = starRoll.mul(1 / STARS.density).fract();   // a second roll: some stars brighter than others
export const starLight = float(1).sub(smoothstep(float(0.15), float(0.5), inSquare))
  .mul(starRoll.lessThan(STARS.density).select(float(1), float(0)))
  .mul(highEnough).mul(twinkle).mul(brightness.mul(0.6).add(0.4)).mul(eveningLight.stars);
export const skyWithStars = addSkyWonders(mix(skyColour, color(STARS.colour), starLight));   // and tonight's moon or northern lights
