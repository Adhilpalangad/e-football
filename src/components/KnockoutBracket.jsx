import { Trophy, Calendar } from 'lucide-react';
import PlayerAvatar from './PlayerAvatar.jsx';
import StatusBadge from './StatusBadge.jsx';
import { formatScheduleLabel } from '../utils/dateUtils.js';

function BracketMatchBox({ match, onClick, isFinal = false }) {
  const isFinished =
    match.status === 'Finished' && match.scoreA !== null && match.scoreB !== null;
  const aWon = match.winner && match.winner === match.playerA;
  const bWon = match.winner && match.winner === match.playerB;

  const renderSlot = (player, slotInfo, score, isWinner) => {
    const label = player || slotInfo?.label || 'TBD';
    const isProjected = slotInfo?.status === 'projected' && !player;
    const tag = slotInfo?.status === 'projected' ? 'Proj' : slotInfo?.seedTag;

    return (
      <div
        className={`flex items-center justify-between gap-2 px-3 py-2.5 ${
          isWinner
            ? isFinal
              ? 'bg-emerald-500/15'
              : 'bg-emerald-50/70'
            : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <PlayerAvatar
            name={player}
            size="xs"
            dark={isFinal}
            ringClass={
              isWinner ? 'ring-2 ring-emerald-500' : 'ring-1 ring-zinc-300'
            }
          />
          <div className="min-w-0">
            <p
              className={`text-xs font-bold truncate ${
                player
                  ? isFinal
                    ? 'text-white'
                    : 'text-zinc-950'
                  : isFinal
                  ? 'text-zinc-400'
                  : 'text-zinc-500'
              }`}
            >
              {label}
            </p>
            {slotInfo?.status === 'projected' && (
              <span className="text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
                Projected ({slotInfo.seedTag})
              </span>
            )}
            {!isProjected && tag && slotInfo?.status === 'qualified' && (
              <span className="text-[9px] font-semibold uppercase tracking-wider text-emerald-600">
                Qualified ({tag})
              </span>
            )}
          </div>
        </div>
        <span
          className={`font-mono-num text-sm font-extrabold ${
            isFinished
              ? isWinner
                ? 'text-emerald-600'
                : isFinal
                ? 'text-zinc-400'
                : 'text-zinc-500'
              : isFinal
              ? 'text-zinc-600'
              : 'text-zinc-300'
          }`}
        >
          {isFinished ? score : '–'}
        </span>
      </div>
    );
  };

  return (
    <button
      type="button"
      onClick={() => onClick?.(match)}
      className={`group w-full text-left rounded-xl border overflow-hidden transition-all cursor-pointer ${
        isFinal
          ? 'border-zinc-800 bg-zinc-950 text-white shadow-md hover:border-emerald-500/60'
          : 'border-zinc-200 bg-white hover:border-zinc-900 hover:shadow-sm'
      }`}
    >
      <div
        className={`flex items-center justify-between px-3 py-2 border-b text-[10px] font-bold uppercase tracking-wider ${
          isFinal
            ? 'border-zinc-800 bg-zinc-900 text-zinc-300'
            : 'border-zinc-100 bg-zinc-50 text-zinc-500'
        }`}
      >
        <span>{match.label}</span>
        <StatusBadge status={match.status} compact />
      </div>

      <div className={`divide-y ${isFinal ? 'divide-zinc-800' : 'divide-zinc-100'}`}>
        {renderSlot(match.playerA, match.slotAInfo, match.scoreA, aWon)}
        {renderSlot(match.playerB, match.slotBInfo, match.scoreB, bWon)}
      </div>

      <div
        className={`flex items-center justify-between gap-2 px-3 py-1.5 border-t text-[10px] ${
          isFinal
            ? 'border-zinc-800 bg-zinc-900/70 text-zinc-400'
            : 'border-zinc-100 bg-zinc-50/60 text-zinc-500'
        }`}
      >
        <span className="inline-flex items-center gap-1 truncate">
          <Calendar className="h-3 w-3 shrink-0" />
          {formatScheduleLabel(match.date, match.time, 'DATE TO BE ANNOUNCED')}
        </span>
        {match.penaltiesWinner && (
          <span className="font-bold text-emerald-600 shrink-0">
            Pen: {match.penaltiesWinner}
          </span>
        )}
      </div>
    </button>
  );
}

export default function KnockoutBracket({ matches, onSelectMatch }) {
  const qfs = matches.filter((m) => m.round === 'Quarter Finals');
  const sfs = matches.filter((m) => m.round === 'Semi Finals');
  const finalMatch = matches.find((m) => m.round === 'Final');
  const champion = finalMatch?.winner || null;

  return (
    <div className="overflow-x-auto pb-4">
      <div className="min-w-[880px] grid grid-cols-4 gap-6 items-stretch">
        {/* Quarter Finals Column */}
        <div className="flex flex-col">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-2">
            <span className="font-display text-sm font-bold uppercase tracking-wider text-zinc-900">
              Quarter Finals
            </span>
            <span className="text-[11px] font-semibold text-zinc-400">4 Ties</span>
          </div>
          <div className="flex flex-1 flex-col justify-between gap-4">
            {qfs.map((m) => (
              <BracketMatchBox key={m.id} match={m} onClick={onSelectMatch} />
            ))}
          </div>
        </div>

        {/* Semi Finals Column */}
        <div className="flex flex-col">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-2">
            <span className="font-display text-sm font-bold uppercase tracking-wider text-zinc-900">
              Semi Finals
            </span>
            <span className="text-[11px] font-semibold text-zinc-400">2 Ties</span>
          </div>
          <div className="flex flex-1 flex-col justify-around gap-8 py-6">
            {sfs.map((m) => (
              <BracketMatchBox key={m.id} match={m} onClick={onSelectMatch} />
            ))}
          </div>
        </div>

        {/* Final Column */}
        <div className="flex flex-col">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-2">
            <span className="font-display text-sm font-bold uppercase tracking-wider text-zinc-900">
              Final
            </span>
            <span className="text-[11px] font-semibold text-zinc-400">Championship</span>
          </div>
          <div className="flex flex-1 flex-col justify-center">
            {finalMatch && (
              <BracketMatchBox
                match={finalMatch}
                onClick={onSelectMatch}
                isFinal
              />
            )}
          </div>
        </div>

        {/* Champion Column */}
        <div className="flex flex-col">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-2">
            <span className="font-display text-sm font-bold uppercase tracking-wider text-zinc-900">
              Champion
            </span>
            <span className="text-[11px] font-semibold text-emerald-700">Title</span>
          </div>
          <div className="flex flex-1 flex-col justify-center">
            <div
              className={`rounded-2xl border p-6 text-center transition-all ${
                champion
                  ? 'border-zinc-900 bg-zinc-950 text-white shadow-lg'
                  : 'border-dashed border-zinc-300 bg-zinc-50 text-zinc-500'
              }`}
            >
              <div
                className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${
                  champion
                    ? 'bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40'
                    : 'bg-zinc-200/70 text-zinc-400'
                }`}
              >
                <Trophy className="h-6 w-6" />
              </div>

              {champion ? (
                <>
                  <div className="my-3 flex justify-center">
                    <PlayerAvatar
                      name={champion}
                      size="xl"
                      dark
                      ringClass="ring-2 ring-emerald-400 ring-offset-2 ring-offset-zinc-950"
                    />
                  </div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                    Tournament Champion
                  </p>
                  <h4 className="mt-1 font-display text-2xl font-extrabold uppercase tracking-wide text-white">
                    {champion}
                  </h4>
                </>
              ) : (
                <>
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    To Be Crowned
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    Winner of the Championship Final
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

