// variations for tests and captures, read from the address (?orbit)
const PARAMETERS = new URLSearchParams(location.search);
export const ADDRESS_OPTIONS = {
  senses: PARAMETERS.has("senses"),   // shows what the elves sense: damage, loose sand, busy and danger trails
  orbit: PARAMETERS.has("orbit"),   // one elf runs round the tree, to check its depth
};
