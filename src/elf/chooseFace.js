import { FACES, POSE_FACES, POSE_FACE_WEIGHT } from "../config/elfFaces.js";
import { lerp } from "../helpers/math.js";

const blendFaces = (from, to, amount) => Object.fromEntries([...new Set([...Object.keys(from), ...Object.keys(to)])].map((key) => [key, lerp(from[key] ?? 0, to[key] ?? 0, amount)]));

// The face to draw: the elf's own, coloured by its pose (or a mood asked for), then by surprise (its own gasp face).
export function chooseFace(look, poseName, surprise, moodName, gaspFace = FACES.surprised) {
  const own = FACES[look.face] ?? FACES.neutral;
  const posed = FACES[moodName ?? POSE_FACES[poseName]];
  const face = posed ? blendFaces(own, posed, POSE_FACE_WEIGHT) : { ...own };
  return surprise > 0 ? blendFaces(face, gaspFace, surprise) : face;
}
