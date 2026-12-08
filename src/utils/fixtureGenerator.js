import { POOLS_CONFIG } from '../data/pools.js';

/**
 * Generates double round-robin (Home & Away) pairings within each pool.
 * Every player plays each pool opponent twice (once Home, once Away):
 * 12 matches per 4-player pool (6 Leg 1 + 6 Leg 2), totaling 48 group-stage fixtures.
 * Dates are intentionally left blank ("DATE TO BE ANNOUNCED").
 */
function buildEmptyFixture({
  id,
  pool,
  matchNumber,
  poolMatchNumber,
  leg,
  homePlayer,
  awayPlayer,
}) {
  return {
    id,
    stage: 'Group Stage',
    pool,
    leg,
    matchNumber,
    poolMatchNumber,
    playerA: homePlayer,
    playerB: awayPlayer,
    homePlayer,
    awayPlayer,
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
  };
}

export function generateGroupFixtures() {
  const fixtures = [];
  let globalMatchNumber = 1;

  for (const pool of POOLS_CONFIG) {
    const players = pool.players;
    let poolMatchIndex = 1;

    // Leg 1
    const leg1Pairs = [];
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        leg1Pairs.push([players[i], players[j]]);
      }
    }

    for (const [homePlayer, awayPlayer] of leg1Pairs) {
      fixtures.push(
        buildEmptyFixture({
          id: `${pool.id}-${poolMatchIndex}`,
          pool: pool.id,
          matchNumber: globalMatchNumber,
          poolMatchNumber: poolMatchIndex,
          leg: 1,
          homePlayer,
          awayPlayer,
        })
      );
      poolMatchIndex += 1;
      globalMatchNumber += 1;
    }

    // Leg 2 (Reverse Home & Away)
    for (const [origHome, origAway] of leg1Pairs) {
      fixtures.push(
        buildEmptyFixture({
          id: `${pool.id}-${poolMatchIndex}`,
          pool: pool.id,
          matchNumber: globalMatchNumber,
          poolMatchNumber: poolMatchIndex,
          leg: 2,
          homePlayer: origAway,
          awayPlayer: origHome,
        })
      );
      poolMatchIndex += 1;
      globalMatchNumber += 1;
    }
  }

  return fixtures;
}

export { buildEmptyFixture };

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

