import { GAME } from "../config/game.js";
import { currentNight } from "./chapter.js";

const banner = document.getElementById("night-banner");
let hideTimer = null;

// The new night's date and name, over the scene for a moment, while the play goes on.
export function showNightBanner() {
  const night = currentNight();
  banner.querySelector(".banner-date").textContent = `${night.date} December`;
  banner.querySelector(".banner-title").textContent = night.title;
  banner.classList.add("shown");
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => banner.classList.remove("shown"), GAME.bannerSeconds * 1000);
}
