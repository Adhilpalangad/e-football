import { Table2 } from 'lucide-react';
import { useTournament } from '../context/TournamentContext.jsx';
import { POOL_IDS } from '../data/pools.js';
import PointsTable from '../components/PointsTable.jsx';
import MatchCard from '../components/MatchCard.jsx';

export default function PointsTablePage() {
  const {
    state,
    standings,
    selectedPoolFilter,
    setSelectedPoolFilter,
    openMatchDetails,
    navigateToPlayer,
  } = useTournament();

  const poolsToShow =
    selectedPoolFilter === 'ALL' ? POOL_IDS : [selectedPoolFilter];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700">
            <Table2 className="h-4 w-4" />
            Official League Standings
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-950">
            Points Table
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Win = 3 pts · Draw = 1 pt · Loss = 0 pts. Tiebreakers: Points, Goal Difference,
            Goals For. Top 2 qualify.
          </p>
        </div>

        {/* Pool Switcher */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL', ...POOL_IDS].map((id) => {
            const active = selectedPoolFilter === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedPoolFilter(id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-950 text-white'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
                }`}
              >
                {id === 'ALL' ? 'All Pools' : `Pool ${id}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Standings Grid */}
      <div
        className={`grid gap-6 ${
          selectedPoolFilter === 'ALL' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
        }`}
      >
        {poolsToShow.map((poolId) => (
          <PointsTable
            key={poolId}
            poolId={poolId}
            rows={standings[poolId]}
            onSelectPool={
              selectedPoolFilter === 'ALL' ? setSelectedPoolFilter : undefined
            }
            onSelectPlayer={navigateToPlayer}
          />
        ))}
      </div>

      {/* When viewing a single pool, also show all 12 of its Home & Away fixtures */}
      {selectedPoolFilter !== 'ALL' && (
        <section className="pt-4">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-2.5">
            <h2 className="font-display text-xl font-bold uppercase tracking-wide text-zinc-950">
              Pool {selectedPoolFilter} Complete Fixtures
            </h2>
            <button
              type="button"
              onClick={() => setSelectedPoolFilter('ALL')}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-950 cursor-pointer"
            >
              Show All Pools
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.matches
              .filter((m) => m.pool === selectedPoolFilter)
              .map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  onClick={(m) => openMatchDetails(m, 'group')}
                />
              ))}
          </div>
        </section>
      )}
    </div>
  );
}

