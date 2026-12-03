# Sideline

**A second-screen NBA dashboard that lives in your browser's side panel.**

**Data from ESPN's public endpoints, book pages and prediction markets. No account, no payment, no API key, no tracking.**

**Version 2.29.3** · Manifest V3 · Chromium 120+ · [Release notes](CHANGELOG.md)

Sideline turns the space beside the game into a live control room: scores, win probability, shot maps, six-factor rates, play-by-play, box scores and market lines — without leaving the tab you're watching.

It is an unofficial fan project built on ESPN's public endpoints, the public DraftKings and FanDuel pages, and Kalshi and Polymarket. No account, no API key, no separate server.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/scores-v2.png" width="340" alt="The scores tab: a scrollable date strip above seven in-progress games, each with both logos, the score between them and each team's colour behind the card">
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/shot-lab-v3.png" width="340" alt="The shot lab: shooter chips, shot totals, a half court tinted in the selected team's colour with its logo on the floor, and the zone table">
    </td>
  </tr>
</table>

## What it does

### A focused game deck, not an endless scroll

Every live or finished game is split into five sticky tabs:

| Tab | What's inside |
| --- | --- |
| **GAME** | Game pulse — runs with how each was built (clock, trips, points per possession, stops, the five on the floor) — plus momentum (win probability, biggest lead, a readout under the chart) |
| **SHOTS** | Shot lab: shooter chips, shots or shaded-zones view, assisted and blocked filters, a court tinted in the selected team's colour with its logo faint on the floor, a five-zone table, PNG/copy export, a scouting card on every attempt, plus six-factor rates |
| **STATS** | Box score for either team, sortable by any column, and a side-by-side team comparison |
| **PLAYS** | Team-coloured play tiles with the team's logo tilted behind, clock, score and points, and a hover line for the player involved |
| **LINE** | Spread, total and moneyline with fair price, open-to-now line movement, an injury report grouped by team, a book-by-book table (DraftKings and FanDuel) with hold and over/under prices, and prediction markets |

Only the active panel is mounted, the tab deck stays pinned under the scoreboard, and switching tabs pulls the new panel back under the deck. Pregame games keep a compact matchup-and-line page.

There is no banner: the tabs sit at the top of the panel, and refresh, auto-refresh and Settings live behind one menu button beside them.

### Follow the slate

- Live, upcoming and final games on one dashboard
- **Spotlight** for the closest line and **Also Today** for the rest of the slate
- Top scorers, a six-team league snapshot and last night's results
- Live games in the list wear the game header too: logo against logo with the score between them, a gradient from each team's colour and each team's logo tilted faintly behind its own side
- Every signed number reads as direction rather than judgement: a plus is blue, a minus is red, on spreads, moneylines, prices, NET RTG and the +/- column alike — while a line that moved stays neutral, because a spread shifting is news, not good or bad
- The home tab wears it as well — live games in LIVE NOW are lit by both teams' colours with their logos behind the row, and the spotlight card is lit from both corners the same way — and the game view hero carries both logos tilted behind the scoreline
- A scrollable **date strip** on the scores tab: today sits in the middle, the next two weeks run off to the right, and the night you pick scrolls itself into view
- One-tap follow on any game
- Favorite teams (set in Settings) pin their games to the top of the scores list, marked with a gold star, while LIVE NOW still leads with what is actually on

### Understand the game

- **Live score flashes** — a score that moves pulses and floats the points above it, so the panel tells you what changed
- **Game pulse** — scoring runs with how they were built: the clock it took, trips used, points per possession, opponent stops, and the five on the floor for it
- **Momentum** — ESPN win probability with biggest lead, lead changes and time ahead, and a readout under the chart: peak swing at rest, and on hover (or arrow keys) the clock, score, both probabilities, the swing and the play that moved it
- **Shot chart** — makes and misses by zone, in the selected team's colours: the floor wash, the paint, the made dots and the legend all follow the team, with its logo translucent behind the action. Hover a shot for the shooter's headshot, result, period, clock, zone, distance and game totals; the chart is one keyboard stop, with arrow keys stepping through attempts and Shift for ten at a time
- **Shot lab filters** — pick a shooter, dim everything but assisted or blocked attempts, and switch to a zone map shaded by FG%
- **Zone table** — Rim, Paint, Mid, Corner 3 and Above-break 3 with makes, attempts, FG% and shot share, next to a shooting line for the night (FG, points and eFG%)
- **Chart export** — download the chart as a PNG or copy it to the clipboard
- **Six factors** — per-100 offensive rating, defensive rating, net rating, effective field-goal percentage, turnover rate and offensive-rebound rate, for both teams
- **Season profile** — the same factors across a team's season, with league ranks and a basic-feed fallback
- **Box score and team stats** — per-player lines you can sort by any column (tap a header for high-to-low, again for low-to-high, again for the lineup order), DNP handling and team comparison bars. Rows open the player card by click or Enter, and the card takes focus, keeps Tab inside itself and hands focus back when it closes
- **Lineups** — every group ESPN's starters and substitution log can reconstruct, at 2, 3, 4 or 5 men, with minutes and OFF/DEF/NET per 100 possessions, a quarter window, sortable columns and player filters to see what the groups they share actually do together
- **Play-by-play** — the latest possessions as team-tinted tiles that slide in as they arrive; hover (or focus) one for the player's headshot, his line so far, the points on the play and the run it belongs to
- **Player cards** — tonight's line led by points, rebounds and assists, season averages in their own block, a live badge when the player is on the floor, shooting splits and a player-specific shot chart
- **Markets** — spread, total, moneyline, book prices and consensus fair value

