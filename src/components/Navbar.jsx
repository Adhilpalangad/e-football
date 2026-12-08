import { useState } from 'react';
import {
  CalendarDays,
  Home,
  Menu,
  Radio,
  ShieldCheck,
  Table2,
  Trophy,
  Users,
  BarChart3,
  GitBranch,
  X,
} from 'lucide-react';
import { useTournament } from '../context/TournamentContext.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'matches', label: 'Matches', icon: Radio },
  { id: 'fixtures', label: 'Fixtures', icon: CalendarDays },
  { id: 'points-table', label: 'Points Table', icon: Table2 },
  { id: 'players', label: 'Players', icon: Users },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'knockout', label: 'Knockout', icon: GitBranch },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
];

export default function Navbar() {
  const { activePage, navigate, state, computedStage } = useTournament();
  const [mobileOpen, setMobileOpen] = useState(false);

  const liveCount =
    state.matches.filter((m) => m.status === 'Live').length +
    state.knockoutMatches.filter((m) => m.status === 'Live').length;

  const handleSelect = (id) => {
    navigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950 text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-zinc-950 transition-transform group-hover:scale-105">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-extrabold tracking-wide uppercase leading-none">
                {state.tournamentInfo.title}
              </span>
              <span className="hidden sm:inline-block rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                {state.tournamentInfo.season}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium tracking-wide text-zinc-400">
              {computedStage}
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.id === 'matches' && liveCount > 0 && (
                  <span className="ml-0.5 h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          {liveCount > 0 && (
            <button
              type="button"
              onClick={() => handleSelect('matches')}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-emerald-400 ring-1 ring-emerald-500/30"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {liveCount} Live
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-zinc-800 bg-zinc-950 px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white text-zinc-950'
                      : 'bg-zinc-900/70 text-zinc-300 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}

