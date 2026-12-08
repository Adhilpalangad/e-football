import { INITIAL_PLAYERS } from '../data/players.js';
import { POOL_IDS } from '../data/pools.js';
import {
  buildEmptyFixture,
  generateGroupFixtures,
  generateKnockoutFixtures,
} from './fixtureGenerator.js';

export const STORAGE_KEY = 'efootball_tournament_state_v1';

export function createInitialTournamentState() {
  return {
    version: 2,
    tournamentInfo: {
      title: 'eFootball Championship',
      subtitle: 'Official League & Knockout Series',
      season: '2026',
      stage: 'Group Stage',
      status: 'Active',
    },
    players: INITIAL_PLAYERS,
    matches: generateGroupFixtures(),
    knockoutMatches: generateKnockoutFixtures(),
    adminPin: '2026',
  };
}

/**
 * Normalizes 24-match single round-robin data into 48-match Home & Away format
 * without losing any previously entered Leg 1 schedules or results.
 */
export function upgradeTournamentState(data) {
  if (!data || !Array.isArray(data.matches)) return data;

  if (data.matches.length === 48) {
    return {
      ...data,
      version: 2,
      matches: data.matches.map((m, idx) => ({
        ...m,
        leg: m.leg || ((m.poolMatchNumber || (idx % 12) + 1) <= 6 ? 1 : 2),
        homePlayer: m.homePlayer || m.playerA,
        awayPlayer: m.awayPlayer || m.playerB,
      })),
    };
  }

  if (data.matches.length === 24) {
    const upgradedMatches = [];
    let globalNum = 1;

    for (const poolId of POOL_IDS) {
      const poolLeg1 = data.matches.filter((m) => m.pool === poolId);
      poolLeg1.forEach((m, idx) => {
        upgradedMatches.push({
          ...m,
          id: `${poolId}-${idx + 1}`,
          leg: 1,
          matchNumber: globalNum++,
          poolMatchNumber: idx + 1,
          homePlayer: m.playerA,
          awayPlayer: m.playerB,
        });
      });

      poolLeg1.forEach((m, idx) => {
        const poolMatchNum = poolLeg1.length + idx + 1;
        upgradedMatches.push(
          buildEmptyFixture({
            id: `${poolId}-${poolMatchNum}`,
            pool: poolId,
            matchNumber: globalNum++,
            poolMatchNumber: poolMatchNum,
            leg: 2,
            homePlayer: m.playerB,
            awayPlayer: m.playerA,
          })
        );
      });
    }

    return {
      ...data,
      version: 2,
      matches: upgradedMatches,
    };
  }

  return data;
}

export function loadTournamentState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialTournamentState();
      saveTournamentState(initial);
      return initial;
    }
    const parsed = upgradeTournamentState(JSON.parse(raw));
    if (
      !parsed ||
      !Array.isArray(parsed.matches) ||
      parsed.matches.length !== 48 ||
      !Array.isArray(parsed.knockoutMatches)
    ) {
      const initial = createInitialTournamentState();
      saveTournamentState(initial);
      return initial;
    }
    return parsed;
  } catch {
    return createInitialTournamentState();
  }
}

export function saveTournamentState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to persist tournament state to localStorage:', err);
  }
}

export function validateImportedTournamentData(data) {
  if (!data || typeof data !== 'object') {
    return { valid: false, error: 'Invalid JSON structure.' };
  }
  if (
    !Array.isArray(data.matches) ||
    (data.matches.length !== 48 && data.matches.length !== 24)
  ) {
    return { valid: false, error: 'Expected 48 (or legacy 24) group-stage matches.' };
  }
  if (!Array.isArray(data.knockoutMatches) || data.knockoutMatches.length !== 7) {
    return { valid: false, error: 'Expected 7 knockout bracket matches.' };
  }
  return { valid: true };
}
