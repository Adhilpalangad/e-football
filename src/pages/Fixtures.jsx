import { useMemo, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { useTournament } from '../context/TournamentContext.jsx';
import { POOL_IDS } from '../data/pools.js';
import MatchCard from '../components/MatchCard.jsx';

const POOL_FILTERS = [
  { id: 'ALL', label: 'All Pools' },
  { id: 'A', label: 'Pool A' },
  { id: 'B', label: 'Pool B' },
  { id: 'C', label: 'Pool C' },
  { id: 'D', label: 'Pool D' },
];

const STATUS_FILTERS = [
  { id: 'ALL', label: 'All Fixtures' },
  { id: 'UPCOMING', label: 'Upcoming' },
  { id: 'COMPLETED', label: 'Completed' },
];

const LEG_FILTERS = [
  { id: 'ALL', label: 'All Legs' },
  { id: 1, label: 'Leg 1' },
  { id: 2, label: 'Leg 2' },
];

export default function Fixtures() {
  const { state, openMatchDetails } = useTournament();
  const [poolFilter, setPoolFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [legFilter, setLegFilter] = useState('ALL');

  const filteredFixtures = useMemo(() => {
    return state.matches.filter((m) => {
      if (poolFilter !== 'ALL' && m.pool !== poolFilter) return false;
      if (legFilter !== 'ALL' && m.leg !== legFilter) return false;
      if (statusFilter === 'UPCOMING' && m.status === 'Finished') return false;
      if (statusFilter === 'COMPLETED' && m.status !== 'Finished') return false;
      return true;
    });
  }, [state.matches, poolFilter, legFilter, statusFilter]);

  const groupedByPool = useMemo(() => {
    if (poolFilter !== 'ALL') {
      return [{ poolId: poolFilter, fixtures: filteredFixtures }];
    }
    return POOL_IDS.map((id) => ({
      poolId: id,
      fixtures: filteredFixtures.filter((m) => m.pool === id),
    })).filter((g) => g.fixtures.length > 0);
  }, [poolFilter, filteredFixtures]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700">
            <CalendarDays className="h-4 w-4" />
            Round-Robin Schedule
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-950">
            Group Stage Fixtures
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Complete 48-match Home & Away schedule across Pools A, B, C, and D (12 ties
            per pool — each player meets every opponent once Home and once Away).
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 bg-white border border-zinc-200 rounded-lg px-3.5 py-2 self-start">
          <span className="font-mono-num font-bold text-zinc-950">
            {filteredFixtures.length}
          </span>
          <span>Fixtures Displayed</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Pool Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {POOL_FILTERS.map((f) => {
            const active = poolFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setPoolFilter(f.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-950 text-white'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Leg Filters */}
          <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white p-1">
            {LEG_FILTERS.map((lf) => {
              const active = legFilter === lf.id;
              return (
                <button
                  key={String(lf.id)}
                  type="button"
                  onClick={() => setLegFilter(lf.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {lf.label}
                </button>
              );
            })}
          </div>

          {/* Status Filters */}
          <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white p-1">
            {STATUS_FILTERS.map((sf) => {
              const active = statusFilter === sf.id;
              return (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => setStatusFilter(sf.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-950 text-white'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {sf.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fixtures List Grouped by Pool */}
      {groupedByPool.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-sm font-bold text-zinc-800">No fixtures match this filter</p>
          <p className="mt-1 text-xs text-zinc-500">
            Try resetting the status or pool filter above.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {groupedByPool.map(({ poolId, fixtures }) => (
            <section key={poolId}>
              <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-zinc-950 font-display text-sm font-extrabold text-white">
                    {poolId}
                  </span>
                  <h2 className="font-display text-xl font-bold uppercase tracking-wide text-zinc-950">
                    Pool {poolId} Fixtures
                  </h2>
                </div>
                <span className="text-xs font-semibold text-zinc-500">
                  {fixtures.filter((f) => f.status === 'Finished').length}/{fixtures.length}{' '}
                  Completed
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {fixtures.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    onClick={(m) => openMatchDetails(m, 'group')}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

