import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, ExternalLink, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { ENDPOINTS, TTL, espnJson, ymd } from '@/espn/client';
import { normalizeScoreboard } from '@/espn/normalize';
import { AlertItem, AlertKind, GameCard } from '@/espn/types';
import { EspnMark, LiveDot, Logo } from '@/espn/bits';
import {
  ALERT_META,
  ToastStack,
  previewAlert,
  useAlertPrefs,
  useFollows,
} from '@/espn/alerts';
import { GAME_SECTIONS, HOME_SECTIONS, sectionOn, useSectionPrefs } from '@/espn/prefs';

function Switch({
  on,
  label,
  onClick,
}: {
  on: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`s-switch${on ? ' is-on' : ''}`}
      onClick={onClick}
    >
      <span />
    </button>
  );
}

function stateLabel(game: GameCard): string {
  if (game.state === 'in') return `Q${game.period} · ${game.clock}`;
  if (game.state === 'post') return 'FINAL';
  const date = new Date(game.date);
  if (Number.isNaN(date.getTime())) return 'SCHEDULED';
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function ActiveGames({ follows, toggleFollow }: { follows: Set<string>; toggleFollow: (id: string) => void }) {
  const [games, setGames] = useState<GameCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setFailed(false);
    espnJson(ENDPOINTS.scoreboard(ymd(new Date())), TTL.scoreboard, true)
      .then((payload) => setGames(normalizeScoreboard(payload)))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sorted = useMemo(() => {
    const weight = (game: GameCard) => (game.state === 'in' ? 0 : game.state === 'pre' ? 1 : 2);
    return games.slice().sort((a, b) => weight(a) - weight(b));
  }, [games]);

  const live = sorted.filter((game) => game.state === 'in').length;

  return (
    <section className="s-card">
      <header className="s-card-head">
        <span className="s-card-icon">
          <RefreshCw size={13} />
        </span>
        <h2>Today&apos;s games</h2>
        <span className={`s-badge${live ? ' is-live' : ''}`}>{live ? `${live} LIVE` : `${sorted.length} GAMES`}</span>
        <button className="s-icon" type="button" onClick={load} aria-label="Refresh games" title="Refresh games">
          <RefreshCw size={12} />
        </button>
      </header>
      <p className="s-note">Follow a game here and its alerts are live in the side panel.</p>

      {loading && !sorted.length && <p className="s-note s-quiet">Loading today&apos;s board…</p>}
      {failed && !sorted.length && (
        <p className="s-note s-quiet">
          The scoreboard couldn&apos;t be loaded.{' '}
          <button className="s-link" type="button" onClick={load}>
            Try again
          </button>
        </p>
      )}
      {!loading && !failed && !sorted.length && <p className="s-note s-quiet">No NBA games on today&apos;s board.</p>}

      <div className="s-games">
        {sorted.map((game) => {
          const followed = follows.has(game.id);
          return (
            <div className="s-game" key={game.id}>
              <span className={`s-game-state${game.state === 'in' ? ' is-live' : ''}`}>
                {game.state === 'in' && <LiveDot />}
                {stateLabel(game)}
              </span>
              <span className="s-game-teams">
                <span>
                  <Logo src={game.away.logo} size={16} />
                  {game.away.abbr}
                  {game.state !== 'pre' && <b>{game.away.score}</b>}
                </span>
                <span>
                  <Logo src={game.home.logo} size={16} />
                  {game.home.abbr}
                  {game.state !== 'pre' && <b>{game.home.score}</b>}
                </span>
              </span>
              <button
                type="button"
                className={`s-follow${followed ? ' is-on' : ''}`}
                aria-pressed={followed}
                onClick={() => toggleFollow(game.id)}
              >
                {followed ? 'FOLLOWING' : 'FOLLOW'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Options({ title }: { title?: string }) {
  const alerts = useAlertPrefs();
  const sections = useSectionPrefs();
  const { follows, toggleFollow } = useFollows();
  const [toasts, setToasts] = useState<AlertItem[]>([]);
  const [note, setNote] = useState('');
  const [version, setVersion] = useState('');

  useEffect(() => {
    if (title) document.title = `${title} · ESPN Sideline`;
    try {
      setVersion((globalThis as any).chrome?.runtime?.getManifest?.()?.version || '');
    } catch {
      // Not running as an extension page.
    }
  }, [title]);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id));
  }, []);

  const testAlert = useCallback((kind: AlertKind) => {
    setToasts((current) => [previewAlert(kind), ...current].slice(0, 3));
  }, []);

  const openPanel = useCallback(async () => {
    try {
      const api = (globalThis as any).chrome;
      const current = await api.windows.getCurrent();
      await api.sidePanel.open({ windowId: current.id });
      setNote('');
    } catch (err) {
      setNote('Chrome blocked the panel from opening. Use the Sideline icon in the toolbar.');
    }
  }, []);

  const onAlerts = ALERT_META.filter((meta) => alerts.prefs[meta.kind]).length;

  return (
    <div className="s-wrap">
      <header className="s-head">
        <div className="s-brand">
          <EspnMark />
          <div>
            <h1>
              Sideline settings
              {version ? <span className="s-version">v{version}</span> : null}
            </h1>
            <p>Second-screen NBA data. Alerts, dashboard blocks and the games you follow.</p>
          </div>
        </div>
        <button className="s-primary" type="button" onClick={openPanel}>
          Open side panel
          <ExternalLink size={13} />
        </button>
      </header>
      {note && <p className="s-banner">{note}</p>}

      <main className="s-grid">
        <section className="s-card">
          <header className="s-card-head">
            <span className="s-card-icon">
              <Bell size={13} />
            </span>
            <h2>Alerts</h2>
            <span className="s-badge">{onAlerts}/{ALERT_META.length} ON</span>
          </header>
          <p className="s-note">
            Alerts are generated from scoreboard changes in the games you follow — no extra permissions, no push
            service. Turn kinds on or off; changes apply to an open panel immediately.
          </p>

          <div className="s-rows">
            {ALERT_META.map((meta) => (
              <div className="s-row" key={meta.kind}>
                <span className="s-row-copy">
                  <b>{meta.label}</b>
                  <em>{meta.hint}</em>
                </span>
                <Switch
                  on={alerts.prefs[meta.kind]}
                  label={meta.label}
                  onClick={() => alerts.toggle(meta.kind)}
                />
              </div>
            ))}
          </div>

          <div className="s-tests">
            <span className="s-tests-label">TEST AN ALERT</span>
            <div className="s-test-btns">
              {ALERT_META.map((meta) => (
                <button key={meta.kind} type="button" onClick={() => testAlert(meta.kind)}>
                  {meta.label}
                </button>
              ))}
            </div>
            <p className="s-note s-quiet">Tests render the real toast here, at side-panel width.</p>
          </div>
        </section>

        <ActiveGames follows={follows} toggleFollow={toggleFollow} />

        <section className="s-card s-card-wide">
          <header className="s-card-head">
            <span className="s-card-icon">
              <SlidersHorizontal size={13} />
            </span>
            <h2>Dashboard blocks</h2>
            <button className="s-link s-reset" type="button" onClick={sections.reset}>
              Reset all
            </button>
          </header>
          <p className="s-note">
            Hide the blocks you don&apos;t use. The side panel keeps a matching SECTIONS menu on every screen, so you
            can change this on the fly too.
          </p>

          <div className="s-groups">
            <div className="s-group">
              <span className="s-group-label">GAME VIEW</span>
              {GAME_SECTIONS.map((def) => (
                <div className="s-row is-compact" key={def.id}>
                  <span className="s-row-copy">
                    <b>{def.label}</b>
                    <em>{def.hint}</em>
                  </span>
                  <Switch
                    on={sectionOn(sections.prefs, def.id)}
                    label={def.label}
                    onClick={() => sections.toggle(def.id)}
                  />
                </div>
              ))}
            </div>

            <div className="s-group">
              <span className="s-group-label">HOME DASHBOARD</span>
              {HOME_SECTIONS.map((def) => (
                <div className="s-row is-compact" key={def.id}>
                  <span className="s-row-copy">
                    <b>{def.label}</b>
                    <em>{def.hint}</em>
                  </span>
                  <Switch
                    on={sectionOn(sections.prefs, def.id)}
                    label={def.label}
                    onClick={() => sections.toggle(def.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="s-foot">
        <span>Data from ESPN&apos;s public endpoints.</span>
        <span>No account, no API key, no tracking.</span>
      </footer>

      <ToastStack items={toasts} onOpen={() => undefined} onDismiss={dismissToast} />
    </div>
  );
}
