import { Calendar, ChevronRight } from 'lucide-react';
import PlayerAvatar from './PlayerAvatar.jsx';
import StatusBadge from './StatusBadge.jsx';
import { formatScheduleLabel } from '../utils/dateUtils.js';

export default function MatchCard({
  match,
  onClick,
  compact = false,
  isKnockout = false,
}) {
  const isFinished =
    match.status === 'Finished' && match.scoreA !== null && match.scoreB !== null;
  const isLive = match.status === 'Live';

  const playerAName = match.playerA || match.slotAInfo?.label || 'TBD';
  const playerBName = match.playerB || match.slotBInfo?.label || 'TBD';

  const aWon = isFinished && Number(match.scoreA) > Number(match.scoreB);
  const bWon = isFinished && Number(match.scoreB) > Number(match.scoreA);

  const scheduleText = formatScheduleLabel(
    match.date,
    match.time,
    'DATE TO BE ANNOUNCED'
  );

  return (
    <button
      type="button"
      onClick={() => onClick?.(match)}
      className={`group w-full text-left rounded-xl border transition-all duration-200 cursor-pointer ${
        isLive
          ? 'border-zinc-900 bg-white shadow-sm ring-1 ring-emerald-500/30 hover:shadow-md'
          : 'border-zinc-200 bg-white hover:border-zinc-400 hover:shadow-sm'
      } ${compact ? 'p-3.5' : 'p-4 sm:p-5'}`}
    >
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex items-center rounded bg-zinc-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            {isKnockout ? match.round : `Pool ${match.pool}`}
          </span>
          {!isKnockout && match.leg && (
            <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
              Leg {match.leg}
            </span>
          )}
          <span className="text-[11px] font-medium text-zinc-400 truncate">
            {isKnockout ? match.label : `#${match.matchNumber}`}
          </span>
        </div>
        <StatusBadge status={match.status} compact />
      </div>

      {/* Player vs Player Grid */}
      <div className="my-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        {/* Player A */}
        <div className="flex flex-col items-center text-center gap-2 min-w-0">
          <div className="relative">
            <PlayerAvatar
              name={match.playerA}
              size={compact ? 'md' : 'lg'}
              ringClass={
                aWon
                  ? 'ring-2 ring-emerald-500 ring-offset-2'
                  : 'ring-1 ring-zinc-200'
              }
            />
          </div>
          <span
            className={`text-sm font-bold truncate max-w-full ${
              aWon ? 'text-zinc-950' : isFinished && bWon ? 'text-zinc-500' : 'text-zinc-900'
            }`}
          >
            {playerAName}
          </span>
          {!isKnockout && (
            <span className="inline-flex items-center rounded bg-zinc-900 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-white">
              Home
            </span>
          )}
        </div>

        {/* Center VS or Score */}
        <div className="flex flex-col items-center justify-center px-2">
          {isFinished ? (
            <div className="flex items-center gap-2 rounded-lg bg-zinc-950 px-3.5 py-2 text-white shadow-sm">
              <span
                className={`font-mono-num text-xl sm:text-2xl font-bold leading-none ${
                  aWon ? 'text-emerald-400' : 'text-white'
                }`}
              >
                {match.scoreA}
              </span>
              <span className="text-zinc-500 font-bold text-sm">–</span>
              <span
                className={`font-mono-num text-xl sm:text-2xl font-bold leading-none ${
                  bWon ? 'text-emerald-400' : 'text-white'
                }`}
              >
                {match.scoreB}
              </span>
            </div>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-xs font-extrabold tracking-widest text-zinc-500 group-hover:border-zinc-900 group-hover:text-zinc-900 transition-colors">
              VS
            </div>
          )}
          {isFinished && match.penaltiesWinner && (
            <span className="mt-1 text-[10px] font-semibold text-emerald-700">
              {match.penaltiesWinner} (P)
            </span>
          )}
        </div>

        {/* Player B */}
        <div className="flex flex-col items-center text-center gap-2 min-w-0">
          <div className="relative">
            <PlayerAvatar
              name={match.playerB}
              size={compact ? 'md' : 'lg'}
              ringClass={
                bWon
                  ? 'ring-2 ring-emerald-500 ring-offset-2'
                  : 'ring-1 ring-zinc-200'
              }
            />
          </div>
          <span
            className={`text-sm font-bold truncate max-w-full ${
              bWon ? 'text-zinc-950' : isFinished && aWon ? 'text-zinc-500' : 'text-zinc-900'
            }`}
          >
            {playerBName}
          </span>
          {!isKnockout && (
            <span className="inline-flex items-center rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-zinc-600">
              Away
            </span>
          )}
        </div>
      </div>

      {/* Footer Schedule */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-100 text-xs">
        <div className="flex items-center gap-1.5 min-w-0 text-zinc-500">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <span
            className={`truncate ${
              !match.date
                ? 'text-[11px] font-semibold tracking-wider text-zinc-400 uppercase'
                : 'font-medium text-zinc-700'
            }`}
          >
            {scheduleText}
          </span>
        </div>
        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-zinc-400 group-hover:text-zinc-900 transition-colors shrink-0">
          Details
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  );
}