### Alerts that stay out of the way

Follow a game and Sideline watches the scoreboard for changes:

- **Tip-off**
- **Lead changes**
- **Clutch** — a five-point game or closer in the last five minutes
- **Scoring runs** — a 6–0 run
- **Final**

Alerts are computed locally from scoreboard deltas and shown as toasts in the panel: a pale card with dark text — the only light surface in the app, so it reads at a glance — framed in the team's colour, with a kind icon, a countdown bar and a flash on arrival, stacked three deep. Each kind also has its own short chime — a rising pair for tip-off, a repeated chirp for clutch, a falling trio for the final — synthesised in the panel with the Web Audio API, so there is no audio file to download.

There is no push service, no account and no notification permission. Every alert type can be toggled or previewed in Settings, and sound has its own switch there.

### Make it yours

- A `SECTIONS` menu on the dashboard and game view
- Settings switches for every alert type and dashboard block
- Settings previews the real toast at side-panel width, and plays its chime
- **Alert sound** — one switch, on by default; the panel unlocks audio on your first click, as Chrome requires
- **Favorite teams** — pin up to five teams; each row keeps the next tip-off, opponent, home/away and live score, so Settings no longer needs a daily games list
- **Panel defaults** — choose the start screen (Home, Scores or Standings), the first game tab and whether live data auto-refreshes
- Reduced-motion support for the winner animation, tab playhead and hover card

## Screenshots

Every shot below is the real panel at 320 px in a Chromium side panel, rendered against live ESPN data (a finished Lakers–Pelicans game from December 2). Nothing is mocked up; the settings page is shown at its own width.

<table>
  <tr>
    <td align="center" width="50%">
      <a href="docs/screenshots/dashboard-v4.png"><img src="docs/screenshots/dashboard-v4.png" width="320" alt="Home dashboard with the live slate, spotlight card and top scorers"></a>
      <br><sub><b>Home</b> — live slate, spotlight, scorers</sub>
    </td>
    <td align="center" width="50%">
      <a href="docs/screenshots/scores-v2.png"><img src="docs/screenshots/scores-v2.png" width="320" alt="Scores tab with the scrollable date strip and today's live games"></a>
      <br><sub><b>Scores</b> — the date strip and the night's games</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="docs/screenshots/game-deck-v4.png"><img src="docs/screenshots/game-deck-v4.png" width="320" alt="Game view with the team-coloured hero score, linescore, game pulse and win probability"></a>
      <br><sub><b>Game deck</b> — hero score, linescore, pulse</sub>
    </td>
    <td align="center" width="50%">
      <a href="docs/screenshots/shot-lab-v3.png"><img src="docs/screenshots/shot-lab-v3.png" width="320" alt="Shot lab with shooter chips, a team-red half court carrying the Hawks logo and the zone table"></a>
      <br><sub><b>Shot lab</b> — team-coloured court and zones</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="docs/screenshots/play-by-play-v3.png"><img src="docs/screenshots/play-by-play-v3.png" width="320" alt="Team-coloured play tiles, newest first"></a>
      <br><sub><b>Play by play</b> — tinted possession tiles</sub>
    </td>
    <td align="center" width="50%">
      <a href="docs/screenshots/box-score-v2.png"><img src="docs/screenshots/box-score-v2.png" width="320" alt="Box score with sortable columns and player headshots"></a>
      <br><sub><b>Box score</b> — sort any column, tap a player</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="docs/screenshots/closing-line-v4.png"><img src="docs/screenshots/closing-line-v4.png" width="320" alt="Line tab with movement, the grouped injury report and the two-book table"></a>
      <br><sub><b>Closing line</b> — movement, injuries, two books</sub>
    </td>
    <td align="center" width="50%">
      <a href="docs/screenshots/player-card-v3.png"><img src="docs/screenshots/player-card-v3.png" width="320" alt="Player card with a cut-out headshot, tonight's line and season averages"></a>
      <br><sub><b>Player card</b> — tonight, then the season</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/toasts-v4.png" width="420" alt="Two alert toasts: a clutch warning and a final, each a pale card with dark text, a team-coloured border, icon and countdown bar">
  <br><sub>Alerts arrive as toasts, three deep, with a chime per kind.</sub>
</p>

