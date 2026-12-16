// What the elves say when a flock of birds crosses (bird/birdTalk.js): the one who spots it, then the one who goes to fix it, with the grains the GPU counted.
export const BIRD_LINES = {
  spot: ["Ooh, little birds!", "Look, birds!", "Birdies!"],
  fix: (grains, alreadyOnIt) => (alreadyOnIt ? `${grains} grains down! On it!` : `${grains} grains down! I'll fix it.`),
};
