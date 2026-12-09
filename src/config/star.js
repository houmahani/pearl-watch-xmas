

import { SHAPE } from "./shapes.js";

export const STAR = { radius: 0.51, fill: 0.4, lift: 0.03, densityGain: 2.2, centreBoost: 3, densityContrast: 1, evenSpacing: null, ...SHAPE.look.STAR };   // fill: rough average share of cells with a grain (for estimates)  // radius and lift as fractions of grid height; lift = gap between the bottom tips and the ground; fill = share of cells that get a grain
