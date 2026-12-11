import { ELF } from "../config/elf.js";

export const LADDER_STANCE_X = 4;   // elf units: a climber stands between the rails (drawLadder: rails at −2 and 10)
const RAILS = { back: -2, front: 10 };
const FIRST_RUNG = -6, RUNG_GAP = 9;   // drawLadder's rungs
const HALF_RUNG = RUNG_GAP / 2;

const rungIndex = (y) => (FIRST_RUNG - y) / RUNG_GAP;
const rungAbove = (y) => FIRST_RUNG - RUNG_GAP * Math.max(0, Math.ceil(rungIndex(y)));
const rungBelow = (y) => (rungIndex(y) < 0 ? 0 : FIRST_RUNG - RUNG_GAP * Math.floor(rungIndex(y)));   // the ground under the first rung

// Where hands and feet hold on: climbing, each hand and foot takes the next rung in turn; sliding, hands and feet on the rails; working up there, one hand keeps hold.
export function gripLadder(pose, hip, shoulder) {
  const footAt = (x, y) => ({ x, y: Math.max(y, hip.y + 2) });
  const legReach = (y) => (y - hip.y > ELF.legLength * 0.95 ? y - RUNG_GAP : y);
  if (pose.ladderGrip === "slide") {
    return {
      reach: { front: { at: "ground", x: RAILS.front - 0.5, y: shoulder.y - 4 }, back: { at: "ground", x: RAILS.back + 0.5, y: shoulder.y - 4 } },
      feet: { front: { x: RAILS.front - 1, y: hip.y + ELF.legLength * 0.9 }, back: { x: RAILS.back + 1, y: hip.y + ELF.legLength * 0.9 } },
    };
  }
  const feet = {
    front: footAt(LADDER_STANCE_X + 1.5, legReach(rungBelow(hip.y + 3))),
    back: footAt(LADDER_STANCE_X - 1.5, legReach(rungBelow(hip.y + 3 + HALF_RUNG))),
  };
  const backHand = { at: "ground", x: LADDER_STANCE_X - 2, y: rungAbove(shoulder.y - 2 - HALF_RUNG) };
  if (pose.ladderGrip !== "climb") return { reach: { back: backHand }, feet };
  return { reach: { front: { at: "ground", x: LADDER_STANCE_X + 2, y: rungAbove(shoulder.y - 2) }, back: backHand }, feet };
}
