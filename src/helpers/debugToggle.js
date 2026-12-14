// The debug tools (panel, status line, "new tree") stay hidden; the D key shows or hides them.
const DEBUG_KEY = "d";
const DEBUG_SELECTORS = [".lil-gui.root", "#status", "#controls"];

export function hideDebugBehindKey() {
  let shown = false;
  const apply = () => { for (const element of document.querySelectorAll(DEBUG_SELECTORS.join(","))) element.style.display = shown ? "" : "none"; };
  apply();
  addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() !== DEBUG_KEY || event.metaKey || event.ctrlKey || event.target.closest?.("input, textarea")) return;
    shown = !shown;
    apply();
  });
}
