import { Sparkles, Calendar, ArrowUpRight } from 'lucide-react';
import PlayerAvatar from './PlayerAvatar.jsx';
import { formatMatchDate } from '../utils/dateUtils.js';

export default function HighlightCard({ match, onClick, featured = false }) {
  const sA = Number(match.scoreA);
  const sB = Number(match.scoreB);
  const aWon = sA > sB;
  const bWon = sB > sA;
  const isDraw = sA === sB;

  const resultLabel = isDraw
    ? match.penaltiesWinner
      ? `${match.penaltiesWinner} won on penalties`
      : 'Draw'
    : `${aWon ? match.playerA : match.playerB} Victory`;

  return (
    <button
      type="button"
      onClick={() => onClick?.(match)}
      className={`group w-full text-left rounded-xl border transition-all duration-200 cursor-pointer ${
        featured
          ? 'border-zinc-900 bg-zinc-950 text-white p-5 sm:p-6 hover:bg-zinc-900'
          : 'border-zinc-200 bg-white text-zinc-950 p-4 sm:p-5 hover:border-zinc-400 hover:shadow-sm'
      }`}
    >
      {/* Top Row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              featured
                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30'
                : 'bg-zinc-900 text-white'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {match.isKnockout ? match.round : `Pool ${match.pool}`}
          </span>
          <span
            className={`text-[11px] font-medium ${
              featured ? 'text-zinc-400' : 'text-zinc-500'
            }`}
          >
            {resultLabel}
          </span>
        </div>
        <ArrowUpRight
          className={`h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
            featured ? 'text-zinc-500 group-hover:text-white' : 'text-zinc-400 group-hover:text-zinc-900'
          }`}
        />
      </div>

      {/* Headline */}
      <h3
        className={`font-display text-lg sm:text-xl font-bold tracking-tight leading-snug mb-4 ${
          featured ? 'text-white' : 'text-zinc-950'
        }`}
      >
        {match.highlight || `${match.playerA} ${sA}–${sB} ${match.playerB}`}
      </h3>

      {/* Score Strip */}
      <div
        className={`flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 ${
          featured ? 'bg-zinc-900/90 border border-zinc-800' : 'bg-zinc-50 border border-zinc-200/80'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <PlayerAvatar
            name={match.playerA}
            size="sm"
            dark={featured}
            ringClass={aWon ? 'ring-2 ring-emerald-500' : 'ring-1 ring-zinc-300'}
          />
          <span
            className={`text-xs sm:text-sm font-bold truncate ${
              aWon
                ? featured
                  ? 'text-white'
                  : 'text-zinc-950'
                : featured
                ? 'text-zinc-400'
                : 'text-zinc-600'
            }`}
          >
            {match.playerA}
          </span>
        </div>

        <div
          className={`font-mono-num text-base sm:text-lg font-extrabold px-2.5 py-1 rounded ${
            featured ? 'bg-zinc-950 text-white border border-zinc-800' : 'bg-zinc-950 text-white'
          }`}
        >
          {sA} – {sB}
        </div>

        <div className="flex items-center justify-end gap-2.5 min-w-0 flex-1">
          <span
            className={`text-xs sm:text-sm font-bold truncate text-right ${
              bWon
                ? featured
                  ? 'text-white'
                  : 'text-zinc-950'
                : featured
                ? 'text-zinc-400'
                : 'text-zinc-600'
            }`}
          >
            {match.playerB}
          </span>
          <PlayerAvatar
            name={match.playerB}
            size="sm"
            dark={featured}
            ringClass={bWon ? 'ring-2 ring-emerald-500' : 'ring-1 ring-zinc-300'}
          />
        </div>
      </div>

      {/* Date Footer */}
      <div
        className={`mt-3 flex items-center gap-1.5 text-[11px] font-medium ${
          featured ? 'text-zinc-400' : 'text-zinc-500'
        }`}
      >
        <Calendar className="h-3.5 w-3.5" />
        <span>
          {match.date ? formatMatchDate(match.date) : 'DATE TO BE ANNOUNCED'}
        </span>
      </div>
    </button>
  );
}

