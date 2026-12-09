import { SHAPE } from "../config/shapes.js";

// the star / tree buttons: the current shape is marked; the other reloads the page with that shape
const shapeButtons = document.querySelectorAll("[data-shape]");
for (const button of shapeButtons) {
  const isCurrent = button.dataset.shape === SHAPE.name;
  button.setAttribute("aria-pressed", String(isCurrent));
  button.addEventListener("click", () => {
    if (isCurrent) return;
    const address = new URL(location.href);
    address.searchParams.set("shape", button.dataset.shape);
    location.href = address.href;
  });
}
document.getElementById("rebuild").textContent = `new ${SHAPE.name}`;
