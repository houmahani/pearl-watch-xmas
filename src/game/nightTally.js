// What happened tonight, for the recap between two nights: saves and losses, counted as they happen.
export const tally = {};
export const countTonight = (name) => { tally[name] = (tally[name] ?? 0) + 1; };
export const clearTally = () => { for (const name of Object.keys(tally)) delete tally[name]; };
