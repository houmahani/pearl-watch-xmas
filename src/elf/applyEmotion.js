import { EMOTIONS } from "../config/elfEmotions.js";
import { FACES } from "../config/elfFaces.js";
import { toRadians } from "../helpers/math.js";

const GIGGLE_RATE = 12;   // shakes per second

// An emotion layered on top of any pose: the body keeps doing what it does, the head turns to us with the emotion's face and marks.
export function applyEmotion(pose, emotionName, seconds) {
  const emotion = EMOTIONS[emotionName];
  if (!emotion || pose.facingUs) return;
  const giggle = emotion.giggles ? Math.abs(Math.sin(seconds * GIGGLE_RATE)) : 0;
  pose.headFacingUs = true;
  pose.headTilt += toRadians(emotion.headTilt + giggle * 4);
  pose.face = { ...pose.face, ...FACES[emotion.face] };
  pose.marks = { ...pose.marks, ...emotion.marks };
  if (emotion.giggles) pose.marks.clapAt = { at: "mouth", x: 3, y: -1.5, strength: giggle };
}
