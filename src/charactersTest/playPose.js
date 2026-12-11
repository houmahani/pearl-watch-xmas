import { drawElf } from "../elf/drawElf.js";
import { CHARACTERS_PAGE } from "../config/charactersPage.js";
import { gaspEnvelope } from "../elf/gasp.js";

const CLIMB_RANGE = 6;   // elf units the climbing elf goes up and down its ladder (kept low so it stays on the card)
const CLIMB_POSES = new Set(["climb", "slide"]);

// One elf playing a pose, with its ladder or brush when the pose needs one.
export function playPose(groundX, groundY, poseName, seconds, scene = {}) {
  if (poseName === "gasp") {
    // startled again and again: a sudden gasp that fades back to rest
    const sinceStartle = seconds % CHARACTERS_PAGE.gaspEverySeconds;
    drawElf(groundX, groundY, "idle", seconds, { ...scene, surprise: gaspEnvelope(sinceStartle) });
  } else if (CLIMB_POSES.has(poseName)) {
    const climbHeight = CLIMB_RANGE * (1 + Math.sin(seconds * 0.8));
    drawElf(groundX, groundY, poseName, seconds, { ...scene, climbHeight, ladderHeight: CHARACTERS_PAGE.ladderHeight, prop: "ladder" });
  } else if (poseName === "paint") {
    drawElf(groundX, groundY, poseName, seconds, { ...scene, prop: "brush" });
  } else drawElf(groundX, groundY, poseName, seconds, scene);
}
// which signature pose a card plays now
export function signaturePoseAt(character, seconds) {
  const index = Math.floor(seconds / CHARACTERS_PAGE.poseSeconds) % character.signature.length;
  return character.signature[index];
}
