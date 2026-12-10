// variations for tests and captures, read from the address (?shape=tree)
const PARAMETERS = new URLSearchParams(location.search);
export const ADDRESS_OPTIONS = {
  shape: PARAMETERS.get("shape") === "star" ? "star" : "tree",   // the tree by default
  orbit: PARAMETERS.has("orbit"),   // one elf runs round the tree, to check its depth
};
