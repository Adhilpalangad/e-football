export default function StatusBadge({ status, compact = false }) {
  const base = compact
    ? 'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider'
    : 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider';

  if (status === 'Live') {
    return (
      <span className={`${base} bg-zinc-950 text-white ring-1 ring-emerald-500/40`}>
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
        Live
      </span>
    );
  }

  if (status === 'Finished') {
    return (
      <span className={`${base} bg-zinc-900 text-white`}>
        FT · Finished
      </span>
    );
  }

  if (status === 'Scheduled') {
    return (
      <span className={`${base} bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200`}>
        Scheduled
      </span>
    );
  }

  return (
    <span className={`${base} bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200`}>
      Upcoming
    </span>
  );
}

