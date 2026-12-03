import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, ExternalLink, Plus, RefreshCw, SlidersHorizontal, Star, X } from 'lucide-react';
import { ENDPOINTS, TTL, clockLabel, dateHeading, espnJson, ordinal } from '@/espn/client';
import { AlertItem, AlertKind } from '@/espn/types';
import { Logo } from '@/espn/bits';
import { ALERT_META, ToastStack, previewAlert, useAlertPrefs } from '@/espn/alerts';
import { useAlertSound } from '@/espn/sound';
import { GAME_SECTIONS, HOME_SECTIONS, sectionOn, useSectionPrefs } from '@/espn/prefs';
import type { FavoriteNextGame, FavoriteTeam } from '@/espn/favorites';
import { MAX_FAVORITES, normalizeFavoriteTeams, nextGameFromSchedule, useFavorites } from '@/espn/favorites';
import type { GameTabId, StartView } from '@/espn/panelPrefs';
import {
  GAME_TAB_OPTIONS,
  LINEUP_MINIMUM_OPTIONS,
  LINEUP_PAD_OPTIONS,
  START_VIEW_OPTIONS,
  usePanelPrefs,
} from '@/espn/panelPrefs';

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

const dayKey = (date: Date): string => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

const REPO_URL = 'https://github.com/trained/databallr';
const GITHUB_MANIFEST_URL = 'https://raw.githubusercontent.com/trained/databallr/main/manifest.json';

type UpdateState = 'idle' | 'checking' | 'current' | 'available' | 'error';

function isNewerVersion(candidate: string, installed: string): boolean {
  const next = candidate.split('.').map((part) => Number.parseInt(part, 10) || 0);
  const current = installed.split('.').map((part) => Number.parseInt(part, 10) || 0);
  for (let i = 0; i < Math.max(next.length, current.length); i += 1) {
    const nextPart = next[i] ?? 0;
    const currentPart = current[i] ?? 0;
    if (nextPart !== currentPart) return nextPart > currentPart;
  }
  return false;
}

function whenLabel(game: FavoriteNextGame): string {
  if (game.state === 'in') return game.period ? `LIVE · ${ordinal(game.period)} ${game.clock}` : 'LIVE';
  const date = new Date(game.date);
  if (Number.isNaN(date.getTime())) return game.detail || 'TBD';
  const now = new Date();
  if (dayKey(date) === dayKey(now)) return `TODAY · ${clockLabel(game.date)}`;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (dayKey(date) === dayKey(tomorrow)) return `TOMORROW · ${clockLabel(game.date)}`;
  return `${dateHeading(date)} · ${clockLabel(game.date)}`;
}

function FavoriteRow({
  team,
  next,
  onRemove,
}: {
  team: FavoriteTeam;
  next: FavoriteNextGame | 'error' | null | undefined;
  onRemove: () => void;
}) {
  const live = next !== 'error' && next?.state === 'in';
  return (
    <div className="s-fav">
      <Logo src={team.logo} size={30} />
      <div className="s-fav-info">
        <span className="s-fav-name">
          <b>{team.abbr}</b>
          <span>{team.name}</span>
        </span>
        {next === 'error' ? (
          <span className="s-fav-next is-error">Next game unavailable · refresh to retry</span>
        ) : next === undefined ? (
          <span className="s-fav-next s-quiet">Checking next game…</span>
        ) : next === null ? (
          <span className="s-fav-next s-quiet">No upcoming games on the schedule</span>
        ) : (
          <span className={`s-fav-next${live ? ' is-live' : ''}`}>
            <span className="s-fav-vs">{next.home ? 'vs' : 'at'}</span>
            <Logo src={next.opponentLogo} size={14} />
            <b>{next.opponentAbbr}</b>
            <em>{whenLabel(next)}</em>
          </span>
        )}
      </div>
      {live && next.teamScore && next.opponentScore ? (
        <span className="s-fav-score">
          {next.teamScore}–{next.opponentScore}
        </span>
      ) : null}
      <button className="s-fav-remove" type="button" onClick={onRemove} aria-label={`Remove ${team.name}`}>
        <X size={13} />
      </button>
    </div>
  );
}

