// variations for tests and captures, read from the address (?orbit); dev only, a production build ignores them
const PARAMETERS = new URLSearchParams(import.meta.env.DEV ? location.search : "");
export const ADDRESS_OPTIONS = {
  senses: PARAMETERS.has("senses"),   // shows what the elves sense: damage, loose sand, busy and danger trails
  orbit: PARAMETERS.has("orbit"),   // one elf runs round the tree, to check its depth
  bird: PARAMETERS.has("bird"),   // a bird every few seconds, to see it brush the tree
  gust: PARAMETERS.has("gust"),   // a gust of snowy wind every few seconds
  storm: PARAMETERS.has("storm"),   // every gust a snowstorm, every few seconds
  pearlsUp: PARAMETERS.has("pearlsUp"),   // every pearl already hangs (to see the star go up)
  try: PARAMETERS.has("try"),   // ?try: no game, a button per event to try each on its own
  sound: PARAMETERS.has("sound"),   // ?sound: no game, a button per sound to hear each on its own
  chapter: PARAMETERS.has("chapter") ? Number(PARAMETERS.get("chapter")) : null,   // ?chapter=3 plays that night of the advent
  invite: PARAMETERS.has("invite"),   // an elf tosses a pearl up to the visitor every few seconds
  naughty: PARAMETERS.has("naughty"),   // the elves start sure the visitor is a breaker (to see the snowball)
  shake: PARAMETERS.has("shake"),   // the snow globe shaken hard every few seconds
  evening: PARAMETERS.has("evening") ? Number(PARAMETERS.get("evening")) : null,   // ?evening=0.8 starts the evening that far in (0 = afternoon, 1 = night)
  eveningSpeed: PARAMETERS.has("eveningSpeed") ? Number(PARAMETERS.get("eveningSpeed")) : 1,   // ?eveningSpeed=10 runs it ten times faster
};
