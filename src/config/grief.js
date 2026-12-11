// When the tree is almost gone, the crew grieves before it starts again (crew/grieve.js): some cry, some are furious (`grief` in config/elfLooks.js).
export const GRIEF = {
  devastatedAbove: 0.6,   // share of the tree's grains missing that breaks their hearts
  recoveredBelow: 0.3,    // they can grieve again once the tree is back past this
  griefSeconds: 4,        // how long each one cries or fumes
  staggerSeconds: 0.5,    // one after the other, not all at once
};
