import {
  BarChart3,
  Goal,
  Trophy,
  TrendingUp,
  Shield,
  Flame,
  AlertCircle,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext.jsx';
import StatCard from '../components/StatCard.jsx';
import PlayerAvatar from '../components/PlayerAvatar.jsx';

export default function Statistics() {
  const { statistics, navigateToPlayer } = useTournament();

  const sortedAll = [...statistics.allPlayers].sort(
    (a, b) =>
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsScored - a.goalsScored ||
      a.name.localeCompare(b.name)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700">
            <BarChart3 className="h-4 w-4" />
            Verified Match Analytics
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-950">
            Player Statistics
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Every metric is calculated directly from recorded match results, goalscorer
            logs, and clean-sheet entries.
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-600 self-start">
          Based on{' '}
          <span className="font-mono-num font-bold text-zinc-950">
            {statistics.totalFinishedMatches}
          </span>{' '}
          completed {statistics.totalFinishedMatches === 1 ? 'match' : 'matches'}
        </div>
      </div>

      {/* 6 Leaderboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <StatCard
          title="Top Scorers"
          subtitle="Recorded individual player goals"
          icon={Goal}
          items={statistics.topScorers}
          valueKey="recordedGoals"
          onSelectPlayer={navigateToPlayer}
        />
        <StatCard
          title="Most Wins"
          subtitle="Total victories"
          icon={Trophy}
          items={statistics.mostWins}
          valueKey="wins"
          onSelectPlayer={navigateToPlayer}
        />
        <StatCard
          title="Best Goal Difference"
          subtitle="Goals scored minus conceded"
          icon={TrendingUp}
          items={statistics.bestGoalDifference}
          valueKey="goalDifference"
          formatValue={(val) => (val > 0 ? `+${val}` : `${val}`)}
          onSelectPlayer={navigateToPlayer}
        />
        <StatCard
          title="Most Clean Sheets"
          subtitle="Matches with zero goals conceded"
          icon={Shield}
          items={statistics.mostCleanSheets}
          valueKey="cleanSheets"
          onSelectPlayer={navigateToPlayer}
        />
        <StatCard
          title="Most Goals Scored"
          subtitle="Cumulative attacking output"
          icon={Flame}
          items={statistics.mostGoalsScored}
          valueKey="goalsScored"
          onSelectPlayer={navigateToPlayer}
        />
        <StatCard
          title="Most Goals Conceded"
          subtitle="Total goals allowed"
          icon={AlertCircle}
          items={statistics.mostGoalsConceded}
          valueKey="goalsConceded"
          onSelectPlayer={navigateToPlayer}
        />
      </div>

      {/* Complete Player Statistical Matrix */}
      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-200 bg-zinc-950 px-5 py-3.5 text-white flex items-center justify-between">
          <h2 className="font-display text-lg font-bold uppercase tracking-wider">
            Complete Player Statistical Table
          </h2>
          <span className="text-xs text-zinc-400">All 16 Players</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                <th className="py-3 pl-4 pr-2">Player</th>
                <th className="py-3 px-2 text-center">Pool</th>
                <th className="py-3 px-2 text-center">MP</th>
                <th className="py-3 px-2 text-center">W</th>
                <th className="py-3 px-2 text-center">D</th>
                <th className="py-3 px-2 text-center">L</th>
                <th className="py-3 px-2 text-center">GF</th>
                <th className="py-3 px-2 text-center">GA</th>
                <th className="py-3 px-2 text-center">GD</th>
                <th className="py-3 px-2 text-center">Scorer Goals</th>
                <th className="py-3 pr-4 pl-2 text-center">CS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm">
              {sortedAll.map((p) => (
                <tr key={p.name} className="hover:bg-zinc-50 transition-colors">
                  <td className="py-2.5 pl-4 pr-2">
                    <button
                      type="button"
                      onClick={() => navigateToPlayer(p.name)}
                      className="flex items-center gap-2.5 font-semibold text-zinc-900 hover:underline cursor-pointer"
                    >
                      <PlayerAvatar name={p.name} size="xs" />
                      <span>{p.name}</span>
                    </button>
                  </td>
                  <td className="py-2.5 px-2 text-center">
                    <span className="rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-bold text-zinc-700">
                      {p.pool}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono-num text-xs">{p.mp}</td>
                  <td className="py-2.5 px-2 text-center font-mono-num text-xs">{p.wins}</td>
                  <td className="py-2.5 px-2 text-center font-mono-num text-xs">{p.draws}</td>
                  <td className="py-2.5 px-2 text-center font-mono-num text-xs">{p.losses}</td>
                  <td className="py-2.5 px-2 text-center font-mono-num text-xs">{p.goalsScored}</td>
                  <td className="py-2.5 px-2 text-center font-mono-num text-xs">{p.goalsConceded}</td>
                  <td className="py-2.5 px-2 text-center font-mono-num text-xs font-semibold">
                    {p.goalDifference > 0 ? `+${p.goalDifference}` : p.goalDifference}
                  </td>
                  <td className="py-2.5 px-2 text-center font-mono-num text-xs font-bold text-zinc-900">
                    {p.recordedGoals}
                  </td>
                  <td className="py-2.5 pr-4 pl-2 text-center font-mono-num text-xs font-bold text-emerald-700">
                    {p.cleanSheets}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

