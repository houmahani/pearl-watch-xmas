import { CREDITS } from "../data/credits.js";

const SEPARATOR = " · ";

// "Made by Houmahani Kane · Website · X · Instagram · LinkedIn", each a link opening in a new tab
export function buildCredits(element) {
  const links = CREDITS.links.filter((link) => link.url).map((link) => Object.assign(document.createElement("a"), { href: link.url, textContent: link.label, target: "_blank", rel: "noopener" }));
  element.replaceChildren(`${CREDITS.madeBy} ${CREDITS.name}`, ...links.flatMap((link) => [SEPARATOR, link]));
  return element;
}

// small in the page's bottom corner, out of the elves' way, and on the end cards (game/cards.js)
buildCredits(document.getElementById("credits"));
document.querySelectorAll(".card-credits").forEach(buildCredits);
