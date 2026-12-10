import { leaveMark } from "../senses/trailMarks.js";
import { crew } from "./crew.js";
import { CREW_STATE_BUSY } from "./claims.js";

// Every elf at work leaves a "busy" trail on the spot it is repairing, for the others to sense.
export function leaveCrewMarks(deltaSeconds) {
  for (const elf of crew) if (CREW_STATE_BUSY.has(elf.task) && elf.hole) leaveMark(elf.hole.x, elf.hole.y, "busy", deltaSeconds);
}
