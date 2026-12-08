import PlayerAvatar from './PlayerAvatar.jsx';

export default function PointsTable({
  poolId,
  rows,
  onSelectPool,
  onSelectPlayer,
  showForm = true,
  compact = false,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-950 px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-white text-xs font-extrabold text-zinc-950">
            {poolId}
          </span>
          <h3 className="font-display text-base font-bold uppercase tracking-wider">
            Pool {poolId} Standings
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Top 2 Qualify
          </span>
          {onSelectPool && (
            <button
              type="button"
              onClick={() => onSelectPool(poolId)}
              className="text-[11px] font-semibold text-zinc-300 hover:text-white underline-offset-4 hover:underline cursor-pointer"
            >
              View Pool
            </button>
          )}
        </div>
      </div>

      {/* Responsive Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              <th className="py-2.5 pl-4 pr-2 w-8">#</th>
              <th className="py-2.5 px-2">Player</th>
              <th className="py-2.5 px-2 text-center">MP</th>
              <th className="py-2.5 px-2 text-center">W</th>
              <th className="py-2.5 px-2 text-center">D</th>
              <th className="py-2.5 px-2 text-center">L</th>
              {!compact && <th className="py-2.5 px-2 text-center hidden sm:table-cell">GF</th>}
              {!compact && <th className="py-2.5 px-2 text-center hidden sm:table-cell">GA</th>}
              <th className="py-2.5 px-2 text-center">GD</th>
              <th className="py-2.5 pl-2 pr-4 text-center text-zinc-900">PTS</th>
              {showForm && !compact && (
                <th className="py-2.5 pr-4 text-right hidden md:table-cell">Form</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 text-sm">
            {rows.map((row, idx) => {
              const isQualifying = idx < 2;
              return (
                <tr
                  key={row.player}
                  className={`transition-colors hover:bg-zinc-50/90 ${
                    isQualifying ? 'bg-emerald-50/25' : ''
                  }`}
                >
                  <td className="relative py-3 pl-4 pr-2 font-mono-num text-xs font-bold text-zinc-500">
                    {isQualifying && (
                      <span
                        className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-emerald-500"
                        aria-hidden="true"
                      />
                    )}
                    {row.rank}
                  </td>
                  <td className="py-3 px-2">
                    <button
                      type="button"
                      onClick={() => onSelectPlayer?.(row.player)}
                      className="flex items-center gap-2.5 text-left group cursor-pointer"
                    >
                      <PlayerAvatar name={row.player} size="sm" />
                      <div className="min-w-0">
                        <span className="font-semibold text-zinc-900 group-hover:underline block truncate">
                          {row.player}
                        </span>
                        {row.qualified && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            Qualified
                          </span>
                        )}
                      </div>
                    </button>
                  </td>
                  <td className="py-3 px-2 text-center font-mono-num text-xs text-zinc-700">
                    {row.mp}
                  </td>
                  <td className="py-3 px-2 text-center font-mono-num text-xs text-zinc-700">
                    {row.w}
                  </td>
                  <td className="py-3 px-2 text-center font-mono-num text-xs text-zinc-700">
                    {row.d}
                  </td>
                  <td className="py-3 px-2 text-center font-mono-num text-xs text-zinc-700">
                    {row.l}
                  </td>
                  {!compact && (
                    <td className="py-3 px-2 text-center font-mono-num text-xs text-zinc-600 hidden sm:table-cell">
                      {row.gf}
                    </td>
                  )}
                  {!compact && (
                    <td className="py-3 px-2 text-center font-mono-num text-xs text-zinc-600 hidden sm:table-cell">
                      {row.ga}
                    </td>
                  )}
                  <td
                    className={`py-3 px-2 text-center font-mono-num text-xs font-semibold ${
                      row.gd > 0
                        ? 'text-emerald-700'
                        : row.gd < 0
                        ? 'text-zinc-500'
                        : 'text-zinc-600'
                    }`}
                  >
                    {row.gd > 0 ? `+${row.gd}` : row.gd}
                  </td>
                  <td className="py-3 pl-2 pr-4 text-center font-mono-num text-sm font-extrabold text-zinc-950">
                    {row.pts}
                  </td>
                  {showForm && !compact && (
                    <td className="py-3 pr-4 text-right hidden md:table-cell">
                      <div className="inline-flex items-center gap-1">
                        {row.form.length === 0 ? (
                          <span className="text-xs text-zinc-300">—</span>
                        ) : (
                          row.form.slice(-3).map((res, i) => (
                            <span
                              key={i}
                              className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold ${
                                res === 'W'
                                  ? 'bg-emerald-600 text-white'
                                  : res === 'D'
                                  ? 'bg-zinc-300 text-zinc-800'
                                  : 'bg-zinc-900 text-zinc-300'
                              }`}
                            >
                              {res}
                            </span>
                          ))
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

