// What sets each elf apart: the same body, its own resting face (config/elfFaces.js), hat, one small touch and its manner.
// colour: its own colour, on its pompom day and night and on its scarf (one of the night's fairy lights), so the four are told apart at a glance; hatLength: × ELF.hatHeight; hatLift: the tip stands straighter (+) or leans back more (−); touch: freckles, scarf, glasses or patch
// manner, on top of every pose: pace (× the pose's speed), lean (degrees, + forward), headTilt (degrees, + head held back, − hanging forward),
// bounce (elf units of spring in the step), stride (× the walk's leg swing), arms (swing, dangle, checklist or balance), wobble (degrees of sway)
export const ELF_LOOKS = {
  eager: {
    colour: "#FFD88E",
    face: "bright", hatLength: 1, hatLift: 0.45, touch: "freckles", greetings: ["wave", "peekaboo"], grief: "angry",
    manner: { pace: 1.25, lean: 6, headTilt: 4, bounce: 1.4, stride: 1.3, arms: "swing", wobble: 0 },
  },
  sleepy: {
    colour: "#A8E6A0",   // moss green: it stands out from the others in the burst
    face: "drowsy", hatLength: 1.1, hatLift: -0.8, touch: "scarf", greetings: ["peekaboo", "wave"], grief: "cry",
    manner: { pace: 0.7, lean: -3, headTilt: -16, bounce: 0, stride: 0.55, arms: "dangle", wobble: 0 },
  },
  perfectionist: {
    colour: "#8FE0F2",
    face: "focused", hatLength: 0.9, hatLift: 0.2, touch: "glasses", greetings: ["wave", "bow"], grief: "angry",   // no salute: it could read the wrong way
    manner: { pace: 0.9, lean: -2, headTilt: -6, bounce: 0.2, stride: 0.75, arms: null, wobble: 0 },   // no checklist in hand any more
  },
  clumsy: {
    colour: "#D3A4F6",
    face: "sweet", hatLength: 1, hatLift: -0.3, touch: "patch", greetings: ["blowKiss", "wave"], grief: "cry",
    manner: { pace: 1.05, lean: 3, headTilt: -5, bounce: 0.6, stride: 1.1, arms: "balance", wobble: 5 },
  },
};
export const DEFAULT_LOOK = {
  face: "neutral", hatLength: 1, hatLift: 0, touch: null, greetings: ["wave"],
  manner: { pace: 1, lean: 0, headTilt: 0, bounce: 0, stride: 1, arms: "swing", wobble: 0 },
};
// the extras called in for big damage: no blush, no pompom, drawn a little paler, so the four stand out
ELF_LOOKS.helper = { ...DEFAULT_LOOK, blush: false, pompom: false, inkAlpha: 0.7 };
