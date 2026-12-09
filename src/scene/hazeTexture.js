import * as THREE from "three/webgpu";
import { SHAPE } from "../config/shapes.js";

// the coloured glow, taken from the shape's reference image with the specks blurred away (see data/README.md)
export const hazeGlowUrl = new URL(`../data/hazeGlow${SHAPE.dataSuffix}.png`, import.meta.url);
export const hazeTexture = await new THREE.TextureLoader().loadAsync(hazeGlowUrl);
hazeTexture.colorSpace = THREE.SRGBColorSpace;
