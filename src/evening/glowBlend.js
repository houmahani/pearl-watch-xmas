import * as THREE from "three/webgpu";
import { float } from "three/tsl";

// One blending for day and night: by day a layer covers what is behind it (ink on paper), at night it adds its light to it.
// glow 0 = covers, 1 = adds; the colour is sent pre-multiplied, and only the covering share hides what is behind.
export function useGlowBlend(material, colourNode, opacityNode, glow) {
  material.blending = THREE.CustomBlending;
  material.blendSrc = THREE.OneFactor;
  material.blendDst = THREE.OneMinusSrcAlphaFactor;
  material.blendSrcAlpha = THREE.OneFactor;
  material.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  material.colorNode = colourNode.mul(opacityNode);
  material.opacityNode = opacityNode.mul(float(1).sub(glow));
  material.alphaTestNode = float(-1);   // three drops fully transparent pixels by default: a layer that only adds light has none covering
}
