import { poseAdmire } from "./poses/admire.js";
import { poseAngry } from "./poses/angry.js";
import { poseBlowKiss } from "./poses/blowKiss.js";
import { poseBow } from "./poses/bow.js";
import { poseBrace } from "./poses/brace.js";
import { poseChat } from "./poses/chat.js";
import { poseClap } from "./poses/clap.js";
import { poseClimb } from "./poses/climb.js";
import { poseCry } from "./poses/cry.js";
import { poseDance } from "./poses/dance.js";
import { poseFacepalm } from "./poses/facepalm.js";
import { poseFright } from "./poses/fright.js";
import { poseLaugh } from "./poses/laugh.js";
import { poseLookout } from "./poses/lookout.js";
import { poseLie } from "./poses/lie.js";
import { poseNap } from "./poses/nap.js";
import { posePeekaboo } from "./poses/peekaboo.js";
import { posePickUp } from "./poses/pickUp.js";
import { posePoint } from "./poses/point.js";
import { posePuzzled } from "./poses/puzzled.js";
import { poseRun } from "./poses/run.js";
import { poseCatchSand } from "./poses/catchSand.js";
import { poseSalute } from "./poses/salute.js";
import { poseShiver } from "./poses/shiver.js";
import { poseShoo } from "./poses/shoo.js";
import { poseShrug } from "./poses/shrug.js";
import { poseSleep } from "./poses/sleep.js";
import { poseSlide } from "./poses/slide.js";
import { poseSneeze } from "./poses/sneeze.js";
import { poseStare } from "./poses/stare.js";
import { poseStretch } from "./poses/stretch.js";
import { poseSweep } from "./poses/sweep.js";
import { poseThink } from "./poses/think.js";
import { poseTiptoe } from "./poses/tiptoe.js";
import { poseTrip } from "./poses/trip.js";
import { poseYawn } from "./poses/yawn.js";

const CLAPS_PER_SECOND = { clap: 2.2, slowClap: 0.8 };

// The poses with a face, hands that reach and little marks, one file each in poses/.
export const STORY_POSES = {
  admire: poseAdmire, angry: poseAngry, blowKiss: poseBlowKiss, catchSand: poseCatchSand, bow: poseBow, brace: poseBrace, chat: poseChat, climb: poseClimb, cry: poseCry, dance: poseDance, facepalm: poseFacepalm, fright: poseFright, laugh: poseLaugh, lookout: poseLookout, lie: poseLie, nap: poseNap, peekaboo: posePeekaboo, pickUp: posePickUp, point: posePoint, puzzled: posePuzzled, run: poseRun, salute: poseSalute, shiver: poseShiver, shoo: poseShoo, shrug: poseShrug, sleep: poseSleep, slide: poseSlide, sneeze: poseSneeze, stare: poseStare, stretch: poseStretch, sweep: poseSweep, think: poseThink, tiptoe: poseTiptoe, trip: poseTrip, yawn: poseYawn,
  clap: (pose, seconds) => poseClap(pose, seconds, CLAPS_PER_SECOND.clap),
  slowClap: (pose, seconds) => poseClap(pose, seconds, CLAPS_PER_SECOND.slowClap),
};
