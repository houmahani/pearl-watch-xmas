import * as THREE from "three/webgpu";

// the coloured glow: the tree reference's own wash, its dots lifted out (tools/measureStyleFrame.py)
export const hazeGlowUrl = new URL("../data/hazeGlow-tree.png", import.meta.url);
export const hazeTexture = await new THREE.TextureLoader().loadAsync(hazeGlowUrl);
hazeTexture.colorSpace = THREE.SRGBColorSpace;
