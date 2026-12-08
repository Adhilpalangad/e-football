import { POOLS_CONFIG } from '../data/pools.js';

/**
 * Generates all unique round-robin pairings within each pool.
 * Each 4-player pool produces 6 matches, totaling 24 group-stage fixtures.
 * Dates and times are intentionally left blank ("DATE TO BE ANNOUNCED").
 */
export function generateGroupFixtures() {
  const fixtures = [];
  let globalMatchNumber = 1;

  for (const pool of POOLS_CONFIG) {
    const players = pool.players;
    let poolMatchIndex = 1;

    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        fixtures.push({
          id: `${pool.id}-${poolMatchIndex}`,
          stage: 'Group Stage',
          pool: pool.id,
          matchNumber: globalMatchNumber,
          poolMatchNumber: poolMatchIndex,
          playerA: players[i],
          playerB: players[j],
          date: '',
          time: '',
          status: 'Upcoming',
          scoreA: null,
          scoreB: null,
          goalscorers: [],
          cleanSheets: [],
          notes: '',
          stats: {
            possessionA: null,
            possessionB: null,
            shotsA: null,
            shotsB: null,
            shotsOnTargetA: null,
            shotsOnTargetB: null,
          },
          highlight: '',
          updatedAt: null,
        });
        poolMatchIndex += 1;
        globalMatchNumber += 1;
      }
    }
  }

  return fixtures;
}

/**
 * Generates initial empty knockout bracket slots.
 * Dates, times, and results are never fabricated or pre-populated.
 */
export function generateKnockoutFixtures() {
  return [
    {
      id: 'QF1',
      round: 'Quarter Finals',
      label: 'Quarter-Final 1',
      slotA: { type: 'pool', pool: 'A', rank: 1, fallback: 'Pool A #1' },
      slotB: { type: 'pool', pool: 'B', rank: 2, fallback: 'Pool B #2' },
      playerAOverride: '',
      playerBOverride: '',
      date: '',
      time: '',
      status: 'Upcoming',
      scoreA: null,
      scoreB: null,
      penaltiesWinner: '',
      goalscorers: [],
      cleanSheets: [],
      notes: '',
      highlight: '',
      updatedAt: null,
    },
    {
      id: 'QF2',
      round: 'Quarter Finals',
      label: 'Quarter-Final 2',
      slotA: { type: 'pool', pool: 'C', rank: 1, fallback: 'Pool C #1' },
      slotB: { type: 'pool', pool: 'D', rank: 2, fallback: 'Pool D #2' },
      playerAOverride: '',
      playerBOverride: '',
      date: '',
      time: '',
      status: 'Upcoming',
      scoreA: null,
      scoreB: null,
      penaltiesWinner: '',
      goalscorers: [],
      cleanSheets: [],
      notes: '',
      highlight: '',
      updatedAt: null,
    },
    {
      id: 'QF3',
      round: 'Quarter Finals',
      label: 'Quarter-Final 3',
      slotA: { type: 'pool', pool: 'B', rank: 1, fallback: 'Pool B #1' },
      slotB: { type: 'pool', pool: 'A', rank: 2, fallback: 'Pool A #2' },
      playerAOverride: '',
      playerBOverride: '',
      date: '',
      time: '',
      status: 'Upcoming',
      scoreA: null,
      scoreB: null,
      penaltiesWinner: '',
      goalscorers: [],
      cleanSheets: [],
      notes: '',
      highlight: '',
      updatedAt: null,
    },
    {
      id: 'QF4',
      round: 'Quarter Finals',
      label: 'Quarter-Final 4',
      slotA: { type: 'pool', pool: 'D', rank: 1, fallback: 'Pool D #1' },
      slotB: { type: 'pool', pool: 'C', rank: 2, fallback: 'Pool C #2' },
      playerAOverride: '',
      playerBOverride: '',
      date: '',
      time: '',
      status: 'Upcoming',
      scoreA: null,
      scoreB: null,
      penaltiesWinner: '',
      goalscorers: [],
      cleanSheets: [],
      notes: '',
      highlight: '',
      updatedAt: null,
    },
    {
      id: 'SF1',
      round: 'Semi Finals',
      label: 'Semi-Final 1',
      slotA: { type: 'winner', matchId: 'QF1', fallback: 'Winner QF1' },
      slotB: { type: 'winner', matchId: 'QF2', fallback: 'Winner QF2' },
      playerAOverride: '',
      playerBOverride: '',
      date: '',
      time: '',
      status: 'Upcoming',
      scoreA: null,
      scoreB: null,
      penaltiesWinner: '',
      goalscorers: [],
      cleanSheets: [],
      notes: '',
      highlight: '',
      updatedAt: null,
    },
    {
      id: 'SF2',
      round: 'Semi Finals',
      label: 'Semi-Final 2',
      slotA: { type: 'winner', matchId: 'QF3', fallback: 'Winner QF3' },
      slotB: { type: 'winner', matchId: 'QF4', fallback: 'Winner QF4' },
      playerAOverride: '',
      playerBOverride: '',
      date: '',
      time: '',
      status: 'Upcoming',
      scoreA: null,
      scoreB: null,
      penaltiesWinner: '',
      goalscorers: [],
      cleanSheets: [],
      notes: '',
      highlight: '',
      updatedAt: null,
    },
    {
      id: 'FINAL',
      round: 'Final',
      label: 'Championship Final',
      slotA: { type: 'winner', matchId: 'SF1', fallback: 'Winner SF1' },
      slotB: { type: 'winner', matchId: 'SF2', fallback: 'Winner SF2' },
      playerAOverride: '',
      playerBOverride: '',
      date: '',
      time: '',
      status: 'Upcoming',
      scoreA: null,
      scoreB: null,
      penaltiesWinner: '',
      goalscorers: [],
      cleanSheets: [],
      notes: '',
      highlight: '',
      updatedAt: null,
    },
  ];
}

