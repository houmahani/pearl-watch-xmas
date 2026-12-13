// variations for tests and captures, read from the address (?orbit)
const PARAMETERS = new URLSearchParams(location.search);
export const ADDRESS_OPTIONS = {
  senses: PARAMETERS.has("senses"),   // shows what the elves sense: damage, loose sand, busy and danger trails
  orbit: PARAMETERS.has("orbit"),   // one elf runs round the tree, to check its depth
  bird: PARAMETERS.has("bird"),   // a bird every few seconds, to see it brush the tree
  gust: PARAMETERS.has("gust"),   // a gust of snowy wind every few seconds
  evening: PARAMETERS.has("evening") ? Number(PARAMETERS.get("evening")) : null,   // ?evening=0.8 starts the evening that far in (0 = afternoon, 1 = night)
  eveningSpeed: PARAMETERS.has("eveningSpeed") ? Number(PARAMETERS.get("eveningSpeed")) : 1,   // ?eveningSpeed=10 runs it ten times faster
};
