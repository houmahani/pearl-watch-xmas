// The debug tools (panel, status line, "new tree") stay hidden; in dev the D key shows or hides them, in production they are taken out.
const DEBUG_KEY = "d";
const DEBUG_CLASS = "debug";   // on the body: the debug tools show (hidden by default in main.scss, so they never flash while loading)
const DEBUG_SELECTORS = [".lil-gui.root", "#status", "#controls"];

export function hideDebugBehindKey() {
  if (import.meta.env.PROD) { for (const element of document.querySelectorAll(DEBUG_SELECTORS.join(","))) element.remove(); return; }
  addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() !== DEBUG_KEY || event.metaKey || event.ctrlKey || event.target.closest?.("input, textarea")) return;
    document.body.classList.toggle(DEBUG_CLASS);
  });
}
