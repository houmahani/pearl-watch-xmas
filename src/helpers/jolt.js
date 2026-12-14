// The whole page jolts for a moment, as if something hit the glass.
export function jolt(seconds) {
  document.body.style.setProperty("--jolt-seconds", `${seconds}s`);
  document.body.classList.remove("jolt");
  void document.body.offsetWidth;   // restart the animation
  document.body.classList.add("jolt");
  setTimeout(() => document.body.classList.remove("jolt"), seconds * 1000);
}
