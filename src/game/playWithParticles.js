
// "Play with the particles": the card goes, the burst cloud is the visitor's to stir as long as it likes; a small "Play again" waits at the bottom.
export function playWithParticles(then) {
  const button = Object.assign(document.createElement("button"), { className: "card-choice particle-exit", textContent: "Play again" });
  button.addEventListener("click", () => { button.remove(); then(); });
  document.body.append(button);
}
