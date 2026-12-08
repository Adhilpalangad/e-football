import { X, Calendar, Clock, Shield, Sparkles, Goal, FileText } from 'lucide-react';
import PlayerAvatar from './PlayerAvatar.jsx';
import StatusBadge from './StatusBadge.jsx';
import { formatMatchDate } from '../utils/dateUtils.js';

export default function MatchDetailsModal({ match, onClose, onSelectPlayer }) {
  if (!match) return null;

  const isFinished =
    match.status === 'Finished' && match.scoreA !== null && match.scoreB !== null;

  const playerAName = match.playerA || match.slotAInfo?.label || 'TBD';
  const playerBName = match.playerB || match.slotBInfo?.label || 'TBD';

  const aWon = isFinished && Number(match.scoreA) > Number(match.scoreB);
  const bWon = isFinished && Number(match.scoreB) > Number(match.scoreA);

  const hasStats =
    match.stats &&
    (match.stats.possessionA !== null ||
      match.stats.shotsA !== null ||
      match.stats.shotsOnTargetA !== null);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Broadcast Header */}
        <div className="bg-zinc-950 px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="rounded bg-white px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-zinc-950">
              {match.isKnockout ? match.round : `Pool ${match.pool}`}
            </span>
            <span className="text-xs font-medium text-zinc-400">
              {match.isKnockout
                ? match.label
                : `${match.leg ? `Leg ${match.leg} · ` : ''}Group Match #${match.matchNumber}`}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={match.status} compact />
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
              aria-label="Close Match Details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scoreboard Hero */}
        <div className="bg-zinc-950 px-6 pb-7 pt-4 text-white border-b border-zinc-800">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
            {/* Player A */}
            <div className="flex flex-col items-center text-center">
              <button
                type="button"
                disabled={!match.playerA}
                onClick={() => {
                  if (match.playerA) {
                    onClose();
                    onSelectPlayer?.(match.playerA);
                  }
                }}
                className="group flex flex-col items-center gap-2.5 cursor-pointer disabled:cursor-default"
              >
                <PlayerAvatar
                  name={match.playerA}
                  size="xl"
                  dark
                  ringClass={
                    aWon
                      ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-zinc-950'
                      : 'ring-1 ring-zinc-700'
                  }
                />
                <span className="font-display text-xl sm:text-2xl font-bold tracking-wide group-hover:underline">
                  {playerAName}
                </span>
                {!match.isKnockout && (
                  <span className="rounded bg-white px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-zinc-950">
                    Home
                  </span>
                )}
              </button>
            </div>

            {/* Score / VS */}
            <div className="flex flex-col items-center">
              {isFinished ? (
                <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-3">
                  <span
                    className={`font-mono-num text-3xl sm:text-4xl font-extrabold ${
                      aWon ? 'text-emerald-400' : 'text-white'
                    }`}
                  >
                    {match.scoreA}
                  </span>
                  <span className="text-zinc-500 text-xl font-bold">–</span>
                  <span
                    className={`font-mono-num text-3xl sm:text-4xl font-extrabold ${
                      bWon ? 'text-emerald-400' : 'text-white'
                    }`}
                  >
                    {match.scoreB}
                  </span>
                </div>
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 font-display text-lg font-extrabold tracking-widest text-zinc-300">
                  VS
                </div>
              )}
              {isFinished && match.penaltiesWinner && (
                <span className="mt-2 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  {match.penaltiesWinner} won on penalties
                </span>
              )}
            </div>

            {/* Player B */}
            <div className="flex flex-col items-center text-center">
              <button
                type="button"
                disabled={!match.playerB}
                onClick={() => {
                  if (match.playerB) {
                    onClose();
                    onSelectPlayer?.(match.playerB);
                  }
                }}
                className="group flex flex-col items-center gap-2.5 cursor-pointer disabled:cursor-default"
              >
                <PlayerAvatar
                  name={match.playerB}
                  size="xl"
                  dark
                  ringClass={
                    bWon
                      ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-zinc-950'
                      : 'ring-1 ring-zinc-700'
                  }
                />
                <span className="font-display text-xl sm:text-2xl font-bold tracking-wide group-hover:underline">
                  {playerBName}
                </span>
                {!match.isKnockout && (
                  <span className="rounded border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-zinc-300">
                    Away
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Schedule Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-zinc-500" />
              {match.date
                ? formatMatchDate(match.date)
                : 'Schedule Yet To Be Announced'}
            </span>
            {match.date && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-zinc-500" />
                9:00 PM – 9:00 PM Window
              </span>
            )}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Match Highlight */}
          {isFinished && match.highlight && (
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-1">
                <Sparkles className="h-3.5 w-3.5" />
                Match Highlight
              </div>
              <p className="font-display text-lg font-bold text-zinc-950">
                {match.highlight}
              </p>
            </div>
          )}

          {/* Goalscorers & Clean Sheets */}
          {isFinished && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border border-zinc-200 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
                  <Goal className="h-4 w-4 text-zinc-700" />
                  Goalscorers
                </div>
                {Array.isArray(match.goalscorers) && match.goalscorers.length > 0 ? (
                  <ul className="space-y-2">
                    {match.goalscorers.map((g, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between text-sm font-medium text-zinc-900"
                      >
                        <span>{g.player}</span>
                        <span className="font-mono-num rounded bg-zinc-100 px-2 py-0.5 text-xs font-bold text-zinc-800">
                          {g.goals} {Number(g.goals) === 1 ? 'goal' : 'goals'}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-zinc-400">
                    Individual goalscorer stats not recorded.
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-zinc-200 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
                  <Shield className="h-4 w-4 text-zinc-700" />
                  Clean Sheets
                </div>
                {Array.isArray(match.cleanSheets) && match.cleanSheets.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {match.cleanSheets.map((player) => (
                      <span
                        key={player}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200"
                      >
                        <Shield className="h-3 w-3" />
                        {player}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400">No clean sheet recorded.</p>
                )}
              </div>
            </div>
          )}

          {/* Match Statistics (only if entered) */}
          {isFinished && hasStats && (
            <div className="rounded-xl border border-zinc-200 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-3">
                Match Statistics
              </h4>
              <div className="space-y-3 text-xs">
                {match.stats.possessionA !== null && match.stats.possessionB !== null && (
                  <StatBarRow
                    label="Possession"
                    valA={`${match.stats.possessionA}%`}
                    valB={`${match.stats.possessionB}%`}
                    numA={Number(match.stats.possessionA)}
                    numB={Number(match.stats.possessionB)}
                  />
                )}
                {match.stats.shotsA !== null && match.stats.shotsB !== null && (
                  <StatBarRow
                    label="Total Shots"
                    valA={match.stats.shotsA}
                    valB={match.stats.shotsB}
                    numA={Number(match.stats.shotsA)}
                    numB={Number(match.stats.shotsB)}
                  />
                )}
                {match.stats.shotsOnTargetA !== null &&
                  match.stats.shotsOnTargetB !== null && (
                    <StatBarRow
                      label="Shots on Target"
                      valA={match.stats.shotsOnTargetA}
                      valB={match.stats.shotsOnTargetB}
                      numA={Number(match.stats.shotsOnTargetA)}
                      numB={Number(match.stats.shotsOnTargetB)}
                    />
                  )}
              </div>
            </div>
          )}

          {/* Admin Notes */}
          {match.notes && (
            <div className="rounded-xl border border-zinc-200 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                <FileText className="h-3.5 w-3.5" />
                Match Notes
              </div>
              <p className="text-sm text-zinc-700 leading-relaxed">{match.notes}</p>
            </div>
          )}

          {/* Upcoming State Info */}
          {!isFinished && (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-5 text-center">
              <p className="text-sm font-semibold text-zinc-700">
                {match.status === 'Live'
                  ? 'Match is currently Live'
                  : 'Fixture Awaiting Kick-Off'}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {match.date
                  ? `Scheduled for ${formatMatchDate(match.date)} (9:00 PM – 9:00 PM match window).`
                  : 'Schedule Yet To Be Announced. Match statistics and final score will appear here once completed.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatBarRow({ label, valA, valB, numA, numB }) {
  const total = numA + numB || 1;
  const pctA = Math.round((numA / total) * 100);
  return (
    <div>
      <div className="flex items-center justify-between font-semibold text-zinc-800 mb-1">
        <span className="font-mono-num">{valA}</span>
        <span className="text-[11px] uppercase tracking-wider text-zinc-500">{label}</span>
        <span className="font-mono-num">{valB}</span>
      </div>
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
        <div className="bg-zinc-950 transition-all" style={{ width: `${pctA}%` }} />
        <div className="bg-zinc-400 flex-1" />
      </div>
    </div>
  );
}

