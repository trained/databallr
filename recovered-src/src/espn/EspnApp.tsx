import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, RefreshCw, Settings, SlidersHorizontal } from 'lucide-react';
import {
  ENDPOINTS,
  TTL,
  addDays,
  clearEspnCache,
  dateHeading,
  espnJson,
  isToday,
  elapsedShort,
  elapsedUpdated,
  shortDate,
  ymd,
} from './client';
import { normalizeScoreboard } from './normalize';
import { useBoardLines } from './useOdds';
import { GameCard, PlayerTarget } from './types';
import { LiveDot } from './bits';
import { ScoresView } from './ScoresView';
import { DateStrip } from './DateStrip';
import { GameView } from './GameView';
import { StandingsView } from './StandingsView';
import { TeamView } from './TeamView';
import { PlayerSheet } from './PlayerSheet';
import { HomeView } from './HomeView';
import { ToastStack, useAlertPrefs, useFollows, useGameAlerts } from './alerts';
import { usePanelPrefs } from './panelPrefs';
import { LIVE_INTERVAL, isDue, pollDelay } from './polling';
import { useAlertFeed } from './useAlertFeed';
import { useFavorites } from './favorites';
import { primeAlertSound, useAlertSound } from './sound';

type Tab = 'home' | 'scores' | 'standings';

function UpdatedClock({ at }: { at: number | null }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!at) return;
    setNow(Date.now());
    const id = window.setInterval(() => {
      if (!document.hidden) setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [at]);

  if (!at) return null;
  // Three tabs and a gear leave very little room, so the bar gets the short age
  // and the full sentence lives in the tooltip. Stale data turns amber.
  const stale = now - at > 60_000;
  return (
    <span className={stale ? 'is-stale' : ''} title={`Updated ${elapsedUpdated(at, now)}`}>
      {elapsedShort(at, now)}
    </span>
  );
}

/**
 * The panel's only chrome: refresh, auto-refresh and a way into Settings, kept
 * behind one button so the dashboard opens straight onto data.
 */
