import { POOLS_CONFIG } from './pools.js';

export const INITIAL_PLAYERS = POOLS_CONFIG.flatMap((pool) =>
  pool.players.map((name, idx) => ({
    id: `${pool.id}-${idx + 1}`,
    name,
    pool: pool.id,
    photo: `/players/${name}.jpg`,
    initials: name.slice(0, 2).toUpperCase(),
  }))
);

export const PLAYER_BY_NAME = Object.fromEntries(
  INITIAL_PLAYERS.map((player) => [player.name, player])
);

