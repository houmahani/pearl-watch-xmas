const FRONT_TILT_SHARE = 0.25;   // a lean seen from the front tips sideways: keep only a little of it

// Any pose turned to face us, for when an elf is dealing with the visitor: head and body seen from the front.
export function turnToUs(pose) {
  if (pose.lying) return;
  pose.facingUs = true;
  pose.bodyTilt *= FRONT_TILT_SHARE;
  pose.headTilt *= FRONT_TILT_SHARE;
}
