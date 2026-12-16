import { ELF, PUPPET_PALETTE } from "../config/elf.js";
import { context } from "../draw/overlay.js";
import { resetStrokeSeed } from "../draw/ink.js";
import { computePose } from "./poses.js";
import { drawBody } from "./drawBody.js";
import { drawLadder, drawPebble } from "./drawProps.js";
import { applyGasp, gaspOf } from "./gasp.js";
import { applyManner } from "./applyManner.js";
import { chooseFace } from "./chooseFace.js";
import { turnToUs } from "./turnToUs.js";
import { applyEmotion } from "./applyEmotion.js";
import { DEFAULT_LOOK, ELF_LOOKS } from "../config/elfLooks.js";

const lyingShift = () => (ELF.legLength + ELF.bodyHeight) / 2;   // elf units: a lying elf is centred where its feet would stand
const UNPACED_POSES = new Set(["tossUp", "trip"]);   // their seconds count from the start of the move

// One elf at its feet's place on screen, playing a pose in its own manner, with its own face.
export function drawElf(groundX, groundY, poseName, seconds, scene = {}) {
  const look = ELF_LOOKS[scene.reaction] ?? DEFAULT_LOOK;
  const pacedSeconds = UNPACED_POSES.has(poseName) ? seconds : seconds * look.manner.pace;
  const pose = computePose(poseName, pacedSeconds, scene);
  applyManner(pose, poseName, pacedSeconds, look.manner);
  const surprise = scene.surprise ?? 0;
  groundY -= applyGasp(pose, scene.reaction, surprise) * ELF.scale;
  if (scene.facingUs) turnToUs(pose);
  if (scene.emotion) applyEmotion(pose, scene.emotion, pacedSeconds);
  const face = { ...chooseFace(look, poseName, surprise, scene.mood, gaspOf(scene.reaction).face), ...pose.face };
  if (scene.climbHeight !== undefined) pose.climbHeight = scene.climbHeight;
  if (scene.prop !== undefined) pose.prop = scene.prop;
  if (scene.bowl) pose.bowl = { ...scene.bowl, seconds: pacedSeconds };
  const unit = ELF;
  resetStrokeSeed();

  context.save();
  context.translate(groundX, groundY);
  context.scale(unit.scale * unit.facing, unit.scale);
  context.strokeStyle = PUPPET_PALETTE.ink;
  context.globalAlpha = look.inkAlpha ?? 1;
  context.lineCap = "round";
  context.lineJoin = "round";

  if ((pose.prop === "ladder" || scene.ladderHeight) && !scene.ladderStandsAlone) drawLadder(scene.ladderHeight ?? 80);   // a shared ladder is drawn on its own
  // on its ladder: climbing it, or working up there with a brush in hand
  const onLadder = pose.prop === "ladder" || (scene.ladderHeight !== undefined && pose.climbHeight > 0);
  const climbOffset = onLadder ? -pose.climbHeight - 4 : 0;

  if (pose.pebbleX !== undefined && !scene.noPebble) drawPebble(pose.pebbleX);
  // shadow on the ground
  if (!onLadder) {
    const shadowLength = pose.lying ? 24 : 8;
    context.fillStyle = PUPPET_PALETTE.shadow;
    context.beginPath();
    context.ellipse(0, 0.5, shadowLength, 2.2, 0, 0, Math.PI * 2);
    context.fill();
  }
  // lying down: centred on its feet's spot, lifted by half the body width, then turned onto its back
  if (pose.lying) {
    context.translate(lyingShift(), -unit.bodyWidth / 2 - 1);
    context.rotate(-Math.PI / 2);
  }

  drawBody(pose, look, face, { onLadder, climbOffset, seconds: pacedSeconds, gaze: scene.gaze ?? { x: 0, y: 0 }, surprise });
  context.restore();
}