function PanelMenu({
  liveCount,
  autoRefresh,
  onToggleAuto,
  onRefresh,
  onSettings,
}: {
  liveCount: number;
  autoRefresh: boolean;
  onToggleAuto: () => void;
  onRefresh: () => void;
  onSettings: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={`e-panel-menu${open ? ' is-open' : ''}`} ref={wrap}>
      <button
        className="e-menu-btn"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Panel settings"
        title="Refresh and settings"
      >
        <Settings size={13} />
        <ChevronDown size={10} className="e-menu-chevron" />
      </button>
      {open && (
        <div className="e-menu-pop" role="menu" aria-label="Panel settings">
          <div className="e-menu-head">
            <span>PANEL</span>
            {liveCount > 0 && (
              <em className="e-menu-live">
                <LiveDot />
                {liveCount} live
              </em>
            )}
          </div>
          <button
            type="button"
            role="menuitem"
            className="e-menu-item"
            onClick={() => {
              onRefresh();
              setOpen(false);
            }}
          >
            <RefreshCw size={12} />
            <span>Refresh now</span>
          </button>
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={autoRefresh}
            className={`e-menu-item${autoRefresh ? ' is-on' : ''}`}
            onClick={onToggleAuto}
          >
            <span>Auto-refresh</span>
            <span className="e-switch" aria-hidden="true">
              <span />
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            className="e-menu-item"
            onClick={() => {
              onSettings();
              setOpen(false);
            }}
          >
            <SlidersHorizontal size={12} />
            <span>All settings…</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function EspnApp() {
  const [tab, setTab] = useState<Tab>('home');
  const [date, setDate] = useState<Date>(() => new Date());
  const [games, setGames] = useState<GameCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [reload, setReload] = useState(0);
  const [refreshToken, setRefreshToken] = useState(0);
  const [gameId, setGameId] = useState<string | null>(null);
  const [teamId, setTeamId] = useState<string | null>(null);
  const [player, setPlayer] = useState<PlayerTarget | null>(null);
  const lines = useBoardLines(!gameId && !teamId && tab !== 'standings');
  const panel = usePanelPrefs();
  const appliedStart = useRef(false);
  const { follows, toggleFollow } = useFollows();
  // Favorite teams come from the settings page; their games sit at the top.
  const { ids: favoriteIds } = useFavorites();
  const alertSound = useAlertSound();

  useEffect(() => primeAlertSound(), []);
  const alertPrefs = useAlertPrefs();
  const alertGames = useAlertFeed(follows, panel.autoRefresh, refreshToken);
  const alerts = useGameAlerts(alertGames, follows, alertPrefs.prefs);
  const gamesRef = useRef<GameCard[]>(games);
  gamesRef.current = games;
  const lastRequest = useRef(0);

  const dayKey = ymd(date);
  const lastDay = useRef(dayKey);

  useEffect(() => {
    if (!panel.ready || appliedStart.current) return;
    appliedStart.current = true;
    setTab(panel.startView);
  }, [panel.ready, panel.startView]);

  useEffect(() => {
    if (lastDay.current !== dayKey) {
      lastDay.current = dayKey;
      setGames([]);
      setUpdatedAt(null);
    }
  }, [dayKey]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    lastRequest.current = Date.now();
    // A game that tipped late last night can still be running after midnight,
    // and it belongs on tonight's list until the buzzer.
    const late =
      isToday(date) &&
      espnJson(ENDPOINTS.scoreboard(ymd(addDays(date, -1))), TTL.recent)
        .then((payload) => normalizeScoreboard(payload).filter((game) => game.state === 'in'))
        .catch(() => [] as GameCard[]);
    Promise.all([
      espnJson(ENDPOINTS.scoreboard(dayKey), TTL.scoreboard),
      late || Promise.resolve([] as GameCard[]),
    ])
      .then(([payload, carried]) => {
        if (cancelled) return;
        const today = normalizeScoreboard(payload);
        setGames([...today, ...carried.filter((game) => !today.some((other) => other.id === game.id))]);
        setUpdatedAt(Date.now());
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        lastRequest.current = 0; // Retry on the next tick.
        setError(err instanceof Error ? err.message : 'Unable to load scores');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [dayKey, reload]);


  const refresh = useCallback(() => {
    clearEspnCache();
    setReload((value) => value + 1);
    setRefreshToken((value) => value + 1);
  }, []);

  const openSettings = useCallback(() => {
    try {
      (globalThis as any).chrome?.runtime?.openOptionsPage?.();
    } catch (err) {
      // Settings live beside the panel in the extension's options page.
    }
  }, []);

  useEffect(() => {
    if (!panel.autoRefresh || gameId || teamId || tab === 'standings') return;
    const tick = () => {
      if (document.hidden) return;
      if (isDue(lastRequest.current, pollDelay(gamesRef.current))) setReload((value) => value + 1);
    };
    tick();
    const id = window.setInterval(tick, LIVE_INTERVAL);
    return () => window.clearInterval(id);
  }, [gameId, teamId, tab, panel.autoRefresh]);

  const liveCount = games.filter((game) => game.state === 'in').length;
  const drill = gameId ? 'game' : teamId ? 'team' : null;
  const seed = gameId
    ? games.find((game) => game.id === gameId) || alertGames.find((game) => game.id === gameId)
    : undefined;

  const handleBack = () => {
    if (gameId) {
      setGameId(null);
      return;
    }
    setTeamId(null);
  };

  return (
    <div className="e-app">
      {!drill && (
        <nav className="e-tabbar">
          <button
            type="button"
            className={`e-tab${tab === 'home' ? ' is-active' : ''}`}
            onClick={() => {
              setDate(new Date());
              setTab('home');
            }}
          >
            HOME
          </button>
          <button
            type="button"
            className={`e-tab${tab === 'scores' ? ' is-active' : ''}`}
            onClick={() => setTab('scores')}
          >
            SCORES
          </button>
          <button
            type="button"
            className={`e-tab${tab === 'standings' ? ' is-active' : ''}`}
            onClick={() => setTab('standings')}
          >
            STANDINGS
          </button>
          <div className="e-tabbar-right">
            {tab !== 'standings' && (
              <span className="e-tabbar-meta">
                {isToday(date) ? (
                  <UpdatedClock at={updatedAt} />
                ) : (
                  // A finished night does not change, so the bar names the night
                  // instead of counting seconds since the last fetch.
                  <span title={`${dateHeading(date)} · selected night`}>{shortDate(date)}</span>
                )}
              </span>
            )}
            <PanelMenu
              liveCount={liveCount}
              autoRefresh={panel.autoRefresh}
              onToggleAuto={() => panel.setAutoRefresh(!panel.autoRefresh)}
              onRefresh={refresh}
              onSettings={openSettings}
            />
          </div>
        </nav>
      )}

      {!drill && tab === 'scores' && <DateStrip date={date} onPick={setDate} />}

      <main className="e-main">
        {drill === 'game' && gameId && (
          <GameView
            key={gameId}
            gameId={gameId}
            seed={seed}
            onBack={handleBack}
            onPlayer={setPlayer}
            followed={follows.has(gameId)}
            onToggleFollow={() => toggleFollow(gameId)}
          />
        )}
        {drill === 'team' && teamId && <TeamView key={teamId} teamId={teamId} onBack={handleBack} onPlayer={setPlayer} />}
        {!drill && tab === 'home' && (
          <HomeView
            games={games}
            loading={loading}
            error={error}
            lines={lines}
            onOpen={(id) => setGameId(id)}
            onTeam={(id) => setTeamId(id)}
            onRetry={refresh}
          />
        )}
        {!drill && tab === 'scores' && (
          <ScoresView
            games={games}
            lines={lines}
            loading={loading}
            error={error}
            onOpen={(id) => setGameId(id)}
            onRetry={refresh}
            isToday={isToday(date)}
            favorites={favoriteIds}
          />
        )}
        {!drill && tab === 'standings' && <StandingsView onTeam={(id) => setTeamId(id)} />}
      </main>

      <ToastStack
        items={alerts.items}
        sound={alertSound.enabled}
        onOpen={(id) => {
          setGameId(id);
          setTeamId(null);
          setPlayer(null);
        }}
        onDismiss={alerts.dismiss}
      />

      {player && <PlayerSheet target={player} onClose={() => setPlayer(null)} />}
    </div>
  );
}
