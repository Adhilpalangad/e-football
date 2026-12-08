import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase.js';
import {
  createInitialTournamentState,
  loadTournamentState,
  saveTournamentState,
  upgradeTournamentState,
  validateImportedTournamentData,
} from '../utils/localStorage.js';
import {
  calculateAllStandings,
  resolveKnockoutBracket,
} from '../utils/standingsCalculator.js';
import { calculateTournamentStatistics } from '../utils/statisticsCalculator.js';
import { generateMatchHighlight } from '../utils/highlightGenerator.js';

const TournamentContext = createContext(null);
const FIRESTORE_DOC_PATH = ['tournaments', 'main'];
const VALID_PAGES = new Set([
  'home',
  'matches',
  'fixtures',
  'points-table',
  'players',
  'statistics',
  'knockout',
  'admin',
]);

function getPageFromLocation() {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (VALID_PAGES.has(hash)) return hash;
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (VALID_PAGES.has(path)) return path;
  const params = new URLSearchParams(window.location.search);
  if (params.has('admin')) return 'admin';
  return 'home';
}

export function TournamentProvider({ children }) {
  const [state, setState] = useState(() => loadTournamentState());
  const stateRef = useRef(state);

  const [syncStatus, setSyncStatus] = useState(
    isFirebaseConfigured ? 'connecting' : 'error'
  ); // 'connecting' | 'synced' | 'error'
  const [syncError, setSyncError] = useState(
    isFirebaseConfigured
      ? ''
      : 'Firebase environment variables (VITE_FIREBASE_*) are not configured.'
  );

  const [activePage, setActivePage] = useState(() => getPageFromLocation());
  const [selectedPoolFilter, setSelectedPoolFilter] = useState('ALL');
  const [selectedMatchRef, setSelectedMatchRef] = useState(null); // { kind: 'group' | 'knockout', id: string }
  const [selectedPlayerName, setSelectedPlayerName] = useState(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  // Keep ref and LocalStorage synced with latest state
  useEffect(() => {
    stateRef.current = state;
    saveTournamentState(state);
  }, [state]);

  // Real-time Firestore listener (shares identical live state across all devices)
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return undefined;

    const docRef = doc(db, ...FIRESTORE_DOC_PATH);
    let seeding = false;

    const unsubscribe = onSnapshot(
      docRef,
      async (snap) => {
        if (snap.exists()) {
          const remote = snap.data();
          const check = validateImportedTournamentData(remote);
          if (check.valid) {
            const normalized = upgradeTournamentState(remote);
            stateRef.current = normalized;
            setState(normalized);
            saveTournamentState(normalized);
            if (remote.matches?.length === 24 && normalized.matches?.length === 48) {
              try {
                await setDoc(docRef, JSON.parse(JSON.stringify(normalized)));
              } catch {
                // ignore background upgrade write failure
              }
            }
            setSyncStatus('synced');
            setSyncError('');
          }
        } else if (!seeding) {
          seeding = true;
          try {
            const payload = JSON.parse(JSON.stringify(stateRef.current));
            await setDoc(docRef, payload);
            setSyncStatus('synced');
            setSyncError('');
          } catch (err) {
            setSyncStatus('error');
            setSyncError(err?.message || 'Unable to initialize Firestore document.');
          }
        }
      },
      (err) => {
        setSyncStatus('error');
        setSyncError(err?.message || 'Firestore connection error.');
      }
    );

    return () => unsubscribe();
  }, []);

  // Listen to cross-tab localStorage updates as fallback
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'efootball_tournament_state_v1' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          stateRef.current = parsed;
          setState(parsed);
        } catch {
          // ignore malformed external write
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Central commit helper: updates React state + LocalStorage + Firestore
  const commitState = useCallback(async (updater) => {
    const prev = stateRef.current;
    const rawNext = typeof updater === 'function' ? updater(prev) : updater;
    const nextState = JSON.parse(JSON.stringify(rawNext));

    stateRef.current = nextState;
    setState(nextState);
    saveTournamentState(nextState);

    if (!isFirebaseConfigured || !db) return;

    try {
      const docRef = doc(db, ...FIRESTORE_DOC_PATH);
      await setDoc(docRef, nextState);
      setSyncStatus('synced');
      setSyncError('');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err?.message || 'Failed to sync update to Firebase.');
    }
  }, []);

  const standings = useMemo(
    () => calculateAllStandings(state.matches),
    [state.matches]
  );

  const resolvedKnockout = useMemo(
    () => resolveKnockoutBracket(state.knockoutMatches, state.matches),
    [state.knockoutMatches, state.matches]
  );

  const statistics = useMemo(
    () => calculateTournamentStatistics(state.matches, resolvedKnockout),
    [state.matches, resolvedKnockout]
  );

  const latestResults = useMemo(() => {
    const finishedGroup = state.matches.filter(
      (m) => m.status === 'Finished' && m.scoreA !== null && m.scoreB !== null
    );
    const finishedKo = resolvedKnockout
      .filter(
        (m) =>
          m.status === 'Finished' &&
          m.scoreA !== null &&
          m.scoreB !== null &&
          m.playerA &&
          m.playerB
      )
      .map((m) => ({ ...m, isKnockout: true }));

    return [...finishedGroup, ...finishedKo].sort((a, b) => {
      if (a.updatedAt && b.updatedAt && a.updatedAt !== b.updatedAt) {
        return b.updatedAt.localeCompare(a.updatedAt);
      }
      if (a.date && b.date && a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }
      return (b.matchNumber || 100) - (a.matchNumber || 100);
    });
  }, [state.matches, resolvedKnockout]);

  const computedStage = useMemo(() => {
    const koStarted = resolvedKnockout.some(
      (m) => m.status === 'Live' || m.status === 'Finished' || Boolean(m.date)
    );
    const finalMatch = resolvedKnockout.find((m) => m.id === 'FINAL');
    if (finalMatch?.status === 'Finished' && finalMatch?.winner) {
      return 'Tournament Completed';
    }
    if (koStarted) return 'Knockout Stage';
    const completedGroupCount = state.matches.filter((m) => m.status === 'Finished').length;
    if (completedGroupCount === 48) return 'Knockout Ready';
    return state.tournamentInfo.stage || 'Group Stage';
  }, [resolvedKnockout, state.matches, state.tournamentInfo.stage]);

  // Group match schedule update (assign, edit, or clear date/status)
  const updateGroupMatchSchedule = (matchId, { date, time, status }) => {
    commitState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        const cleanDate = (date || '').trim();
        const cleanTime = cleanDate ? (time || '').trim() : '';
        let nextStatus = status || m.status;
        if (m.status !== 'Finished') {
          if (status === 'Live') nextStatus = 'Live';
          else if (cleanDate) nextStatus = status === 'Upcoming' ? 'Scheduled' : status || 'Scheduled';
          else nextStatus = 'Upcoming';
        }
        return {
          ...m,
          date: cleanDate,
          time: cleanTime,
          status: nextStatus,
        };
      }),
    }));
  };

  // Submit or edit a group match result
  const submitGroupMatchResult = (
    matchId,
    { scoreA, scoreB, date, time, notes, goalscorers, cleanSheets, stats }
  ) => {
    const now = new Date().toISOString();
    commitState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        const sA = Number(scoreA);
        const sB = Number(scoreB);
        const highlight = generateMatchHighlight({
          playerA: m.playerA,
          playerB: m.playerB,
          scoreA: sA,
          scoreB: sB,
          pool: m.pool,
        });
        return {
          ...m,
          scoreA: sA,
          scoreB: sB,
          date: date !== undefined ? date.trim() : m.date,
          time: time !== undefined ? time.trim() : m.time,
          status: 'Finished',
          notes: (notes || '').trim(),
          goalscorers: Array.isArray(goalscorers) ? goalscorers : [],
          cleanSheets: Array.isArray(cleanSheets) ? cleanSheets : [],
          stats: stats || m.stats,
          highlight,
          updatedAt: now,
        };
      }),
    }));
  };

  // Revert a finished group match back to Scheduled/Upcoming
  const resetGroupMatchResult = (matchId) => {
    commitState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        return {
          ...m,
          status: m.date ? 'Scheduled' : 'Upcoming',
          scoreA: null,
          scoreB: null,
          goalscorers: [],
          cleanSheets: [],
          notes: '',
          stats: {
            possessionA: null,
            possessionB: null,
            shotsA: null,
            shotsB: null,
            shotsOnTargetA: null,
            shotsOnTargetB: null,
          },
          highlight: '',
          updatedAt: null,
        };
      }),
    }));
  };

  // Update knockout match schedule, players override, or result
  const updateKnockoutMatch = (matchId, updates) => {
    const now = new Date().toISOString();
    commitState((prev) => ({
      ...prev,
      knockoutMatches: prev.knockoutMatches.map((m) => {
        if (m.id !== matchId) return m;
        const next = { ...m, ...updates };
        if (next.status === 'Finished' && next.scoreA !== null && next.scoreB !== null) {
          const resolvedMatch = resolvedKnockout.find((rm) => rm.id === matchId);
          const pA = next.playerAOverride || resolvedMatch?.playerA || next.slotA.fallback;
          const pB = next.playerBOverride || resolvedMatch?.playerB || next.slotB.fallback;
          next.highlight = generateMatchHighlight({
            playerA: pA,
            playerB: pB,
            scoreA: next.scoreA,
            scoreB: next.scoreB,
            round: next.round,
            penaltiesWinner: next.penaltiesWinner,
          });
          next.updatedAt = now;
        } else if (next.status !== 'Finished') {
          next.highlight = '';
          next.updatedAt = null;
        }
        return next;
      }),
    }));
  };

  const updateTournamentInfo = (partialInfo) => {
    commitState((prev) => ({
      ...prev,
      tournamentInfo: { ...prev.tournamentInfo, ...partialInfo },
    }));
  };

  const resetTournament = () => {
    const fresh = createInitialTournamentState();
    commitState(fresh);
  };

  const importTournamentData = (jsonData) => {
    const check = validateImportedTournamentData(jsonData);
    if (!check.valid) return check;
    commitState(upgradeTournamentState(jsonData));
    return { valid: true };
  };

  const openMatchDetails = (match, kind = 'group') => {
    setSelectedMatchRef({ kind, id: match.id });
  };

  const closeMatchDetails = () => {
    setSelectedMatchRef(null);
  };

  const selectedMatch = useMemo(() => {
    if (!selectedMatchRef) return null;
    if (selectedMatchRef.kind === 'knockout') {
      const km = resolvedKnockout.find((m) => m.id === selectedMatchRef.id);
      return km ? { ...km, isKnockout: true } : null;
    }
    return state.matches.find((m) => m.id === selectedMatchRef.id) || null;
  }, [selectedMatchRef, state.matches, resolvedKnockout]);

  // Sync active page with browser URL (/admin, #admin, back/forward)
  useEffect(() => {
    const syncFromUrl = () => {
      setActivePage(getPageFromLocation());
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  const updateUrlForPage = (page) => {
    const targetPath = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState({}, '', targetPath);
    }
  };

  const navigateToPool = (poolId) => {
    setSelectedPoolFilter(poolId);
    setActivePage('points-table');
    updateUrlForPage('points-table');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPlayer = (playerName) => {
    setSelectedPlayerName(playerName);
    setActivePage('players');
    updateUrlForPage('players');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (page) => {
    setActivePage(page);
    updateUrlForPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const value = {
    state,
    syncStatus,
    syncError,
    standings,
    resolvedKnockout,
    statistics,
    latestResults,
    computedStage,
    activePage,
    navigate,
    selectedPoolFilter,
    setSelectedPoolFilter,
    navigateToPool,
    selectedPlayerName,
    setSelectedPlayerName,
    navigateToPlayer,
    selectedMatch,
    openMatchDetails,
    closeMatchDetails,
    isAdminAuthenticated,
    setIsAdminAuthenticated,
    updateGroupMatchSchedule,
    submitGroupMatchResult,
    resetGroupMatchResult,
    updateKnockoutMatch,
    updateTournamentInfo,
    resetTournament,
    importTournamentData,
  };

  return (
    <TournamentContext.Provider value={value}>{children}</TournamentContext.Provider>
  );
}

export function useTournament() {
  const ctx = useContext(TournamentContext);
  if (!ctx) {
    throw new Error('useTournament must be used inside TournamentProvider');
  }
  return ctx;
}