function FavoritesCard() {
  const { ids, toggleFavorite, clearFavorites } = useFavorites();
  const [teams, setTeams] = useState<FavoriteTeam[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(true);
  const [teamsError, setTeamsError] = useState(false);
  const [nextGames, setNextGames] = useState<Record<string, FavoriteNextGame | 'error' | null>>({});
  const [schedulesLoading, setSchedulesLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  const loadTeams = useCallback((force = false) => {
    setTeamsLoading(true);
    setTeamsError(false);
    espnJson(ENDPOINTS.teams(), TTL.teams, force)
      .then((payload) => setTeams(normalizeFavoriteTeams(payload)))
      .catch(() => setTeamsError(true))
      .finally(() => setTeamsLoading(false));
  }, []);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  useEffect(() => {
    let cancelled = false;
    if (!ids.length) {
      setNextGames({});
      setSchedulesLoading(false);
      return () => {
        cancelled = true;
      };
    }
    setSchedulesLoading(true);
    Promise.all(
      ids.map(async (id) => {
        try {
          const payload = await espnJson(ENDPOINTS.teamSchedule(id), TTL.teamSchedule, reload > 0);
          return [id, nextGameFromSchedule(payload, id)] as const;
        } catch {
          return [id, 'error'] as const;
        }
      }),
    )
      .then((entries) => {
        if (!cancelled) setNextGames(Object.fromEntries(entries));
      })
      .finally(() => {
        if (!cancelled) setSchedulesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ids, reload]);

  const refresh = useCallback(() => {
    setReload((value) => value + 1);
    loadTeams(true);
  }, [loadTeams]);

  const byId = new Map(teams.map((team) => [team.id, team]));
  const selected = ids.map((id) => byId.get(id)).filter((team): team is FavoriteTeam => Boolean(team));
  const available = teams.filter((team) => !ids.includes(team.id));
  const atLimit = ids.length >= MAX_FAVORITES;

  useEffect(() => {
    if (!pickerOpen) return undefined;
    const closeOnOutside = (event: PointerEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) setPickerOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPickerOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [pickerOpen]);

  useEffect(() => {
    if (atLimit) setPickerOpen(false);
  }, [atLimit]);

  const addTeam = (id: string) => {
    toggleFavorite(id);
    setPickerOpen(false);
  };

  return (
    <section className="s-card">
      <header className="s-card-head">
        <span className="s-card-icon">
          <Star size={13} />
        </span>
        <h2>Favorite teams</h2>
        <span className="s-badge">{ids.length ? `${ids.length}/${MAX_FAVORITES}` : 'NONE'}</span>
        <button
          className="s-icon"
          type="button"
          onClick={refresh}
          disabled={teamsLoading || schedulesLoading}
          aria-label="Refresh favorite teams and schedules"
          title="Refresh teams and schedules"
        >
          <RefreshCw size={12} />
        </button>
      </header>
      <p className="s-note">
        Pin up to five teams. Sideline keeps the next tip-off here, so you don&apos;t have to rebuild a games list every
        day.
      </p>

      {teamsLoading && !teams.length ? (
        <p className="s-note s-quiet">Loading the NBA team directory…</p>
      ) : teamsError && !teams.length ? (
        <p className="s-note s-quiet">
          The team directory couldn&apos;t be loaded.{' '}
          <button className="s-link" type="button" onClick={() => loadTeams(true)}>
            Try again
          </button>
        </p>
      ) : (
        <>
          {ids.length === 0 ? (
            <div className="s-fav-empty">
              <Star size={16} />
              <b>No favorite teams yet</b>
              <span>Add a team and its next game will stay pinned here.</span>
            </div>
          ) : (
            <div className="s-fav-list">
              {selected.map((team) => (
                <FavoriteRow
                  key={team.id}
                  team={team}
                  next={nextGames[team.id]}
                  onRemove={() => toggleFavorite(team.id)}
                />
              ))}
            </div>
          )}

          {teamsError ? (
            <p className="s-note s-quiet">
              The team list is stale.{' '}
              <button className="s-link" type="button" onClick={() => loadTeams(true)}>
                Reload directory
              </button>
            </p>
          ) : available.length > 0 ? (
            <div className="s-team-picker" ref={pickerRef}>
              <button
                className={`s-team-trigger${pickerOpen ? ' is-open' : ''}`}
                type="button"
                onClick={() => setPickerOpen((value) => !value)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown' && !pickerOpen) {
                    event.preventDefault();
                    setPickerOpen(true);
                  }
                }}
                disabled={atLimit}
                aria-haspopup="listbox"
                aria-expanded={pickerOpen}
                aria-label="Add a favorite team"
                title={atLimit ? `You can follow up to ${MAX_FAVORITES} teams` : 'Add a favorite team'}
              >
                <Plus size={14} aria-hidden="true" />
                <span>{atLimit ? 'Five-team limit reached' : 'Add a favorite team…'}</span>
                <ChevronDown size={13} aria-hidden="true" />
              </button>
              {pickerOpen && (
                <div className="s-team-menu" role="listbox" aria-label="Available NBA teams">
                  {available.map((team) => (
                    <button
                      className="s-team-option"
                      key={team.id}
                      type="button"
                      role="option"
                      aria-selected="false"
                      onClick={() => addTeam(team.id)}
                    >
                      <Logo src={team.logo} size={20} />
                      <b>{team.abbr}</b>
                      <span>{team.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          <div className="s-fav-foot">
            <span className="s-note s-quiet">
              {atLimit
                ? `Up to ${MAX_FAVORITES} teams. Remove one to add another.`
                : 'Next games are checked from each team’s ESPN schedule.'}
            </span>
            {ids.length > 0 ? (
              <button className="s-link s-clear" type="button" onClick={clearFavorites}>
                Clear all
              </button>
            ) : null}
          </div>
        </>
      )}
    </section>
  );
}

function PanelPreferences() {
  const panel = usePanelPrefs();

  return (
    <section className="s-card s-card-wide">
      <header className="s-card-head">
        <span className="s-card-icon">
          <SlidersHorizontal size={13} />
        </span>
        <h2>Panel preferences</h2>
        <span className="s-badge">SAVED LOCALLY</span>
      </header>
      <p className="s-note">
        Set the panel up once. Start screen, game tab and lineup options apply the next time you open them;
        auto-refresh takes effect immediately.
      </p>

      <div className="s-preferences">
        <label className="s-field">
          <span className="s-field-label">START SCREEN</span>
          <span className="s-select-wrap">
            <select
              className="s-select"
              value={panel.startView}
              onChange={(event) => panel.setStartView(event.target.value as StartView)}
            >
              {START_VIEW_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </span>
          <em>Where Sideline lands when the side panel opens.</em>
        </label>

        <label className="s-field">
          <span className="s-field-label">DEFAULT GAME TAB</span>
          <span className="s-select-wrap">
            <select
              className="s-select"
              value={panel.gameTab}
              onChange={(event) => panel.setGameTab(event.target.value as GameTabId)}
            >
              {GAME_TAB_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </span>
          <em>The first deck panel for a live or finished game.</em>
        </label>

        <label className="s-field">
          <span className="s-field-label">LINEUP PADDING</span>
          <span className="s-select-wrap">
            <select
              className="s-select"
              value={String(panel.lineupPad)}
              onChange={(event) => panel.setLineupPad(Number(event.target.value))}
            >
              {LINEUP_PAD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </span>
          <em>How far a thin lineup sample is pulled toward the team's night. Raw leaves the per-100 numbers unadjusted.</em>
        </label>

        <label className="s-field">
          <span className="s-field-label">LINEUP MINIMUM MINUTES</span>
          <span className="s-select-wrap">
            <select
              className="s-select"
              value={String(panel.lineupMinSeconds)}
              onChange={(event) => panel.setLineupMinSeconds(Number(event.target.value))}
            >
              {LINEUP_MINIMUM_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </span>
          <em>Hide groups that shared the floor for less than this. Applies to every lineup size.</em>
        </label>

        <div className="s-field s-field-switch">
          <div className="s-field-head">
            <span className="s-field-label">LIVE AUTO-REFRESH</span>
            <Switch
              on={panel.autoRefresh}
              label="Auto-refresh live data"
              onClick={() => panel.setAutoRefresh(!panel.autoRefresh)}
            />
          </div>
          <em>Live data refreshes every 15 seconds and idle scoreboards less often; markets use their own cadence.</em>
        </div>
      </div>
    </section>
  );
}

export default function Options({ title }: { title?: string }) {
  const alerts = useAlertPrefs();
  const sound = useAlertSound();
  const sections = useSectionPrefs();
  const [toasts, setToasts] = useState<AlertItem[]>([]);
  const [note, setNote] = useState('');
  const [version, setVersion] = useState('');
  const [updateState, setUpdateState] = useState<UpdateState>('idle');
  const [latestVersion, setLatestVersion] = useState('');

  useEffect(() => {
    if (title) document.title = `${title} · ESPN Sideline`;
    try {
      setVersion((globalThis as any).chrome?.runtime?.getManifest?.()?.version || '');
    } catch {
      // Not running as an extension page.
    }
  }, [title]);

  const checkForUpdates = useCallback(async () => {
    if (!version) return;
    setUpdateState('checking');
    setLatestVersion('');
    try {
      const response = await fetch(`${GITHUB_MANIFEST_URL}?t=${Date.now()}`, {
        cache: 'no-store',
        // A stalled connection would otherwise leave the header on
        // "Checking GitHub..." until the page closes.
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      const data = (await response.json()) as { version?: unknown };
      const candidate = typeof data.version === 'string' ? data.version.trim() : '';
      if (!/^\d+(?:\.\d+){0,3}$/.test(candidate)) throw new Error('Invalid version');
      setLatestVersion(candidate);
      setUpdateState(isNewerVersion(candidate, version) ? 'available' : 'current');
    } catch {
      setUpdateState('error');
    }
  }, [version]);

  useEffect(() => {
    if (!version) return;
    void checkForUpdates();
  }, [version, checkForUpdates]);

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
  const updateCopy =
    updateState === 'checking'
      ? 'Checking GitHub…'
      : updateState === 'current'
        ? 'Up to date with GitHub.'
        : updateState === 'available'
          ? `v${latestVersion} is available.`
          : updateState === 'error'
            ? "Couldn't reach GitHub. Try again."
            : '';

  return (
    <div className="s-wrap">
      <header className="s-head">
        <div className="s-brand">
          <div>
            <h1>
              Sideline settings
              {version ? <span className="s-version">v{version}</span> : null}
            </h1>
            <p>Second-screen NBA data. Alerts, favorite teams, panel defaults and the blocks you use.</p>
            <div className="s-meta">
              <button
                className="s-update-link"
                type="button"
                onClick={() => void checkForUpdates()}
                disabled={!version || updateState === 'checking'}
                title="Check the public GitHub repository for a newer build"
              >
                <RefreshCw size={10} className={updateState === 'checking' ? 's-spin' : undefined} />
                {updateState === 'checking' ? 'Checking…' : 'Check for updates'}
              </button>
              <span className={`s-update-state is-${updateState}`} aria-live="polite">
                {updateCopy}
              </span>
              {updateState === 'available' ? (
                <a className="s-update-link" href={REPO_URL} target="_blank" rel="noreferrer">
                  View on GitHub <ExternalLink size={10} />
                </a>
              ) : null}
            </div>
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
            <span className="s-badge">
              {onAlerts}/{ALERT_META.length} ON
            </span>
          </header>
          <p className="s-note">
            Follow a game in the panel and its scoreboard changes become alerts — no extra permissions, no push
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
            <div className="s-row" key="sound">
              <span className="s-row-copy">
                <b>Sound</b>
                <em>Turn the chime on or off — click the switch to hear it.</em>
              </span>
              <Switch
                on={sound.enabled}
                label="Alert sound"
                onClick={() => {
                  sound.toggle();
                  if (!sound.enabled) sound.play('tip');
                }}
              />
            </div>
          </div>

          <div className="s-tests">
            <span className="s-tests-label">TEST AN ALERT</span>
            <div className="s-test-btns">
              {ALERT_META.map((meta) => (
                <button
                  key={meta.kind}
                  type="button"
                  onClick={() => {
                    testAlert(meta.kind);
                    if (sound.enabled) sound.play(meta.kind);
                  }}
                >
                  {meta.label}
                </button>
              ))}
            </div>
            <p className="s-note s-quiet">Tests render the real toast here, at side-panel width.</p>
          </div>
        </section>

        <FavoritesCard />

        <PanelPreferences />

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
