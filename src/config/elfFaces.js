// An elf's face as five numbers: lids (0 open → 1 shut), brow (−1 worried → 1 cross), browLift (0 → 1 raised),
// smile (−1 sad → 1 happy), open (0 closed mouth → 1 wide open), stars (star eyes). Shut eyes smile ‿ when happy, droop ‿ asleep.
export const FACES = {
  neutral:   { lids: 0,    brow: 0,    browLift: 0.3, smile: 0.1,  open: 0 },
  bright:    { lids: 0,    brow: -0.2, browLift: 0.7, smile: 0.6,  open: 0 },
  drowsy:    { lids: 0.6,  brow: -0.4, browLift: 0.7, smile: 0.15, open: 0 },
  focused:   { lids: 0.3,  brow: 0.5,  browLift: 0.1, smile: 0,    open: 0 },
  sweet:     { lids: 0,    brow: -0.5, browLift: 0.5, smile: 0.35, open: 0 },
  asleep:    { lids: 1,    brow: 0,    browLift: 0,   smile: 0.1,  open: 0 },
  yawning:   { lids: 0.9,  brow: -0.3, browLift: 0.6, smile: 0,    open: 1 },
  delighted: { lids: 0,    brow: -0.3, browLift: 0.9, smile: 1,    open: 0.5 },
  content:   { lids: 0.95, brow: -0.2, browLift: 0.4, smile: 0.8,  open: 0 },
  effort:    { lids: 0.35, brow: 0.7,  browLift: 0,   smile: -0.3, open: 0 },
  stern:     { lids: 0.25, brow: 1,    browLift: 0,   smile: -0.5, open: 0 },
  whistling: { lids: 0.3,  brow: -0.3, browLift: 0.9, smile: 0,    open: 0.3 },   // lips in a small round o
  oops:      { lids: 0,    brow: -1,   browLift: 0.9, smile: -0.4, open: 0.5 },
  starry:    { lids: 0,    brow: -0.4, browLift: 1,   smile: 0.9,  open: 0.3, stars: 1 },   // star eyes
  wary:      { lids: 0.45, brow: 0.45, browLift: 0.1, smile: -0.15, open: 0 },              // narrowed eyes, watching
  snug:      { lids: 1,    brow: -0.2, browLift: 0.3, smile: 0.35, open: 0 },               // asleep and cosy
  relaxed:   { lids: 0.5,  brow: -0.3, browLift: 0.5, smile: 0.6,  open: 0 },
  fuming:    { lids: 0.2,  brow: 1,    browLift: 0,   smile: -0.8, open: 0 },              // furious, lips pressed
  cross:     { lids: 0.15, brow: 1,    browLift: 0,   smile: -0.7, open: 0.55 },             // shooing the hand
  thinking:  { lids: 0.2,  brow: 0.4,  browLift: 0.6, smile: 0,    open: 0 },
  unsure:    { lids: 0,    brow: -0.7, browLift: 1,   smile: -0.2, open: 0 },
  puzzled:   { lids: 0.1,  brow: -0.5, browLift: 0.8, smile: -0.1, open: 0 },
  giggling:  { lids: 1,    brow: -0.3, browLift: 0.7, smile: 1,    open: 0.6 },
  sad:       { lids: 0.4,  brow: -1,   browLift: 0.7, smile: -0.8, open: 0 },
  cold:      { lids: 0.3,  brow: -0.8, browLift: 0.6, smile: -0.5, open: 0 },
  sly:       { lids: 0.45, brow: 0.3,  browLift: 0.2, smile: 0.45, open: 0 },
  proud:     { lids: 0,    brow: 0.3,  browLift: 0.2, smile: 0.35, open: 0 },
  sulk:      { lids: 0.5,  brow: 0.6,  browLift: 0,   smile: -0.8, open: 0 },
  surprised: { lids: 0,    brow: -0.4, browLift: 1,   smile: 0,    open: 0.8, bulge: 0.4 },
};
// the face a pose brings; poses not listed keep the elf's own face
export const POSE_FACES = {
  sleep: "snug", nap: "snug", lie: "relaxed", yawn: "yawning", stretch: "content", admire: "starry", slowClap: "content",
  cheer: "delighted", clap: "delighted", juggle: "delighted", wave: "delighted", catch: "delighted", throw: "bright", dangle: "bright", chat: "bright",
  shoo: "cross", angry: "fuming", think: "thinking", shrug: "unsure", puzzled: "puzzled", laugh: "giggling", cry: "sad", shiver: "cold", dance: "delighted",
  tiptoe: "sly", run: "bright", bow: "content", salute: "proud", facepalm: "sad", point: "bright", sweep: "content", pickUp: "bright",
  paint: "focused", hold: "effort", tossUp: "effort", stare: "wary", call: "whistling", trip: "oops",
};
export const POSE_FACE_WEIGHT = 0.75;   // how much the pose's face wins over the elf's own