<p align="center">
  <img src="docs/screenshots/settings-v2.png" width="760" alt="Sideline settings: alerts with the sound switch, favorite teams, panel preferences and dashboard blocks">
  <br><sub>Settings: alert kinds and sound, favorite teams, panel defaults, dashboard blocks.</sub>
</p>

## Install

Sideline is a Manifest V3 extension for Chromium browsers. The built extension is committed, so you do not need Node.js to try it.

1. Clone or download this repository.
2. Open `chrome://extensions` in Chrome, or `edge://extensions` in Edge.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select the repository folder — the folder that contains `manifest.json`.
5. Pin **ESPN Sideline** to the toolbar and click the icon. The side panel opens.
6. Use the settings menu beside the panel tabs for Settings.

Works best in a recent Chrome or Edge (Chromium 120+). The panel is designed for narrow widths and fits a 320 px side panel without horizontal overflow.

## Version and updates

Current release: **2.29.3** · [Changelog](CHANGELOG.md) · [Release process](docs/RELEASING.md)

Sideline follows semantic versioning. Chrome Web Store installs update automatically after a new version is published and reviewed. Unpacked installs do not update themselves — pull the latest repository and click **Reload** on `chrome://extensions`. There is no background update service.

Settings includes a GitHub version check. It reads `manifest.json` from the public `main` branch, compares it with the installed version, and links to the repository when a newer build exists. It only reports the result; it cannot download or install an update. The check runs when Settings opens and can be repeated with **Check for updates**.

Release tags use `vX.Y.Z` and must match `manifest.json`. The Settings header shows the installed version. The only background code is the API proxy; closing the side panel stops all score, game and odds refreshes.

## Build from source

The source lives in `recovered-src/src`. The root-level `*.bundle.js` and `*.bundle.css` files are the build output loaded by the extension.

```bash
npm install
npm test
npm run build
```

Then reload the unpacked extension from `chrome://extensions`.

`npm test` runs the logic suite — alerts, polling, odds, lineups, scoring runs, momentum, box sorting. `npm run typecheck` runs `tsc --noEmit` with React types, and `npm run check` does tests, types and build together. The build is esbuild-only.

## How it works

- **No backend.** `api-proxy.js` is the only service-worker code: it proxies ESPN, sportsbook and market requests using the extension's host permissions and opens the side panel from the toolbar button. There are no background game pollers.
- **One fetch layer.** `client.ts` defines endpoints, TTLs and a small JSON cache; components share the same scoreboard and summary requests.
- **Normalized data.** ESPN payloads are turned into small typed models in `normalize.ts`, `analysis.ts` and `factors.ts` before they reach the UI.
- **Light polling.** Live games refresh every 15 seconds, as do scoreboards close to tip-off; idle scoreboards slow to every 5 minutes. Followed games are checked on every screen so alerts keep working. Polling skips while the page is hidden, and live auto-refresh can be switched off in Settings. Odds have their own slower cadence, and season and roster data cache for much longer.
- **Render only what is open.** The game deck mounts just the selected tab, which keeps the DOM and scroll length down.
- **Preferences are local.** Favorite teams, panel defaults, alert switches and hidden blocks live in `chrome.storage.local` and sync live between the panel and Settings.

## Repository layout

```text
manifest.json                 Extension manifest (MV3)
sidepanel.html                Side panel shell
options.html                  Settings shell
*.bundle.js / *.bundle.css    Built extension code and styles
sideline-*.png                Extension icons
build.mjs                     esbuild build script
CHANGELOG.md                  Release history
.github/workflows/release.yml Tagged release build
docs/RELEASING.md             Release checklist
recovered-src/src/
  espn/                       Dashboard, game deck, shot chart, factors, alerts
  pages/Background/           Service worker API proxy
  pages/Options/              Settings page
  pages/SidePanel/            Side panel entry
docs/screenshots/             README feature images
```

## Data and limitations

- Data comes from ESPN's public endpoints and the linked sportsbook/market APIs. Those endpoints can change, rate-limit or go down without notice. FanDuel's NBA page is undocumented and answers as a multi-megabyte document, so it is cached for ten minutes and simply goes missing if it changes; DraftKings blocks some networks outright, which leaves its row empty rather than broken.
- ESPN's advanced season feed sometimes returns a 404 for a team. Sideline falls back to the basic team feed, and the card labels which source it used.
- Alerts are generated only while the side panel is open and polling. They are not background push notifications.
- The version check reads `raw.githubusercontent.com` when Settings opens. It is informational; Chrome Web Store installs still update through the store.
- Pregame games do not show the five-tab deck; the game view unlocks at tip-off.
- The box score and odds tables scroll horizontally on very narrow panels; this is intentional so the stat columns stay readable.
- Team and player data are property of ESPN and their respective owners.

## Disclaimer

ESPN Sideline is an unofficial, independent project. It is not affiliated with, endorsed by or sponsored by ESPN. ESPN and team marks are the property of their owners. No license file is currently included in this repository.
