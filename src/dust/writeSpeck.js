import * as THREE from "three/webgpu";

export const randomIn = ([low, high]) => low + Math.random() * (high - low);
export const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];

// each speck: places [x, y, z, size], colours [r, g, b, opacity], motion [phase, softness, drift, speed], falls [falls?, distance, seconds, sway]
export function writeSpeck(layout, index, { position, size, colour, opacity, softness = 0.1, drift = 0, speed = 0, fall = null }) {
  const linear = new THREE.Color(colour);
  layout.places.set([position.x, position.y, position.z, size], index * 4);
  layout.colours.set([linear.r, linear.g, linear.b, opacity], index * 4);
  layout.motion.set([Math.random() * Math.PI * 2, softness, drift, speed], index * 4);
  layout.falls.set(fall ? [1, fall.distance, fall.seconds, fall.sway] : [0, 0, 1, 0], index * 4);
}
