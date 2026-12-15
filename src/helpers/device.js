// a mouse and so most likely a keyboard (a laptop or desktop), not a phone or a tablet
export const hasKeyboard = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
