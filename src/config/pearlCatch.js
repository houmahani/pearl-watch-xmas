// A pearl dropped by a shooed magpie (src/pearlCatch/): the free elves decide, each its own way, whether to race for it.
// fallGravity: px/s² a dropped pearl falls at (gentler than a pearl knocked off the tree, so there is a race to watch); runFactor: × its walk when it runs for one;
// catchReach: px each side of its hands it can catch; raceMargin: seconds, it only runs if it would get there at most this much later than the best-placed friend;
// shatterAbove: px above the snow; a pearl dropped from higher that nobody catches shatters and is lost, lower it lands softly in the snow and is fetched;
// bubbleSeconds: how long the decisions show; cheerSeconds: a friend cheering a catch
export const CATCH = { fallGravity: 300, runFactor: 2.4, catchReach: 30, raceMargin: 0.2, shatterAbove: 260, bubbleSeconds: 1.6, cheerSeconds: 1.1 };

// How each character goes for it: reactionSeconds before it starts, runBoost × its run, optimism: it goes if it needs at most this × the time the pearl takes (above 1: it tries even when a bit far),
// competeChance: the chance it races a friend who is better placed
export const CATCHER_TRAITS = {
  eager:         { reactionSeconds: 0.05, runBoost: 1.25, optimism: 1.5, competeChance: 0.3 },
  sleepy:        { reactionSeconds: 0.45, runBoost: 0.85, optimism: 0.8, competeChance: 0 },
  perfectionist: { reactionSeconds: 0.2,  runBoost: 1.0,  optimism: 1.0, competeChance: 0 },
  clumsy:        { reactionSeconds: 0.25, runBoost: 1.05, optimism: 1.3, competeChance: 0.1 },
};

// A pearl that shatters: shards on the snow, how fast (px/s), how long they stay; reactSeconds: the facepalm
export const SHATTER = { shards: 16, speed: [60, 220], lift: 160, lifetime: 2.6, shardSize: 1.6, gravity: 900, roll: 4, reactSeconds: 1.8 };
