import Navbar from './components/Navbar.jsx';
import MatchDetailsModal from './components/MatchDetailsModal.jsx';
import { TournamentProvider, useTournament } from './context/TournamentContext.jsx';
import Home from './pages/Home.jsx';
import Matches from './pages/Matches.jsx';
import Fixtures from './pages/Fixtures.jsx';
import PointsTablePage from './pages/PointsTable.jsx';
import Players from './pages/Players.jsx';
import Statistics from './pages/Statistics.jsx';
import Knockout from './pages/Knockout.jsx';
import Admin from './pages/Admin.jsx';

function AppShell() {
  const {
    activePage,
    selectedMatch,
    closeMatchDetails,
    navigateToPlayer,
    navigate,
    state,
    syncStatus,
  } = useTournament();

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <Home />;
      case 'matches':
        return <Matches />;
      case 'fixtures':
        return <Fixtures />;
      case 'points-table':
        return <PointsTablePage />;
      case 'players':
        return <Players />;
      case 'statistics':
        return <Statistics />;
      case 'knockout':
        return <Knockout />;
      case 'admin':
        return <Admin />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-950">
      <Navbar />

      <main className="flex-1">{renderPage()}</main>

      <footer className="border-t border-zinc-200 bg-white mt-auto">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold uppercase tracking-wider text-zinc-900">
              {state.tournamentInfo.title}
            </span>
            <span>·</span>
            <span>Season {state.tournamentInfo.season}</span>
            <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  syncStatus === 'synced'
                    ? 'bg-emerald-500'
                    : syncStatus === 'error'
                    ? 'bg-red-500'
                    : 'bg-zinc-400 animate-pulse'
                }`}
              />
              {syncStatus === 'synced'
                ? 'Live Cloud Sync'
                : syncStatus === 'error'
                ? 'Offline Cache'
                : 'Syncing'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('fixtures')}
              className="hover:text-zinc-950 cursor-pointer"
            >
              Fixtures
            </button>
            <button
              type="button"
              onClick={() => navigate('points-table')}
              className="hover:text-zinc-950 cursor-pointer"
            >
              Standings
            </button>
            <button
              type="button"
              onClick={() => navigate('knockout')}
              className="hover:text-zinc-950 cursor-pointer"
            >
              Knockout
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="hover:text-zinc-950 cursor-pointer"
            >
              Admin
            </button>
          </div>
        </div>
      </footer>

      <MatchDetailsModal
        match={selectedMatch}
        onClose={closeMatchDetails}
        onSelectPlayer={navigateToPlayer}
      />
    </div>
  );
}

export default function App() {
  return (
    <TournamentProvider>
      <AppShell />
    </TournamentProvider>
  );
}

