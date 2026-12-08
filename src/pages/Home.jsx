import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Flame,
  Goal,
  Shield,
  Sparkles,
  TrendingUp,
  Trophy,
  AlertCircle,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext.jsx';
import { POOL_IDS } from '../data/pools.js';
import { classifyMatchBucket } from '../utils/dateUtils.js';
import MatchCard from '../components/MatchCard.jsx';
import HighlightCard from '../components/HighlightCard.jsx';
import PointsTable from '../components/PointsTable.jsx';
import PoolCard from '../components/PoolCard.jsx';
import StatCard from '../components/StatCard.jsx';

const MATCH_CENTRE_TABS = [
  { id: 'all', label: 'All Featured' },
  { id: 'today', label: "Today's Matches" },
  { id: 'tomorrow', label: "Tomorrow's Matches" },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'finished', label: 'Recent Results' },
];

export default function Home() {
  const {
    state,
    standings,
    resolvedKnockout,
    statistics,
    latestResults,
    computedStage,
    openMatchDetails,
    navigate,
    navigateToPool,
    navigateToPlayer,
  } = useTournament();

  const [matchTab, setMatchTab] = useState('all');

  const completedGroupCount = state.matches.filter(
    (m) => m.status === 'Finished'
  ).length;
  const scheduledCount = state.matches.filter((m) => Boolean(m.date)).length;
  const liveMatches = [
    ...state.matches.filter((m) => m.status === 'Live'),
    ...resolvedKnockout
      .filter((m) => m.status === 'Live')
      .map((m) => ({ ...m, isKnockout: true })),
  ];

  const bucketedMatches = useMemo(() => {
    const allGroup = state.matches;
    const today = allGroup.filter((m) => classifyMatchBucket(m) === 'today');
    const tomorrow = allGroup.filter((m) => classifyMatchBucket(m) === 'tomorrow');
    const upcoming = allGroup.filter((m) => classifyMatchBucket(m) === 'upcoming');
    const finished = latestResults;

    return { today, tomorrow, upcoming, finished };
  }, [state.matches, latestResults]);

  const displayedMatches = useMemo(() => {
    if (matchTab === 'today') return bucketedMatches.today;
    if (matchTab === 'tomorrow') return bucketedMatches.tomorrow;
    if (matchTab === 'upcoming') return bucketedMatches.upcoming.slice(0, 6);
    if (matchTab === 'finished') return bucketedMatches.finished.slice(0, 6);

    // 'all': show live/today first, then tomorrow, then scheduled upcoming, then unscheduled upcoming
    const combined = [
      ...liveMatches,
      ...bucketedMatches.today.filter((m) => m.status !== 'Live'),
      ...bucketedMatches.tomorrow,
      ...bucketedMatches.upcoming.filter((m) => Boolean(m.date)),
      ...bucketedMatches.finished.slice(0, 3),
      ...bucketedMatches.upcoming.filter((m) => !m.date),
    ];
    // Deduplicate by id
    const seen = new Set();
    return combined
      .filter((m) => {
        if (seen.has(m.id)) return false;
        seen.add(m.id);
        return true;
      })
      .slice(0, 6);
  }, [matchTab, bucketedMatches, liveMatches]);

  return (
    <div className="space-y-12 pb-16">
      {/* A. Tournament Header */}
      <section className="bg-zinc-950 text-white border-b border-zinc-800">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-400 ring-1 ring-emerald-500/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {state.tournamentInfo.status}
                </span>
                <span className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                  {computedStage}
                </span>
                <span className="text-xs font-medium text-zinc-400">
                  Season {state.tournamentInfo.season}
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight leading-[0.95]">
                {state.tournamentInfo.title}
              </h1>
              <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
                16 contenders across 4 pools battling through 48 home-and-away fixtures for
                8 Knockout Stage berths. Official fixtures, live standings, and verified
                player metrics.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('fixtures')}
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-zinc-200 transition-colors cursor-pointer"
                >
                  <CalendarDays className="h-4 w-4" />
                  All 48 Fixtures
                </button>
                <button
                  type="button"
                  onClick={() => navigate('knockout')}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:border-zinc-500 hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Knockout Bracket
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Compact Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-3">
              <HeaderStat label="Players" value="16" sub="4 Pools" />
              <HeaderStat
                label="Group Played"
                value={`${completedGroupCount}/48`}
                sub="Home & Away"
              />
              <HeaderStat
                label="Scheduled"
                value={`${scheduledCount}/48`}
                sub="Dates Set"
              />
              <HeaderStat
                label="Qualifiers"
                value="Top 2"
                sub="Per Pool"
                accent
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        {/* B. Featured Match / Match Centre */}
        <section>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                Match Centre
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-zinc-950">
                Fixtures & Live Schedule
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigate('matches')}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:text-zinc-950 cursor-pointer self-start sm:self-auto"
            >
              Open Full Match Centre
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-1">
            {MATCH_CENTRE_TABS.map((tab) => {
              const count =
                tab.id === 'today'
                  ? bucketedMatches.today.length
                  : tab.id === 'tomorrow'
                  ? bucketedMatches.tomorrow.length
                  : tab.id === 'upcoming'
                  ? bucketedMatches.upcoming.length
                  : tab.id === 'finished'
                  ? bucketedMatches.finished.length
                  : null;
              const isActive = matchTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMatchTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-zinc-950 text-white'
                      : 'bg-white text-zinc-600 border border-zinc-200 hover:border-zinc-400 hover:text-zinc-950'
                  }`}
                >
                  <span>{tab.label}</span>
                  {count !== null && (
                    <span
                      className={`font-mono-num rounded-full px-1.5 py-0.5 text-[10px] ${
                        isActive ? 'bg-zinc-800 text-zinc-200' : 'bg-zinc-100 text-zinc-600'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {displayedMatches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
              <CalendarDays className="mx-auto h-8 w-8 text-zinc-400 mb-2" />
              <p className="text-sm font-bold text-zinc-800">
                No matches in this category yet
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {matchTab === 'today' || matchTab === 'tomorrow'
                  ? 'All unscheduled fixtures currently display DATE TO BE ANNOUNCED until set by the Admin.'
                  : 'Results will appear here once matches are completed.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  isKnockout={Boolean(match.isKnockout)}
                  onClick={(m) =>
                    openMatchDetails(m, m.isKnockout ? 'knockout' : 'group')
                  }
                />
              ))}
            </div>
          )}
        </section>

        {/* C. Latest Results & Match Highlights */}
        <section>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                Matchday Headlines
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-zinc-950">
                Latest Results & Match Highlights
              </h2>
            </div>
            {latestResults.length > 0 && (
              <span className="text-xs font-semibold text-zinc-500">
                {latestResults.length} Completed{' '}
                {latestResults.length === 1 ? 'Match' : 'Matches'}
              </span>
            )}
          </div>

          {latestResults.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 bg-white p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-white">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold uppercase tracking-tight text-zinc-950">
                    Kick-Off Awaits — Automatic Highlights Ready
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600 max-w-xl">
                    As soon as the first match result is entered in the Admin Panel, match
                    headlines, score cards, standings, and verified player statistics will
                    appear here automatically.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('fixtures')}
                className="shrink-0 rounded-lg border border-zinc-300 bg-zinc-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-900 hover:bg-zinc-950 hover:text-white transition-colors cursor-pointer"
              >
                Browse Fixtures
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-6">
                <HighlightCard
                  match={latestResults[0]}
                  featured
                  onClick={(m) =>
                    openMatchDetails(m, m.isKnockout ? 'knockout' : 'group')
                  }
                />
              </div>
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                {latestResults.slice(1, 3).map((match) => (
                  <HighlightCard
                    key={match.id}
                    match={match}
                    onClick={(m) =>
                      openMatchDetails(m, m.isKnockout ? 'knockout' : 'group')
                    }
                  />
                ))}
                {latestResults.length === 1 && (
                  <div className="flex items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center text-xs text-zinc-500">
                    Additional match highlights will appear as more results are recorded.
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* F. Pool Overview */}
        <section>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                Competition Structure
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-zinc-950">
                Pool Overview
              </h2>
            </div>
            <p className="text-xs font-medium text-zinc-500">
              Click any pool to inspect its complete fixtures and standings table
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {POOL_IDS.map((poolId) => (
              <PoolCard
                key={poolId}
                poolId={poolId}
                rows={standings[poolId]}
                matches={state.matches}
                onClick={navigateToPool}
              />
            ))}
          </div>
        </section>

        {/* D. Points Table (4 Separate Pools) */}
        <section>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                League Standings
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-zinc-950">
                Group Stage Points Tables
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('points-table')}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:text-zinc-950 cursor-pointer self-start sm:self-auto"
            >
              Detailed Standings
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {POOL_IDS.map((poolId) => (
              <PointsTable
                key={poolId}
                poolId={poolId}
                rows={standings[poolId]}
                onSelectPool={navigateToPool}
                onSelectPlayer={navigateToPlayer}
              />
            ))}
          </div>
        </section>

        {/* E. Player Statistics */}
        <section>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-700">
                Verified Performance Data
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-zinc-950">
                Tournament Statistics
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('statistics')}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:text-zinc-950 cursor-pointer self-start sm:self-auto"
            >
              Full Leaderboard
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            <StatCard
              title="Top Scorers"
              subtitle="Recorded player goals"
              icon={Goal}
              items={statistics.topScorers}
              valueKey="recordedGoals"
              onSelectPlayer={navigateToPlayer}
            />
            <StatCard
              title="Most Wins"
              subtitle="Matches won"
              icon={Trophy}
              items={statistics.mostWins}
              valueKey="wins"
              onSelectPlayer={navigateToPlayer}
            />
            <StatCard
              title="Best Goal Difference"
              subtitle="Net goal margin"
              icon={TrendingUp}
              items={statistics.bestGoalDifference}
              valueKey="goalDifference"
              formatValue={(val) => (val > 0 ? `+${val}` : `${val}`)}
              onSelectPlayer={navigateToPlayer}
            />
            <StatCard
              title="Most Clean Sheets"
              subtitle="Recorded shutouts"
              icon={Shield}
              items={statistics.mostCleanSheets}
              valueKey="cleanSheets"
              onSelectPlayer={navigateToPlayer}
            />
            <StatCard
              title="Most Goals Scored"
              subtitle="Total goals for"
              icon={Flame}
              items={statistics.mostGoalsScored}
              valueKey="goalsScored"
              onSelectPlayer={navigateToPlayer}
            />
            <StatCard
              title="Most Goals Conceded"
              subtitle="Total goals against"
              icon={AlertCircle}
              items={statistics.mostGoalsConceded}
              valueKey="goalsConceded"
              onSelectPlayer={navigateToPlayer}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function HeaderStat({ label, value, sub, accent = false }) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 ${
        accent
          ? 'border-emerald-500/30 bg-emerald-500/10'
          : 'border-zinc-800 bg-zinc-900/90'
      }`}
    >
      <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
        {label}
      </p>
      <p
        className={`mt-1 font-mono-num text-xl font-extrabold ${
          accent ? 'text-emerald-400' : 'text-white'
        }`}
      >
        {value}
      </p>
      <p className="text-[11px] text-zinc-500">{sub}</p>
    </div>
  );
}
