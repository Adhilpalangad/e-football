import { GitBranch, CheckCircle2, Clock } from 'lucide-react';
import { useTournament } from '../context/TournamentContext.jsx';
import { POOL_IDS } from '../data/pools.js';
import KnockoutBracket from '../components/KnockoutBracket.jsx';
import PlayerAvatar from '../components/PlayerAvatar.jsx';

export default function Knockout() {
  const { standings, resolvedKnockout, openMatchDetails } = useTournament();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700">
            <GitBranch className="h-4 w-4" />
            Elimination Bracket
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-950">
            Knockout Stage
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Top two players from each pool qualify automatically. Winners progress from
            Quarter Finals through to the Championship Final.
          </p>
        </div>

        <div className="text-xs font-semibold text-zinc-600 bg-white border border-zinc-200 rounded-lg px-3.5 py-2 self-start">
          Cross-Pool Format: 1A v 2B · 1C v 2D · 1B v 2A · 1D v 2C
        </div>
      </div>

      {/* Interactive Bracket */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 shadow-sm">
        <KnockoutBracket
          matches={resolvedKnockout}
          onSelectMatch={(match) => openMatchDetails(match, 'knockout')}
        />
      </section>

      {/* Pool Qualification Tracker */}
      <section>
        <h2 className="mb-4 font-display text-2xl font-bold uppercase tracking-tight text-zinc-950">
          Qualification Tracker (Top 2 Per Pool)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {POOL_IDS.map((poolId) => {
            const rows = standings[poolId] || [];
            const anyPlayed = rows.some((r) => r.mp > 0);
            const poolDone = rows[0]?.poolCompleted;

            return (
              <div
                key={poolId}
                className="rounded-xl border border-zinc-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
                  <span className="font-display text-base font-bold uppercase tracking-wide text-zinc-950">
                    Pool {poolId}
                  </span>
                  {poolDone ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirmed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      <Clock className="h-3.5 w-3.5" />
                      {anyPlayed ? 'Projected' : 'Awaiting Play'}
                    </span>
                  )}
                </div>

                {[0, 1].map((idx) => {
                  const row = rows[idx];
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono-num text-xs font-bold text-emerald-700">
                          #{idx + 1}
                        </span>
                        <PlayerAvatar
                          name={anyPlayed ? row?.player : null}
                          size="xs"
                        />
                        <span className="text-xs font-bold text-zinc-900 truncate">
                          {anyPlayed ? row?.player : `Pool ${poolId} #${idx + 1}`}
                        </span>
                      </div>
                      {anyPlayed && row && (
                        <span className="font-mono-num text-xs font-bold text-zinc-600">
                          {row.pts} pts
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

