import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw, Settings } from 'lucide-react';
import {
  ENDPOINTS,
  TTL,
  addDays,
  clearEspnCache,
  dateHeading,
  espnJson,
  isToday,
  elapsedUpdated,
  ymd,
} from './client';
import { normalizeScoreboard } from './normalize';
import { useBoardLines } from './useOdds';
import { GameCard, PlayerTarget } from './types';
import { EspnMark, LiveDot } from './bits';
import { ScoresView } from './ScoresView';
import { GameView } from './GameView';
import { StandingsView } from './StandingsView';
import { TeamView } from './TeamView';
import { PlayerSheet } from './PlayerSheet';
import { HomeView } from './HomeView';
import { ToastStack, useAlertPrefs, useFollows, useGameAlerts } from './alerts';
import { usePanelPrefs } from './panelPrefs';
import { LIVE_INTERVAL, isDue, pollDelay } from './polling';
import { useAlertFeed } from './useAlertFeed';

type Tab = 'home' | 'scores' | 'standings';

function UpdatedClock({ at }: { at: number | null }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!at) return;
    setNow(Date.now());
    const id = window.setInterval(() => {
      if (!document.hidden) setNow(Date.now());
    }, 10);
    return () => window.clearInterval(id);
  }, [at]);

  if (!at) return null;
  return <span className="e-tabbar-meta">Updated {elapsedUpdated(at, now)}</span>;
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
    espnJson(ENDPOINTS.scoreboard(dayKey), TTL.scoreboard)
      .then((payload) => {
        if (cancelled) return;
        setGames(normalizeScoreboard(payload));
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
      <header className="e-top">
        <div className="e-top-left">
          <EspnMark />
          <span className="e-league">SIDELINE</span>
        </div>
        <div className="e-top-right">
          {!drill && tab !== 'standings' && liveCount > 0 && (
            <span className="e-live-pill">
              <LiveDot />
              {liveCount} LIVE
            </span>
          )}
          <button className="e-icon-btn" onClick={refresh} type="button" aria-label="Refresh data" title="Refresh">
            <RefreshCw size={14} />
          </button>
          <button className="e-icon-btn" onClick={openSettings} type="button" aria-label="Settings" title="Settings">
            <Settings size={14} />
          </button>
        </div>
      </header>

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
          <span className="e-tabbar-meta">
            {tab !== 'standings' && <UpdatedClock at={updatedAt} />}
          </span>
        </nav>
      )}

      {!drill && tab === 'scores' && (
        <div className="e-datebar">
          <button
            className="e-icon-btn"
            onClick={() => setDate((current) => addDays(current, -1))}
            type="button"
            aria-label="Previous day"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="e-date-center">
            <button
              className="e-date-main"
              onClick={() => setDate(new Date())}
              type="button"
              title="Jump to today"
            >
              {dateHeading(date)}
            </button>
            <span className="e-date-sub">
              {isToday(date) ? 'Today' : date.getFullYear()} · {games.length} {games.length === 1 ? 'game' : 'games'}
            </span>
          </div>
          <button
            className="e-icon-btn"
            onClick={() => setDate((current) => addDays(current, 1))}
            type="button"
            aria-label="Next day"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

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
          />
        )}
        {!drill && tab === 'standings' && <StandingsView onTeam={(id) => setTeamId(id)} />}
      </main>

      <ToastStack
        items={alerts.items}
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
