// "#RRGGBB" ↔ [r, g, b] in 0–255, and blends between two such colours
export const hexToRgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
export const rgbToHex = (rgb) => `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;
export const mixHex = (fromHex, toHex, amount) => {
  const from = hexToRgb(fromHex), to = hexToRgb(toHex);
  return rgbToHex(from.map((channel, channelIndex) => channel + (to[channelIndex] - channel) * amount));
};
