import { INITIAL_PLAYERS } from '../data/players.js';
import { generateGroupFixtures, generateKnockoutFixtures } from './fixtureGenerator.js';

export const STORAGE_KEY = 'efootball_tournament_state_v1';

export function createInitialTournamentState() {
  return {
    version: 1,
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

export function loadTournamentState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialTournamentState();
      saveTournamentState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      !Array.isArray(parsed.matches) ||
      parsed.matches.length !== 24 ||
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
  if (!Array.isArray(data.matches) || data.matches.length !== 24) {
    return { valid: false, error: 'Expected exactly 24 group-stage matches.' };
  }
  if (!Array.isArray(data.knockoutMatches) || data.knockoutMatches.length !== 7) {
    return { valid: false, error: 'Expected 7 knockout bracket matches.' };
  }
  return { valid: true };
}

