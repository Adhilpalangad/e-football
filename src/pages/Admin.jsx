import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  CloudOff,
  Download,
  GitBranch,
  Image as ImageIcon,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldAlert,
  Table2,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext.jsx';
import { POOL_IDS, POOLS_CONFIG } from '../data/pools.js';
import {
  formatScheduleLabel,
  getLocalTodayISO,
  getLocalTomorrowISO,
} from '../utils/dateUtils.js';
import {
  downloadFixturesImage,
  downloadLeadersImage,
  downloadPointsTableImage,
  getScheduledGroupMatches,
} from '../utils/fixtureImageExporter.js';
import PlayerAvatar from '../components/PlayerAvatar.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

const ADMIN_TABS = [
  { id: 'fixtures', label: 'Manage Fixtures', icon: CalendarClock },
  { id: 'results', label: 'Enter Results', icon: ClipboardCheck },
  { id: 'knockout', label: 'Knockout Stage', icon: GitBranch },
  { id: 'management', label: 'Tournament Data', icon: Settings },
];

export default function Admin() {
  const {
    state,
    standings,
    statistics,
    syncStatus,
    syncError,
    resolvedKnockout,
    isAdminAuthenticated,
    setIsAdminAuthenticated,
    updateGroupMatchSchedule,
    submitGroupMatchResult,
    resetGroupMatchResult,
    updateKnockoutMatch,
    updateTournamentInfo,
    resetTournament,
    importTournamentData,
  } = useTournament();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState('fixtures');
  const [toast, setToast] = useState('');
  const [exportingType, setExportingType] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === (state.adminPin || '2026')) {
      setIsAdminAuthenticated(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect PIN. Try 2026.');
    }
  };

  if (!isAdminAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:py-24">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-950 text-white">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-center font-display text-2xl font-extrabold uppercase tracking-tight text-zinc-950">
            Admin Control Access
          </h1>
          <p className="mt-1.5 text-center text-xs text-zinc-500">
            Enter tournament organizer PIN to schedule fixtures, record scores, and manage
            knockout ties.
          </p>

          <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-[11px] text-zinc-600 flex items-start gap-2">
            <ShieldAlert className="h-4 w-4 text-zinc-500 shrink-0 mt-0.5" />
            <span>
              Frontend-only access gate (browser LocalStorage mode — not server-side
              security). Default PIN: <strong className="text-zinc-950">2026</strong>
            </span>
          </div>

          <form onSubmit={handlePinSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-pin"
                className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5"
              >
                Access PIN
              </label>
              <input
                id="admin-pin"
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN (2026)"
                className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm font-mono-num tracking-widest focus:border-zinc-950 focus:outline-none"
                autoFocus
              />
              {pinError && (
                <p className="mt-1.5 text-xs font-semibold text-red-600">{pinError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-zinc-950 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Unlock Admin Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Dashboard stats
  const totalPlayers = state.players.length;
  const totalGroupFixtures = state.matches.length;
  const completedGroup = state.matches.filter((m) => m.status === 'Finished').length;
  const upcomingGroup = totalGroupFixtures - completedGroup;
  const withoutDates = state.matches.filter((m) => !m.date).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200 pb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Organizer Console
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-zinc-950">
            Tournament Admin Panel
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            All changes sync in real time via Firebase Firestore across every device (with
            LocalStorage offline cache).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold ${
              syncStatus === 'synced'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : syncStatus === 'error'
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-zinc-200 bg-zinc-100 text-zinc-700'
            }`}
          >
            {syncStatus === 'synced' && <Cloud className="h-3.5 w-3.5 text-emerald-600" />}
            {syncStatus === 'connecting' && (
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-zinc-500" />
            )}
            {syncStatus === 'error' && <CloudOff className="h-3.5 w-3.5 text-red-600" />}
            <span>
              {syncStatus === 'synced'
                ? 'Firebase Live Synced'
                : syncStatus === 'error'
                ? 'Sync Error'
                : 'Connecting to Firebase...'}
            </span>
          </span>

          <button
            type="button"
            onClick={() => setIsAdminAuthenticated(false)}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Lock Panel
          </button>
        </div>
      </div>

      {syncStatus === 'error' && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800">
          <p className="font-bold">Firebase Sync Warning: {syncError}</p>
          <p className="mt-1 text-red-700">
            Make sure Cloud Firestore is created in your Firebase Console (project{' '}
            <code>efootball-51cea</code>) and its security rules allow read/write access.
            Changes are currently saved locally in your browser.
          </p>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-3 text-xs font-semibold text-white shadow-xl ring-1 ring-emerald-500/40">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Admin Dashboard KPIs */}
      <section className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <KpiBox label="Total Players" value={totalPlayers} />
          <KpiBox label="Group Fixtures" value={totalGroupFixtures} />
          <KpiBox label="Completed" value={completedGroup} accent />
          <KpiBox label="Upcoming" value={upcomingGroup} />
          <KpiBox label="Without Dates" value={withoutDates} />
        </div>

        {/* Pool-wise Progress */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {POOL_IDS.map((poolId) => {
            const done = state.matches.filter(
              (m) => m.pool === poolId && m.status === 'Finished'
            ).length;
            const pct = Math.round((done / 12) * 100);
            return (
              <div
                key={poolId}
                className="rounded-xl border border-zinc-200 bg-white p-4"
              >
                <div className="flex items-center justify-between text-xs font-bold mb-2">
                  <span className="uppercase tracking-wider text-zinc-900">
                    Pool {poolId} Progress
                  </span>
                  <span className="font-mono-num text-zinc-600">{done}/12</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Admin-Only Graphic Exports */}
        <AdminExportsBar
          matches={state.matches}
          standings={standings}
          statistics={statistics}
          exportingType={exportingType}
          setExportingType={setExportingType}
          showToast={showToast}
        />
      </section>

      {/* Admin Section Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-zinc-200">
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                active
                  ? 'border-zinc-950 text-zinc-950'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Views */}
      {activeTab === 'fixtures' && (
        <ManageFixturesSection
          matches={state.matches}
          onSave={updateGroupMatchSchedule}
          showToast={showToast}
        />
      )}

      {activeTab === 'results' && (
        <EnterResultsSection
          matches={state.matches}
          onSubmit={submitGroupMatchResult}
          onReset={resetGroupMatchResult}
          showToast={showToast}
        />
      )}

      {activeTab === 'knockout' && (
        <KnockoutAdminSection
          knockoutMatches={resolvedKnockout}
          players={state.players}
          onUpdate={updateKnockoutMatch}
          showToast={showToast}
        />
      )}

      {activeTab === 'management' && (
        <TournamentManagementSection
          state={state}
          onUpdateInfo={updateTournamentInfo}
          onReset={resetTournament}
          onImport={importTournamentData}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function KpiBox({ label, value, accent = false }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
        {label}
      </p>
      <p
        className={`mt-1 font-mono-num text-2xl font-extrabold ${
          accent ? 'text-emerald-700' : 'text-zinc-950'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function AdminExportsBar({
  matches,
  standings,
  statistics,
  exportingType,
  setExportingType,
  showToast,
}) {
  const scheduledCount = useMemo(
    () => getScheduledGroupMatches(matches).length,
    [matches]
  );

  const runExport = async (type, fn, successMsg) => {
    if (exportingType) return;
    setExportingType(type);
    try {
      const res = await fn();
      if (res?.ok === false && res?.reason === 'no_scheduled') {
        showToast('No scheduled matches yet — assign dates first');
      } else {
        showToast(successMsg);
      }
    } finally {
      setExportingType('');
    }
  };

  const items = [
    {
      id: 'fixtures',
      title: 'Scheduled Fixtures',
      desc:
        scheduledCount === 0
          ? 'Assign dates first to export'
          : `${scheduledCount} scheduled match${scheduledCount === 1 ? '' : 'es'} pool-wise`,
      buttonLabel: `Fixtures PNG (${scheduledCount})`,
      icon: ImageIcon,
      onClick: () =>
        runExport(
          'fixtures',
          () => downloadFixturesImage(matches),
          'Scheduled fixtures PNG downloaded'
        ),
    },
    {
      id: 'standings',
      title: 'Current Points Table',
      desc: 'All 4 pools (MP, W, D, L, GF, GA, GD, PTS)',
      buttonLabel: 'Points Table PNG',
      icon: Table2,
      onClick: () =>
        runExport(
          'standings',
          () => downloadPointsTableImage(standings),
          'Points table PNG downloaded'
        ),
    },
    {
      id: 'leaders',
      title: 'Tournament Leaders',
      desc: 'Top Scorer, Most Wins & Clean Sheets (3-in-1)',
      buttonLabel: 'Leaders PNG',
      icon: Trophy,
      onClick: () =>
        runExport(
          'leaders',
          () => downloadLeadersImage(statistics),
          'Tournament leaders PNG downloaded'
        ),
    },
  ];

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-3.5">
        <div>
          <h2 className="font-display text-base font-bold uppercase tracking-wider text-zinc-950">
            Broadcast Graphics Export
          </h2>
          <p className="text-[11px] text-zinc-500">
            Admin-only high-resolution PNG downloads ready to share
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {items.map((item) => {
          const Icon = item.icon;
          const isBusy = exportingType === item.id;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5"
            >
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-zinc-950">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-zinc-500 leading-snug">{item.desc}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={item.onClick}
                disabled={Boolean(exportingType)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {isBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5" />
                )}
                <span>{isBusy ? 'Generating...' : item.buttonLabel}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MatchDateSelector({ date, onChange, label = 'Match Date' }) {
  const todayISO = getLocalTodayISO();
  const tomorrowISO = getLocalTomorrowISO();
  const isToday = date === todayISO;
  const isTomorrow = date === tomorrowISO;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700">
          {label}
        </label>
        <span className="text-[11px] font-medium text-zinc-400">
          9:00 PM – 9:00 PM Window
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChange(todayISO)}
          className={`rounded-lg border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
            isToday
              ? 'border-zinc-950 bg-zinc-950 text-white'
              : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:bg-zinc-100'
          }`}
        >
          Today
        </button>
        <button
          type="button"
          onClick={() => onChange(tomorrowISO)}
          className={`rounded-lg border px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
            isTomorrow
              ? 'border-zinc-950 bg-zinc-950 text-white'
              : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-400 hover:bg-zinc-100'
          }`}
        >
          Tomorrow
        </button>
      </div>

      <input
        type="date"
        value={date}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-950 focus:outline-none"
      />
    </div>
  );
}

/* ============================================================
   A. Manage Fixtures Section
   ============================================================ */
function ManageFixturesSection({ matches, onSave, showToast }) {
  const [poolFilter, setPoolFilter] = useState('ALL');
  const [selectedId, setSelectedId] = useState(matches[0]?.id || 'A-1');

  const filtered = useMemo(
    () =>
      poolFilter === 'ALL' ? matches : matches.filter((m) => m.pool === poolFilter),
    [matches, poolFilter]
  );

  const selectedMatch =
    matches.find((m) => m.id === selectedId) || filtered[0] || matches[0];

  const [date, setDate] = useState(selectedMatch?.date || '');
  const [time, setTime] = useState(selectedMatch?.time || '');
  const [status, setStatus] = useState(selectedMatch?.status || 'Upcoming');

  useEffect(() => {
    if (selectedMatch) {
      setDate(selectedMatch.date || '');
      setTime(selectedMatch.time || '');
      setStatus(selectedMatch.status || 'Upcoming');
    }
  }, [selectedMatch]);

  const handleSave = (e) => {
    e.preventDefault();
    onSave(selectedMatch.id, { date, time: '', status });
    showToast(`Schedule updated for ${selectedMatch.playerA} vs ${selectedMatch.playerB}`);
  };

  const handleClearSchedule = () => {
    setDate('');
    setTime('');
    const nextStatus = selectedMatch.status === 'Finished' ? 'Finished' : 'Upcoming';
    setStatus(nextStatus);
    onSave(selectedMatch.id, { date: '', time: '', status: nextStatus });
    showToast(`Schedule removed — now shows DATE TO BE ANNOUNCED`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Fixture Picker List */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', ...POOL_IDS].map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setPoolFilter(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-wider cursor-pointer ${
                poolFilter === id
                  ? 'bg-zinc-950 text-white'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-950'
              }`}
            >
              {id === 'ALL' ? 'All 48' : `Pool ${id}`}
            </button>
          ))}
        </div>

        <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white overflow-hidden">
          {filtered.map((m) => {
            const isSelected = m.id === selectedMatch?.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                  isSelected ? 'bg-zinc-950 text-white' : 'hover:bg-zinc-50 text-zinc-900'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        isSelected
                          ? 'bg-zinc-800 text-zinc-200'
                          : 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      Pool {m.pool} · Leg {m.leg || 1} · #{m.matchNumber}
                    </span>
                    <span className="text-sm font-bold truncate">
                      {m.playerA} (H) vs {m.playerB} (A)
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-[11px] ${
                      isSelected ? 'text-zinc-400' : 'text-zinc-500'
                    }`}
                  >
                    {formatScheduleLabel(m.date, m.time, 'DATE TO BE ANNOUNCED')}
                  </p>
                </div>
                <StatusBadge status={m.status} compact />
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Schedule Editor */}
      <div className="lg:col-span-5">
        {selectedMatch && (
          <form
            onSubmit={handleSave}
            className="sticky top-24 rounded-xl border border-zinc-200 bg-white p-5 space-y-5 shadow-sm"
          >
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Pool {selectedMatch.pool} · Leg {selectedMatch.leg || 1} · Match #
                {selectedMatch.matchNumber}
              </span>
              <h3 className="mt-1 font-display text-2xl font-extrabold uppercase text-zinc-950">
                {selectedMatch.playerA} (H) vs {selectedMatch.playerB} (A)
              </h3>
            </div>

            <MatchDateSelector
              date={date}
              onChange={(val) => {
                setDate(val);
                if (val && status === 'Upcoming') setStatus('Scheduled');
                if (!val && status === 'Scheduled') setStatus('Upcoming');
              }}
            />

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                Match Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={selectedMatch.status === 'Finished'}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm disabled:bg-zinc-100 focus:border-zinc-950 focus:outline-none"
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Live">Live</option>
                {selectedMatch.status === 'Finished' && (
                  <option value="Finished">Finished</option>
                )}
              </select>
              {selectedMatch.status === 'Finished' && (
                <p className="mt-1 text-[11px] text-zinc-500">
                  Match is marked Finished. Edit or reset scores in the Enter Results tab.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Save Schedule
              </button>
              <button
                type="button"
                onClick={handleClearSchedule}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:bg-zinc-100 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove Date
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   B. Enter Match Results Section
   ============================================================ */
function EnterResultsSection({ matches, onSubmit, onReset, showToast }) {
  const [selectedPool, setSelectedPool] = useState('A');
  const poolMatches = useMemo(
    () => matches.filter((m) => m.pool === selectedPool),
    [matches, selectedPool]
  );

  const [selectedMatchId, setSelectedMatchId] = useState(poolMatches[0]?.id || 'A-1');

  useEffect(() => {
    if (!poolMatches.some((m) => m.id === selectedMatchId)) {
      setSelectedMatchId(poolMatches[0]?.id || '');
    }
  }, [poolMatches, selectedMatchId]);

  const match = matches.find((m) => m.id === selectedMatchId) || poolMatches[0];

  const [scoreA, setScoreA] = useState('');
  const [scoreB, setScoreB] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [goalsA, setGoalsA] = useState('0');
  const [goalsB, setGoalsB] = useState('0');
  const [cleanSheetA, setCleanSheetA] = useState(false);
  const [cleanSheetB, setCleanSheetB] = useState(false);
  const [possessionA, setPossessionA] = useState('');
  const [shotsA, setShotsA] = useState('');
  const [shotsB, setShotsB] = useState('');
  const [shotsOnTargetA, setShotsOnTargetA] = useState('');
  const [shotsOnTargetB, setShotsOnTargetB] = useState('');

  useEffect(() => {
    if (!match) return;
    const hasScore = match.scoreA !== null && match.scoreB !== null;
    setScoreA(hasScore ? String(match.scoreA) : '');
    setScoreB(hasScore ? String(match.scoreB) : '');
    setDate(match.date || '');
    setTime(match.time || '');
    setNotes(match.notes || '');

    const gA = match.goalscorers?.find((g) => g.player === match.playerA)?.goals;
    const gB = match.goalscorers?.find((g) => g.player === match.playerB)?.goals;
    setGoalsA(gA !== undefined ? String(gA) : hasScore ? String(match.scoreA) : '0');
    setGoalsB(gB !== undefined ? String(gB) : hasScore ? String(match.scoreB) : '0');

    setCleanSheetA(match.cleanSheets?.includes(match.playerA) ?? false);
    setCleanSheetB(match.cleanSheets?.includes(match.playerB) ?? false);

    setPossessionA(
      match.stats?.possessionA !== null && match.stats?.possessionA !== undefined
        ? String(match.stats.possessionA)
        : ''
    );
    setShotsA(
      match.stats?.shotsA !== null && match.stats?.shotsA !== undefined
        ? String(match.stats.shotsA)
        : ''
    );
    setShotsB(
      match.stats?.shotsB !== null && match.stats?.shotsB !== undefined
        ? String(match.stats.shotsB)
        : ''
    );
    setShotsOnTargetA(
      match.stats?.shotsOnTargetA !== null && match.stats?.shotsOnTargetA !== undefined
        ? String(match.stats.shotsOnTargetA)
        : ''
    );
    setShotsOnTargetB(
      match.stats?.shotsOnTargetB !== null && match.stats?.shotsOnTargetB !== undefined
        ? String(match.stats.shotsOnTargetB)
        : ''
    );
  }, [match]);

  const handleScoreAChange = (val) => {
    setScoreA(val);
    if (val !== '' && !Number.isNaN(Number(val))) {
      setGoalsA(String(Math.max(0, Number(val))));
      setCleanSheetB(Number(val) === 0);
    }
  };

  const handleScoreBChange = (val) => {
    setScoreB(val);
    if (val !== '' && !Number.isNaN(Number(val))) {
      setGoalsB(String(Math.max(0, Number(val))));
      setCleanSheetA(Number(val) === 0);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (scoreA === '' || scoreB === '') return;

    const goalscorers = [];
    if (Number(goalsA) > 0) goalscorers.push({ player: match.playerA, goals: Number(goalsA) });
    if (Number(goalsB) > 0) goalscorers.push({ player: match.playerB, goals: Number(goalsB) });

    const cleanSheets = [];
    if (cleanSheetA) cleanSheets.push(match.playerA);
    if (cleanSheetB) cleanSheets.push(match.playerB);

    const pA = possessionA !== '' ? Math.min(100, Math.max(0, Number(possessionA))) : null;
    const stats = {
      possessionA: pA,
      possessionB: pA !== null ? 100 - pA : null,
      shotsA: shotsA !== '' ? Number(shotsA) : null,
      shotsB: shotsB !== '' ? Number(shotsB) : null,
      shotsOnTargetA: shotsOnTargetA !== '' ? Number(shotsOnTargetA) : null,
      shotsOnTargetB: shotsOnTargetB !== '' ? Number(shotsOnTargetB) : null,
    };

    onSubmit(match.id, {
      scoreA: Number(scoreA),
      scoreB: Number(scoreB),
      date,
      time: '',
      notes,
      goalscorers,
      cleanSheets,
      stats,
    });

    showToast(`Result saved: ${match.playerA} ${scoreA}–${scoreB} ${match.playerB}`);
  };

  const handleReset = () => {
    onReset(match.id);
    showToast(`Result cleared for ${match.playerA} vs ${match.playerB}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 space-y-6 shadow-sm"
    >
      {/* Pool & Match Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
            1. Select Pool
          </label>
          <div className="grid grid-cols-4 gap-2">
            {POOL_IDS.map((pid) => (
              <button
                key={pid}
                type="button"
                onClick={() => setSelectedPool(pid)}
                className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                  selectedPool === pid
                    ? 'bg-zinc-950 text-white'
                    : 'border border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                Pool {pid}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
            2. Select Match
          </label>
          <select
            value={match?.id || ''}
            onChange={(e) => setSelectedMatchId(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold focus:border-zinc-950 focus:outline-none"
          >
            {poolMatches.map((m) => (
              <option key={m.id} value={m.id}>
                Leg {m.leg || 1} · #{m.matchNumber}: {m.playerA} (H) vs {m.playerB} (A){' '}
                {m.status === 'Finished' ? `(${m.scoreA}–${m.scoreB})` : `(${m.status})`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Scoreboard Input */}
      {match && (
        <>
          <div className="rounded-xl bg-zinc-950 p-5 text-white">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
              <div className="flex flex-col items-center gap-2 text-center">
                <PlayerAvatar name={match.playerA} size="lg" dark />
                <span className="font-display text-lg font-bold uppercase">
                  {match.playerA}
                </span>
                <span className="rounded bg-white px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-zinc-950">
                  Home
                </span>
                <input
                  type="number"
                  min="0"
                  max="99"
                  required
                  value={scoreA}
                  onChange={(e) => handleScoreAChange(e.target.value)}
                  placeholder="0"
                  className="w-20 rounded-lg border border-zinc-700 bg-zinc-900 py-2 text-center font-mono-num text-2xl font-extrabold text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <span className="font-display text-xl font-bold text-zinc-500">VS</span>

              <div className="flex flex-col items-center gap-2 text-center">
                <PlayerAvatar name={match.playerB} size="lg" dark />
                <span className="font-display text-lg font-bold uppercase">
                  {match.playerB}
                </span>
                <span className="rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-zinc-300">
                  Away
                </span>
                <input
                  type="number"
                  min="0"
                  max="99"
                  required
                  value={scoreB}
                  onChange={(e) => handleScoreBChange(e.target.value)}
                  placeholder="0"
                  className="w-20 rounded-lg border border-zinc-700 bg-zinc-900 py-2 text-center font-mono-num text-2xl font-extrabold text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Date, Goalscorers, Clean Sheets */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-3 rounded-xl border border-zinc-200 p-4">
              <MatchDateSelector
                date={date}
                onChange={setDate}
                label="Match Date"
              />
              <p className="text-[11px] text-zinc-400">
                Leave blank if date is unannounced. Offline match details are recorded
                after play.
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-zinc-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                Individual Goalscorers
              </h4>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-zinc-800">
                  {match.playerA}
                </span>
                <input
                  type="number"
                  min="0"
                  max="99"
                  value={goalsA}
                  onChange={(e) => setGoalsA(e.target.value)}
                  className="w-20 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-center font-mono-num text-sm font-bold"
                />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-zinc-800">
                  {match.playerB}
                </span>
                <input
                  type="number"
                  min="0"
                  max="99"
                  value={goalsB}
                  onChange={(e) => setGoalsB(e.target.value)}
                  className="w-20 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-center font-mono-num text-sm font-bold"
                />
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-zinc-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                Clean Sheets
              </h4>
              <label className="flex items-center gap-2.5 rounded-lg bg-zinc-50 px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cleanSheetA}
                  onChange={(e) => setCleanSheetA(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="text-sm font-semibold text-zinc-800">
                  {match.playerA} Clean Sheet
                </span>
              </label>
              <label className="flex items-center gap-2.5 rounded-lg bg-zinc-50 px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cleanSheetB}
                  onChange={(e) => setCleanSheetB(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                <span className="text-sm font-semibold text-zinc-800">
                  {match.playerB} Clean Sheet
                </span>
              </label>
            </div>
          </div>

          {/* Optional Match Stats & Notes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                Optional Match Statistics
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-zinc-500 mb-1">
                    {match.playerA} Possession %
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={possessionA}
                    onChange={(e) => setPossessionA(e.target.value)}
                    placeholder="e.g. 54"
                    className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5"
                  />
                </div>
                <div className="flex flex-col justify-end pb-2 text-zinc-500 font-medium">
                  {possessionA !== ''
                    ? `${match.playerB}: ${100 - Number(possessionA)}%`
                    : 'Auto-calculates opponent %'}
                </div>
                <div>
                  <label className="block font-semibold text-zinc-500 mb-1">
                    {match.playerA} Shots
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={shotsA}
                    onChange={(e) => setShotsA(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-500 mb-1">
                    {match.playerB} Shots
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={shotsB}
                    onChange={(e) => setShotsB(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-500 mb-1">
                    {match.playerA} On Target
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={shotsOnTargetA}
                    onChange={(e) => setShotsOnTargetA(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-500 mb-1">
                    {match.playerB} On Target
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={shotsOnTargetB}
                    onChange={(e) => setShotsOnTargetB(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 px-2.5 py-1.5"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 p-4 flex flex-col">
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-2">
                Optional Match Notes
              </label>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Key moments, comeback details, red cards..."
                className="flex-1 w-full rounded-lg border border-zinc-300 p-3 text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
            <button
              type="submit"
              className="rounded-lg bg-zinc-950 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {match.status === 'Finished' ? 'Update Match Result' : 'Submit Match Result'}
            </button>

            {match.status === 'Finished' && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-red-700 hover:bg-red-100 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Result
              </button>
            )}
          </div>
        </>
      )}
    </form>
  );
}

/* ============================================================
   C. Knockout Stage Admin Section
   ============================================================ */
function KnockoutAdminSection({ knockoutMatches, players, onUpdate, showToast }) {
  const [selectedId, setSelectedId] = useState(knockoutMatches[0]?.id || 'QF1');
  const match =
    knockoutMatches.find((m) => m.id === selectedId) || knockoutMatches[0];

  const [playerAOverride, setPlayerAOverride] = useState('');
  const [playerBOverride, setPlayerBOverride] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [status, setStatus] = useState('Upcoming');
  const [scoreA, setScoreA] = useState('');
  const [scoreB, setScoreB] = useState('');
  const [penaltiesWinner, setPenaltiesWinner] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!match) return;
    setPlayerAOverride(match.playerAOverride || '');
    setPlayerBOverride(match.playerBOverride || '');
    setDate(match.date || '');
    setTime(match.time || '');
    setStatus(match.status || 'Upcoming');
    setScoreA(match.scoreA !== null ? String(match.scoreA) : '');
    setScoreB(match.scoreB !== null ? String(match.scoreB) : '');
    setPenaltiesWinner(match.penaltiesWinner || '');
    setNotes(match.notes || '');
  }, [match]);

  const effectiveA = playerAOverride || match?.playerA || '';
  const effectiveB = playerBOverride || match?.playerB || '';
  const isDrawScore =
    scoreA !== '' && scoreB !== '' && Number(scoreA) === Number(scoreB);

  const handleSave = (e) => {
    e.preventDefault();
    const hasScores = scoreA !== '' && scoreB !== '';
    const finalStatus = hasScores ? 'Finished' : status;

    const goalscorers = [];
    const cleanSheets = [];
    if (hasScores && effectiveA && effectiveB) {
      if (Number(scoreA) > 0) goalscorers.push({ player: effectiveA, goals: Number(scoreA) });
      if (Number(scoreB) > 0) goalscorers.push({ player: effectiveB, goals: Number(scoreB) });
      if (Number(scoreB) === 0) cleanSheets.push(effectiveA);
      if (Number(scoreA) === 0) cleanSheets.push(effectiveB);
    }

    onUpdate(match.id, {
      playerAOverride,
      playerBOverride,
      date: date.trim(),
      time: '',
      status: finalStatus,
      scoreA: hasScores ? Number(scoreA) : null,
      scoreB: hasScores ? Number(scoreB) : null,
      penaltiesWinner: hasScores && isDrawScore ? penaltiesWinner : '',
      goalscorers,
      cleanSheets,
      notes: notes.trim(),
    });

    showToast(`${match.label} updated`);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 space-y-2">
        {knockoutMatches.map((m) => {
          const active = m.id === match?.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-zinc-950 bg-zinc-950 text-white'
                  : 'border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-500">
                  {m.round}
                </span>
                <StatusBadge status={m.status} compact />
              </div>
              <p className="font-bold text-sm">
                {m.playerA || m.slotAInfo?.label} vs {m.playerB || m.slotBInfo?.label}
              </p>
              <p className={`mt-1 text-xs ${active ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {m.status === 'Finished'
                  ? `Final Score: ${m.scoreA} – ${m.scoreB}`
                  : formatScheduleLabel(m.date, m.time, 'DATE TO BE ANNOUNCED')}
              </p>
            </button>
          );
        })}
      </div>

      <div className="lg:col-span-7">
        {match && (
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-zinc-200 bg-white p-5 sm:p-6 space-y-5 shadow-sm"
          >
            <div className="border-b border-zinc-100 pb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                {match.round}
              </span>
              <h3 className="font-display text-2xl font-extrabold uppercase text-zinc-950">
                {match.label}
              </h3>
            </div>

            {/* Player Slots (Auto or Override) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Player A ({match.slotAInfo?.label})
                </label>
                <select
                  value={playerAOverride}
                  onChange={(e) => setPlayerAOverride(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">
                    Auto ({match.playerA || match.slotAInfo?.label})
                  </option>
                  {players.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} (Pool {p.pool})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Player B ({match.slotBInfo?.label})
                </label>
                <select
                  value={playerBOverride}
                  onChange={(e) => setPlayerBOverride(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">
                    Auto ({match.playerB || match.slotBInfo?.label})
                  </option>
                  {players.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} (Pool {p.pool})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Schedule */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <MatchDateSelector
                date={date}
                onChange={(val) => {
                  setDate(val);
                  if (val && status === 'Upcoming') setStatus('Scheduled');
                  if (!val && status === 'Scheduled') setStatus('Upcoming');
                }}
              />
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Live">Live</option>
                  <option value="Finished">Finished</option>
                </select>
              </div>
            </div>

            {/* Scores */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-zinc-50 p-4 border border-zinc-200">
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-700 mb-1">
                  {effectiveA || 'Player A'} Score
                </label>
                <input
                  type="number"
                  min="0"
                  value={scoreA}
                  onChange={(e) => setScoreA(e.target.value)}
                  placeholder="Leave blank if unplayed"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-mono-num font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-zinc-700 mb-1">
                  {effectiveB || 'Player B'} Score
                </label>
                <input
                  type="number"
                  min="0"
                  value={scoreB}
                  onChange={(e) => setScoreB(e.target.value)}
                  placeholder="Leave blank if unplayed"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-mono-num font-bold"
                />
              </div>
              {isDrawScore && effectiveA && effectiveB && (
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-emerald-700 mb-1">
                    Tie Drawn — Penalties Winner (Required to Advance)
                  </label>
                  <select
                    value={penaltiesWinner}
                    onChange={(e) => setPenaltiesWinner(e.target.value)}
                    className="w-full rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm font-semibold"
                  >
                    <option value="">Select penalty shootout winner...</option>
                    <option value={effectiveA}>{effectiveA}</option>
                    <option value={effectiveB}>{effectiveB}</option>
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-700 mb-1.5">
                Match Notes
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional notes..."
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-lg bg-zinc-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-zinc-800 cursor-pointer"
              >
                Save Knockout Tie
              </button>
              <button
                type="button"
                onClick={() => {
                  setDate('');
                  setTime('');
                  setScoreA('');
                  setScoreB('');
                  setPenaltiesWinner('');
                  setStatus('Upcoming');
                  onUpdate(match.id, {
                    date: '',
                    time: '',
                    status: 'Upcoming',
                    scoreA: null,
                    scoreB: null,
                    penaltiesWinner: '',
                    goalscorers: [],
                    cleanSheets: [],
                    highlight: '',
                  });
                  showToast(`${match.label} cleared`);
                }}
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:bg-zinc-100 cursor-pointer"
              >
                Clear Tie Result & Date
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   D. Tournament Management (Players, Pools, Export/Import/Reset)
   ============================================================ */
function TournamentManagementSection({
  state,
  onUpdateInfo,
  onReset,
  onImport,
  showToast,
}) {
  const fileInputRef = useRef(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState('');

  const [title, setTitle] = useState(state.tournamentInfo.title);
  const [season, setSeason] = useState(state.tournamentInfo.season);
  const [status, setStatus] = useState(state.tournamentInfo.status);

  const handleSaveInfo = (e) => {
    e.preventDefault();
    onUpdateInfo({ title: title.trim() || 'eFootball Championship', season, status });
    showToast('Tournament details updated');
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `efootball-tournament-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Tournament JSON exported');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const res = onImport(parsed);
        if (!res.valid) {
          setImportError(res.error);
        } else {
          setImportError('');
          showToast('Tournament data imported successfully');
        }
      } catch {
        setImportError('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Branding Info */}
        <form
          onSubmit={handleSaveInfo}
          className="rounded-xl border border-zinc-200 bg-white p-5 space-y-4"
        >
          <h3 className="font-display text-lg font-bold uppercase tracking-wide text-zinc-950">
            Tournament Metadata
          </h3>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">
              Tournament Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">
                Season
              </label>
              <input
                type="text"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600 mb-1">
                Status Indicator
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Active">Active</option>
                <option value="Live Matchday">Live Matchday</option>
                <option value="Knockouts">Knockouts</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-zinc-950 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-zinc-800 cursor-pointer"
          >
            Save Tournament Info
          </button>
        </form>

        {/* Export / Import / Reset */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5 space-y-4">
          <h3 className="font-display text-lg font-bold uppercase tracking-wide text-zinc-950">
            Backup, Restore & Reset
          </h3>
          <p className="text-xs text-zinc-500">
            Export all schedules, results, and knockout data as a portable JSON file,
            restore from an existing backup, or reset to clean initial fixtures.
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-zinc-800 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Export JSON
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-800 hover:bg-zinc-50 cursor-pointer"
            >
              <Upload className="h-4 w-4" />
              Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Tournament
            </button>
          </div>

          {importError && (
            <p className="text-xs font-semibold text-red-600">{importError}</p>
          )}

          {confirmReset && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-4 space-y-3">
              <p className="text-xs font-bold text-red-900">
                Confirm Full Reset: This will erase all entered scores, schedules,
                highlights, and knockout results, regenerating 48 blank Home &amp; Away
                fixtures with &ldquo;DATE TO BE ANNOUNCED&rdquo;.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReset();
                    setConfirmReset(false);
                    showToast('Tournament reset to fresh state');
                  }}
                  className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold uppercase text-white hover:bg-red-700 cursor-pointer"
                >
                  Yes, Reset All Data
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold uppercase text-zinc-700 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pools & Players Reference */}
      <div className="rounded-xl border border-zinc-200 bg-white p-5">
        <h3 className="font-display text-lg font-bold uppercase tracking-wide text-zinc-950 mb-4">
          All Pools & Registered Players (16)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {POOLS_CONFIG.map((pool) => (
            <div
              key={pool.id}
              className="rounded-lg border border-zinc-200 bg-zinc-50 p-3.5 space-y-2.5"
            >
              <p className="font-display text-sm font-bold uppercase tracking-wider text-zinc-950">
                {pool.name}
              </p>
              {pool.players.map((name) => (
                <div key={name} className="flex items-center gap-2.5">
                  <PlayerAvatar name={name} size="xs" />
                  <span className="text-sm font-semibold text-zinc-800">{name}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

