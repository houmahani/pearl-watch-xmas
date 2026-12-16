// What an elf whose hands are busy (holding a ladder, climbing, painting, carrying) shows on top of what it is doing
// (elf/applyEmotion.js): its head turns to us with this face, these little marks, this tilt (degrees).
export const EMOTIONS = {
  hello: { face: "bright", marks: {}, headTilt: 4 },
  laugh: { face: "giggling", marks: {}, headTilt: 8, giggles: true },
  cross: { face: "cross", marks: { grawlix: 0.9 }, headTilt: 0 },
  cry: { face: "sad", marks: { tear: true }, headTilt: -8 },
  angry: { face: "fuming", marks: { steam: true }, headTilt: 0 },
  cold: { face: "cold", marks: { shiver: true }, headTilt: -6 },   // a gust or a storm, while its hands are busy
};
// the hand's full poses (visitor/handOnElf.js) as emotions, for a busy elf; any greeting is a hello
export const HAND_EMOTIONS = { laugh: "laugh", shoo: "cross" };
export const emotionOfHandPose = (poseName) => HAND_EMOTIONS[poseName] ?? "hello";
