import { VISITOR } from "../config/visitor.js";
import { lerp } from "../helpers/math.js";
import { kindness, relentlessness } from "./visitorBelief.js";

// How wary the crew is of the hand, from what it believes: 1 as before, lower with a helper, higher with a breaker.
export const wariness = () => lerp(VISITOR.waryWithBreaker, VISITOR.waryWithHelper, kindness()) + relentlessness() * VISITOR.waryFromRelentless;

export const guardAfter = () => VISITOR.guardAfter / wariness();
export const guardRelease = () => VISITOR.guardRelease / wariness();
export const guardsWanted = () => (wariness() > VISITOR.secondGuardAbove ? 2 : 1);
export const noticeDistance = () => VISITOR.noticeDistance * wariness();
export const shooDistance = () => VISITOR.shooDistance * wariness();
export const staresAtTheHand = () => wariness() > VISITOR.stareAbove;
