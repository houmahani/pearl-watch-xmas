import { GLOBE } from "../config/globe.js";
import { ADDRESS_OPTIONS } from "../helpers/addressOptions.js";
import { startTremor } from "./tremor.js";

// Feels the visitor shaking the snow globe: the window dragged back and forth, the phone shaken, or the window resized (a small tremble).
const windowMove = { x: screenX, y: screenY, direction: { x: 0, y: 0 }, reversals: [], fastest: 0 };
const phone = { jolts: [], last: null, strongest: 0 };
const resizing = { lastAt: -Infinity, pending: false };
let nextTestAt = GLOBE.testEvery;

addEventListener("resize", () => { resizing.pending = true; resizing.lastAt = performance.now() / 1000; });
addEventListener("devicemotion", (event) => {
  const acceleration = event.accelerationIncludingGravity;
  if (!acceleration) return;
  const now = performance.now() / 1000;
  if (phone.last) {
    const change = Math.hypot(acceleration.x - phone.last.x, acceleration.y - phone.last.y, acceleration.z - phone.last.z);
    if (change > GLOBE.phone.jolt) { phone.jolts.push(now); phone.strongest = Math.max(phone.strongest, change); }
  }
  phone.last = { x: acceleration.x, y: acceleration.y, z: acceleration.z };
});
// iPhones only let the page feel the motion once the visitor has tapped it: a touch's end counts as a tap, its start does not; asked again until it is granted
const MOTION_ASKING_EVENTS = ["touchend", "click"];
function askForMotion() {
  if (typeof DeviceMotionEvent === "undefined" || !DeviceMotionEvent.requestPermission) return stopAskingForMotion();
  DeviceMotionEvent.requestPermission().then((answer) => { if (answer === "granted") stopAskingForMotion(); }).catch(() => {});
}
function stopAskingForMotion() { for (const name of MOTION_ASKING_EVENTS) removeEventListener(name, askForMotion); }
for (const name of MOTION_ASKING_EVENTS) addEventListener(name, askForMotion);

export function feelShake(seconds, deltaSeconds) {
  const now = performance.now() / 1000;
  feelWindow(now, deltaSeconds, seconds);
  phone.jolts = phone.jolts.filter((at) => now - at < GLOBE.phone.within);
  if (phone.jolts.length >= GLOBE.phone.jolts) {
    startTremor(seconds, Math.min(1, phone.strongest / (GLOBE.phone.jolt * 2.5)));
    phone.jolts = []; phone.strongest = 0;
  }
  if (resizing.pending && now - resizing.lastAt > GLOBE.resizeQuiet) { resizing.pending = false; startTremor(seconds, GLOBE.resize); }
  if (ADDRESS_OPTIONS.shake && seconds > nextTestAt) { nextTestAt = seconds + GLOBE.testEvery; startTremor(seconds, 1); }
}

// a shake is the window moved fast, changing direction again and again
function feelWindow(now, deltaSeconds, seconds) {
  const movedX = screenX - windowMove.x, movedY = screenY - windowMove.y;
  windowMove.x = screenX; windowMove.y = screenY;
  const speed = Math.hypot(movedX, movedY) / Math.max(deltaSeconds, 0.001);
  if (speed > GLOBE.window.speed) {
    for (const [axis, moved] of [["x", movedX], ["y", movedY]]) {
      const direction = Math.sign(moved);
      if (direction && windowMove.direction[axis] && direction !== windowMove.direction[axis]) windowMove.reversals.push(now);
      if (direction) windowMove.direction[axis] = direction;
    }
    windowMove.fastest = Math.max(windowMove.fastest, speed);
  }
  windowMove.reversals = windowMove.reversals.filter((at) => now - at < GLOBE.window.within);
  if (windowMove.reversals.length < GLOBE.window.reversals) return;
  startTremor(seconds, Math.min(1, windowMove.fastest / (GLOBE.window.speed * 3)));
  windowMove.reversals = []; windowMove.fastest = 0;
}
