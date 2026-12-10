// variations for tests and captures, read from the address (?orbit)
const PARAMETERS = new URLSearchParams(location.search);
export const ADDRESS_OPTIONS = {
  orbit: PARAMETERS.has("orbit"),   // one elf runs round the tree, to check its depth
};
