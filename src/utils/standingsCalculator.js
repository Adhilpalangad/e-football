import { POOLS_CONFIG } from '../data/pools.js';

/**
 * Calculates pool standings from finished group-stage matches.
 * Ranking priority:
 * 1. Points (Win = 3, Draw = 1, Loss = 0)
 * 2. Goal Difference (GD)
 * 3. Goals For (GF)
 */
export function calculatePoolStandings(poolId, matches) {
  const poolConfig = POOLS_CONFIG.find((p) => p.id === poolId);
  if (!poolConfig) return [];

  const table = new Map();
  poolConfig.players.forEach((name, index) => {
    table.set(name, {
      player: name,
      pool: poolId,
      seedOrder: index,
      mp: 0,
      w: 0,
      d: 0,
      l: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      pts: 0,
      form: [],
    });
  });

  const finishedPoolMatches = matches
    .filter(
      (m) =>
        m.pool === poolId &&
        m.status === 'Finished' &&
        m.scoreA !== null &&
        m.scoreB !== null
    )
    .sort((a, b) => {
      if (a.date && b.date && a.date !== b.date) return a.date.localeCompare(b.date);
      if (a.updatedAt && b.updatedAt) return a.updatedAt.localeCompare(b.updatedAt);
      return a.matchNumber - b.matchNumber;
    });

  for (const match of finishedPoolMatches) {
    const rowA = table.get(match.playerA);
    const rowB = table.get(match.playerB);
    if (!rowA || !rowB) continue;

    const sA = Number(match.scoreA);
    const sB = Number(match.scoreB);

    rowA.mp += 1;
    rowB.mp += 1;
    rowA.gf += sA;
    rowA.ga += sB;
    rowB.gf += sB;
    rowB.ga += sA;

    if (sA > sB) {
      rowA.w += 1;
      rowA.pts += 3;
      rowB.l += 1;
      rowA.form.push('W');
      rowB.form.push('L');
    } else if (sB > sA) {
      rowB.w += 1;
      rowB.pts += 3;
      rowA.l += 1;
      rowB.form.push('W');
      rowA.form.push('L');
    } else {
      rowA.d += 1;
      rowB.d += 1;
      rowA.pts += 1;
      rowB.pts += 1;
      rowA.form.push('D');
      rowB.form.push('D');
    }

    rowA.gd = rowA.gf - rowA.ga;
    rowB.gd = rowB.gf - rowB.ga;
  }

  const sorted = Array.from(table.values()).sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.seedOrder - b.seedOrder;
  });

  const poolCompleted = finishedPoolMatches.length === 12;

  return sorted.map((row, idx) => ({
    ...row,
    rank: idx + 1,
    isTopTwo: idx < 2,
    qualified: poolCompleted && idx < 2,
    poolCompleted,
  }));
}

export function calculateAllStandings(matches) {
  return Object.fromEntries(
    POOLS_CONFIG.map((pool) => [pool.id, calculatePoolStandings(pool.id, matches)])
  );
}

/**
 * Resolves knockout bracket participants automatically from group standings
 * and completed knockout match winners, while respecting manual admin overrides if set.
 */
export function resolveKnockoutBracket(knockoutMatches, groupMatches) {
  const allStandings = calculateAllStandings(groupMatches);
  const resolved = new Map();

  const resolveSlot = (slot, overrideName) => {
    if (overrideName) {
      return {
        name: overrideName,
        status: 'confirmed',
        label: overrideName,
      };
    }

    if (slot.type === 'pool') {
      const poolRows = allStandings[slot.pool] || [];
      const anyMatchesPlayed = poolRows.some((r) => r.mp > 0);
      const poolCompleted = poolRows[0]?.poolCompleted ?? false;
      const targetRow = poolRows[slot.rank - 1];

      if (!anyMatchesPlayed || !targetRow) {
        return {
          name: null,
          status: 'tbd',
          label: slot.fallback,
        };
      }

      return {
        name: targetRow.player,
        status: poolCompleted ? 'qualified' : 'projected',
        label: targetRow.player,
        seedTag: `${slot.pool}${slot.rank}`,
      };
    }

    if (slot.type === 'winner') {
      const prevMatch = resolved.get(slot.matchId);
      if (prevMatch && prevMatch.winner) {
        return {
          name: prevMatch.winner,
          status: 'qualified',
          label: prevMatch.winner,
        };
      }
      return {
        name: null,
        status: 'tbd',
        label: slot.fallback,
      };
    }

    return { name: null, status: 'tbd', label: slot.fallback || 'TBD' };
  };

  for (const match of knockoutMatches) {
    const sideA = resolveSlot(match.slotA, match.playerAOverride);
    const sideB = resolveSlot(match.slotB, match.playerBOverride);

    let winner = null;
    if (
      match.status === 'Finished' &&
      match.scoreA !== null &&
      match.scoreB !== null &&
      sideA.name &&
      sideB.name
    ) {
      const sA = Number(match.scoreA);
      const sB = Number(match.scoreB);
      if (sA > sB) winner = sideA.name;
      else if (sB > sA) winner = sideB.name;
      else if (match.penaltiesWinner) winner = match.penaltiesWinner;
    }

    resolved.set(match.id, {
      ...match,
      playerA: sideA.name,
      playerB: sideB.name,
      slotAInfo: sideA,
      slotBInfo: sideB,
      winner,
    });
  }

  return Array.from(resolved.values());
}

