// Fades the loader out once the first frames are drawn, then takes it off the page.
export function hideLoader() {
  const loaderElement = document.getElementById("loader");
  if (!loaderElement) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    loaderElement.classList.add("is-done");
    loaderElement.addEventListener("transitionend", () => loaderElement.remove(), { once: true });
  }));
}
