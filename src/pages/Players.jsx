import { useMemo, useState } from 'react';
import { Users, Search, ArrowLeft } from 'lucide-react';
import { useTournament } from '../context/TournamentContext.jsx';
import { POOL_IDS } from '../data/pools.js';
import PlayerAvatar from '../components/PlayerAvatar.jsx';
import MatchCard from '../components/MatchCard.jsx';

export default function Players() {
  const {
    state,
    statistics,
    standings,
    selectedPlayerName,
    setSelectedPlayerName,
    openMatchDetails,
  } = useTournament();

  const [poolFilter, setPoolFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const playerStatsMap = useMemo(() => {
    return Object.fromEntries(statistics.allPlayers.map((p) => [p.name, p]));
  }, [statistics.allPlayers]);

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.players.filter((p) => {
      if (poolFilter !== 'ALL' && p.pool !== poolFilter) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.players, poolFilter, search]);

  const focusedPlayer = selectedPlayerName
    ? state.players.find((p) => p.name === selectedPlayerName)
    : null;

  if (focusedPlayer) {
    const pStat = playerStatsMap[focusedPlayer.name];
    const poolRows = standings[focusedPlayer.pool] || [];
    const poolRow = poolRows.find((r) => r.player === focusedPlayer.name);
    const playerMatches = state.matches.filter(
      (m) => m.playerA === focusedPlayer.name || m.playerB === focusedPlayer.name
    );

    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        <button
          type="button"
          onClick={() => setSelectedPlayerName(null)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:border-zinc-900 hover:text-zinc-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          All 16 Players
        </button>

        {/* Player Profile Banner */}
        <div className="rounded-2xl bg-zinc-950 p-6 sm:p-8 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <PlayerAvatar
              name={focusedPlayer.name}
              size="2xl"
              dark
              ringClass="ring-2 ring-emerald-400 ring-offset-4 ring-offset-zinc-950"
            />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2.5 mb-2">
                <span className="rounded bg-white px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-zinc-950">
                  Pool {focusedPlayer.pool}
                </span>
                {poolRow && (
                  <span className="rounded bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-300">
                    Rank #{poolRow.rank} in Pool {focusedPlayer.pool}
                  </span>
                )}
                {poolRow?.qualified && (
                  <span className="rounded bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    Knockout Qualified
                  </span>
                )}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight">
                {focusedPlayer.name}
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                Official Tournament Competitor Profile
              </p>
            </div>
          </div>

          {/* Metrics Row */}
          {pStat && (
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 border-t border-zinc-800 pt-6">
              <ProfileStat label="MP" value={pStat.mp} />
              <ProfileStat label="Wins" value={pStat.wins} />
              <ProfileStat label="Draws" value={pStat.draws} />
              <ProfileStat label="Losses" value={pStat.losses} />
              <ProfileStat label="GF" value={pStat.goalsScored} />
              <ProfileStat label="GA" value={pStat.goalsConceded} />
              <ProfileStat
                label="GD"
                value={
                  pStat.goalDifference > 0
                    ? `+${pStat.goalDifference}`
                    : pStat.goalDifference
                }
              />
              <ProfileStat label="Clean Sheets" value={pStat.cleanSheets} accent />
            </div>
          )}
        </div>

        {/* Player's Group Fixtures */}
        <section>
          <h2 className="mb-4 font-display text-2xl font-bold uppercase tracking-tight text-zinc-950">
            Group Stage Schedule & Results
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {playerMatches.map((m) => (
              <MatchCard
                key={m.id}
                match={m}
                onClick={(match) => openMatchDetails(match, 'group')}
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="border-b border-zinc-200 pb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-700">
            <Users className="h-4 w-4" />
            Tournament Roster
          </div>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-950">
            16 Contenders
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Click any player card to inspect their match schedule, standings, and recorded
            statistics.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search player..."
            className="w-full rounded-lg border border-zinc-300 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
          />
        </div>
      </div>

      {/* Pool Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {['ALL', ...POOL_IDS].map((id) => {
          const active = poolFilter === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setPoolFilter(id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                active
                  ? 'bg-zinc-950 text-white'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
              }`}
            >
              {id === 'ALL' ? 'All Pools (16)' : `Pool ${id}`}
            </button>
          );
        })}
      </div>

      {/* Players Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredPlayers.map((player) => {
          const pStat = playerStatsMap[player.name];
          const poolRow = standings[player.pool]?.find((r) => r.player === player.name);

          return (
            <button
              key={player.id}
              type="button"
              onClick={() => setSelectedPlayerName(player.name)}
              className="group flex flex-col rounded-xl border border-zinc-200 bg-white p-5 text-left transition-all duration-200 hover:border-zinc-950 hover:shadow-md cursor-pointer"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="rounded bg-zinc-950 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Pool {player.pool}
                </span>
                {poolRow && (
                  <span
                    className={`font-mono-num text-xs font-bold ${
                      poolRow.isTopTwo ? 'text-emerald-700' : 'text-zinc-400'
                    }`}
                  >
                    #{poolRow.rank}
                  </span>
                )}
              </div>

              <div className="flex flex-col items-center text-center py-2">
                <PlayerAvatar
                  name={player.name}
                  size="xl"
                  ringClass="ring-2 ring-zinc-200 group-hover:ring-zinc-950 transition-all"
                />
                <h3 className="mt-3 font-display text-xl font-bold uppercase tracking-wide text-zinc-950">
                  {player.name}
                </h3>
                <p className="text-xs font-medium text-zinc-500">
                  {poolRow?.pts ?? 0} PTS · {pStat?.mp ?? 0} MP
                </p>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-zinc-100 pt-3 text-center">
                <div>
                  <p className="text-[10px] font-bold uppercase text-zinc-400">W-D-L</p>
                  <p className="font-mono-num text-xs font-bold text-zinc-800">
                    {pStat?.wins ?? 0}-{pStat?.draws ?? 0}-{pStat?.losses ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-zinc-400">Goals</p>
                  <p className="font-mono-num text-xs font-bold text-zinc-800">
                    {pStat?.goalsScored ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase text-zinc-400">GD</p>
                  <p className="font-mono-num text-xs font-bold text-zinc-800">
                    {(pStat?.goalDifference ?? 0) > 0
                      ? `+${pStat.goalDifference}`
                      : pStat?.goalDifference ?? 0}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ProfileStat({ label, value, accent = false }) {
  return (
    <div
      className={`rounded-lg border px-3 py-2.5 ${
        accent
          ? 'border-emerald-500/30 bg-emerald-500/10'
          : 'border-zinc-800 bg-zinc-900'
      }`}
    >
      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
        {label}
      </p>
      <p
        className={`mt-0.5 font-mono-num text-lg font-extrabold ${
          accent ? 'text-emerald-400' : 'text-white'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

