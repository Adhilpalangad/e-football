import { useMemo, useState } from 'react';
import { Radio, Search } from 'lucide-react';
import { useTournament } from '../context/TournamentContext.jsx';
import { classifyMatchBucket } from '../utils/dateUtils.js';
import MatchCard from '../components/MatchCard.jsx';

const TABS = [
  { id: 'all', label: 'All Matches' },
  { id: 'live', label: 'Live' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'finished', label: 'Completed' },
];

export default function Matches() {
  const { state, resolvedKnockout, openMatchDetails } = useTournament();
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');

  const allMatches = useMemo(() => {
    const group = state.matches.map((m) => ({ ...m, isKnockout: false }));
    const ko = resolvedKnockout.map((m) => ({ ...m, isKnockout: true }));
    return [...group, ...ko];
  }, [state.matches, resolvedKnockout]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allMatches.filter((m) => {
      if (activeTab === 'live' && m.status !== 'Live') return false;
      if (activeTab === 'today' && classifyMatchBucket(m) !== 'today') return false;
      if (activeTab === 'tomorrow' && classifyMatchBucket(m) !== 'tomorrow') return false;
      if (activeTab === 'scheduled' && (!m.date || m.status === 'Finished')) return false;
      if (activeTab === 'finished' && m.status !== 'Finished') return false;

      if (q) {
        const pA = (m.playerA || m.slotAInfo?.label || '').toLowerCase();
        const pB = (m.playerB || m.slotBInfo?.label || '').toLowerCase();
        const pool = (m.pool ? `pool ${m.pool}` : m.round || '').toLowerCase();
        return pA.includes(q) || pB.includes(q) || pool.includes(q);
      }
      return true;
    });
  }, [allMatches, activeTab, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-zinc-200 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700">
            <Radio className="h-4 w-4" />
            Live & Scheduled
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-950">
            Match Centre
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Track live ties, scheduled kick-offs, and final scores across Group & Knockout
            stages.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by player or pool..."
            className="w-full rounded-lg border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
          />
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                active
                  ? 'bg-zinc-950 text-white'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Match Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-sm font-bold text-zinc-800">No matching ties found</p>
          <p className="mt-1 text-xs text-zinc-500">
            Try switching filter tabs or clearing your search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((match) => (
            <MatchCard
              key={match.id}
              match={match}
              isKnockout={match.isKnockout}
              onClick={(m) =>
                openMatchDetails(m, m.isKnockout ? 'knockout' : 'group')
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

