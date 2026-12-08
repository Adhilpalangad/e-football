import { ArrowRight, CheckCircle2 } from 'lucide-react';
import PlayerAvatar from './PlayerAvatar.jsx';

export default function PoolCard({ poolId, rows, matches, onClick }) {
  const completedCount = matches.filter(
    (m) => m.pool === poolId && m.status === 'Finished'
  ).length;
  const totalCount = 12;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  return (
    <button
      type="button"
      onClick={() => onClick?.(poolId)}
      className="group w-full text-left rounded-xl border border-zinc-200 bg-white p-5 transition-all duration-200 hover:border-zinc-900 hover:shadow-md cursor-pointer"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 border-b border-zinc-100">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 font-display text-base font-extrabold text-white">
            {poolId}
          </span>
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wide text-zinc-950 leading-none">
              Pool {poolId}
            </h3>
            <p className="mt-1 text-[11px] font-medium text-zinc-500">
              {completedCount}/{totalCount} Matches Played
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 group-hover:bg-zinc-950 group-hover:text-white transition-colors">
          Open
          <ArrowRight className="h-3 w-3" />
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-3 mb-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
        <div
          className="h-full rounded-full bg-emerald-600 transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Players Standings Mini-List */}
      <div className="space-y-2">
        {rows.map((row, idx) => {
          const isTopTwo = idx < 2;
          return (
            <div
              key={row.player}
              className={`flex items-center justify-between rounded-lg px-2.5 py-2 transition-colors ${
                isTopTwo
                  ? 'bg-emerald-50/50 border border-emerald-200/60'
                  : 'bg-zinc-50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`font-mono-num text-xs font-bold w-4 ${
                    isTopTwo ? 'text-emerald-700' : 'text-zinc-400'
                  }`}
                >
                  {row.rank}
                </span>
                <PlayerAvatar name={row.player} size="xs" />
                <span className="text-sm font-semibold text-zinc-900 truncate">
                  {row.player}
                </span>
                {row.qualified && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0 font-mono-num text-xs">
                <span className="text-zinc-500">MP {row.mp}</span>
                <span className="font-extrabold text-zinc-950 w-9 text-right">
                  {row.pts} pts
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3.5 flex items-center justify-between text-[11px] font-medium text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Top 2 advance to Quarter Finals
        </span>
        <span>12 Fixtures (H/A)</span>
      </div>
    </button>
  );
}

