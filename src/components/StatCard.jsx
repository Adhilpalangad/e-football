import PlayerAvatar from './PlayerAvatar.jsx';

export default function StatCard({
  title,
  subtitle,
  icon: Icon,
  items,
  valueKey,
  valueSuffix = '',
  formatValue,
  emptyMessage = 'Awaiting match results',
  onSelectPlayer,
}) {
  return (
    <div className="flex flex-col rounded-xl border border-zinc-200 bg-white overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/70 px-4 py-3.5">
        <div>
          <h3 className="font-display text-base font-bold uppercase tracking-wide text-zinc-950">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[11px] font-medium text-zinc-500">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-950 text-white">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 p-4">
        {!items || items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="mb-2 h-8 w-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400">
              {Icon && <Icon className="h-4 w-4" />}
            </div>
            <p className="text-xs font-semibold text-zinc-500">{emptyMessage}</p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              Live stats appear once results are recorded
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {items.slice(0, 5).map((item, idx) => {
              const rawVal = item[valueKey];
              const displayVal = formatValue
                ? formatValue(rawVal, item)
                : `${rawVal}${valueSuffix}`;
              const isLeader = idx === 0;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => onSelectPlayer?.(item.name)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                    isLeader
                      ? 'bg-zinc-950 text-white hover:bg-zinc-900'
                      : 'bg-zinc-50 text-zinc-900 hover:bg-zinc-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-mono-num text-xs font-bold w-4 ${
                        isLeader ? 'text-emerald-400' : 'text-zinc-400'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <PlayerAvatar
                      name={item.name}
                      size="sm"
                      dark={isLeader}
                      ringClass={
                        isLeader ? 'ring-1 ring-zinc-700' : 'ring-1 ring-zinc-200'
                      }
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate">{item.name}</p>
                      <p
                        className={`text-[10px] font-medium ${
                          isLeader ? 'text-zinc-400' : 'text-zinc-500'
                        }`}
                      >
                        Pool {item.pool} · {item.mp} MP
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono-num text-sm font-extrabold shrink-0 ${
                      isLeader ? 'text-emerald-400' : 'text-zinc-950'
                    }`}
                  >
                    {displayVal}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

