import { INITIAL_PLAYERS } from '../data/players.js';

/**
 * Computes player tournament statistics strictly from entered Finished match data.
 * Never fabricates data when no matches or stats have been recorded.
 */
export function calculateTournamentStatistics(groupMatches, resolvedKnockoutMatches = []) {
  const playerMap = new Map();

  for (const p of INITIAL_PLAYERS) {
    playerMap.set(p.name, {
      name: p.name,
      pool: p.pool,
      photo: p.photo,
      mp: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsScored: 0,
      goalsConceded: 0,
      goalDifference: 0,
      recordedGoals: 0,
      cleanSheets: 0,
      points: 0,
    });
  }

  const allFinished = [
    ...groupMatches.filter(
      (m) => m.status === 'Finished' && m.scoreA !== null && m.scoreB !== null
    ),
    ...resolvedKnockoutMatches.filter(
      (m) =>
        m.status === 'Finished' &&
        m.scoreA !== null &&
        m.scoreB !== null &&
        m.playerA &&
        m.playerB
    ),
  ];

  for (const match of allFinished) {
    const statA = playerMap.get(match.playerA);
    const statB = playerMap.get(match.playerB);
    if (!statA || !statB) continue;

    const sA = Number(match.scoreA);
    const sB = Number(match.scoreB);

    statA.mp += 1;
    statB.mp += 1;
    statA.goalsScored += sA;
    statA.goalsConceded += sB;
    statB.goalsScored += sB;
    statB.goalsConceded += sA;

    if (sA > sB) {
      statA.wins += 1;
      statB.losses += 1;
      statA.points += 3;
    } else if (sB > sA) {
      statB.wins += 1;
      statA.losses += 1;
      statB.points += 3;
    } else {
      statA.draws += 1;
      statB.draws += 1;
      statA.points += 1;
      statB.points += 1;
    }

    statA.goalDifference = statA.goalsScored - statA.goalsConceded;
    statB.goalDifference = statB.goalsScored - statB.goalsConceded;

    // Individual goalscorers explicitly entered for this match
    if (Array.isArray(match.goalscorers) && match.goalscorers.length > 0) {
      for (const entry of match.goalscorers) {
        const target = playerMap.get(entry.player);
        if (target && Number(entry.goals) > 0) {
          target.recordedGoals += Number(entry.goals);
        }
      }
    }

    // Clean sheets explicitly recorded for this match
    if (Array.isArray(match.cleanSheets) && match.cleanSheets.length > 0) {
      for (const csPlayer of match.cleanSheets) {
        const target = playerMap.get(csPlayer);
        if (target) {
          target.cleanSheets += 1;
        }
      }
    }
  }

  const allStats = Array.from(playerMap.values());
  const playedStats = allStats.filter((p) => p.mp > 0);

  return {
    allPlayers: allStats,
    hasPlayedMatches: allFinished.length > 0,
    totalFinishedMatches: allFinished.length,
    topScorers: playedStats
      .filter((p) => p.recordedGoals > 0)
      .sort((a, b) => b.recordedGoals - a.recordedGoals || b.wins - a.wins),
    mostWins: playedStats
      .filter((p) => p.wins > 0)
      .sort((a, b) => b.wins - a.wins || b.goalDifference - a.goalDifference),
    bestGoalDifference: [...playedStats].sort(
      (a, b) => b.goalDifference - a.goalDifference || b.goalsScored - a.goalsScored
    ),
    mostCleanSheets: playedStats
      .filter((p) => p.cleanSheets > 0)
      .sort((a, b) => b.cleanSheets - a.cleanSheets || b.wins - a.wins),
    mostGoalsScored: playedStats
      .filter((p) => p.goalsScored > 0)
      .sort((a, b) => b.goalsScored - a.goalsScored || b.goalDifference - a.goalDifference),
    mostGoalsConceded: playedStats
      .filter((p) => p.goalsConceded > 0)
      .sort((a, b) => b.goalsConceded - a.goalsConceded || a.goalDifference - b.goalDifference),
  };
}

