/**
 * Generates concise, broadcast-style match highlight headlines and summaries
 * strictly from actual entered match results.
 */
export function generateMatchHighlight({
  playerA,
  playerB,
  scoreA,
  scoreB,
  pool,
  round,
  penaltiesWinner,
}) {
  if (scoreA === null || scoreB === null || scoreA === undefined || scoreB === undefined) {
    return '';
  }

  const a = Number(scoreA);
  const b = Number(scoreB);
  const stageLabel = round || (pool ? `Pool ${pool}` : 'Tournament');

  if (a === b) {
    if (penaltiesWinner) {
      const loser = penaltiesWinner === playerA ? playerB : playerA;
      return `${penaltiesWinner} advances past ${loser} on penalties after a ${a}–${b} deadlock in ${stageLabel}!`;
    }
    if (a === 0) {
      return `Tightly contested 0–0 stalemate between ${playerA} and ${playerB} in ${stageLabel}.`;
    }
    if (a >= 3) {
      return `An exciting ${a}–${b} draw between ${playerA} and ${playerB}!`;
    }
    return `Points shared as ${playerA} and ${playerB} battle to a ${a}–${b} draw.`;
  }

  const winner = a > b ? playerA : playerB;
  const loser = a > b ? playerB : playerA;
  const winnerScore = Math.max(a, b);
  const loserScore = Math.min(a, b);
  const margin = winnerScore - loserScore;

  if (margin >= 4 && loserScore === 0) {
    return `A dominant ${winnerScore}–0 victory for ${winner}!`;
  }
  if (margin >= 4) {
    return `Commanding ${winnerScore}–${loserScore} triumph for ${winner} against ${loser}!`;
  }
  if (loserScore === 0 && winnerScore >= 2) {
    return `Clean sheet secured by ${winner} in a ${winnerScore}–0 win over ${loser}!`;
  }
  if (loserScore === 0 && winnerScore === 1) {
    return `Clean sheet secured by ${winner} to edge ${loser} 1–0!`;
  }
  if (margin === 1 && winnerScore >= 3) {
    return `Thriller in ${stageLabel}: ${winner} edges ${loser} ${winnerScore}–${loserScore}!`;
  }
  return `${winner} defeats ${loser} ${winnerScore}–${loserScore}!`;
}

