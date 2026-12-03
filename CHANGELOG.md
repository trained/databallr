# Changelog

All notable changes to ESPN Sideline are documented here. Releases follow
[Semantic Versioning](https://semver.org/).

## [2.29.3] - 2026-12-03

### Fixed

- The shot chart was one tab stop per attempt — 100 of them on a normal game. It is now a single stop with arrow keys (Shift for ten at a time, Home/End for the ends), and each step still opens the attempt's scouting card.
- Box-score rows opened the player card on click only. They are now focusable buttons that answer Enter and Space.
- The player card took `aria-modal` without honouring it: focus now moves into the card, Tab stays inside, and closing returns focus to the row that opened it.
- A Kalshi market with no posted bid or ask no longer borrows an old last trade as a live price.
- The cached request map evicted the first URL ever fetched instead of the least recently used one.
- Table headers carried a sticky rule that could never take effect inside the horizontal scroll wrapper.

### Changed

- A player's panel preferences are covered by the test suite, since the two lineup selects are validated there.

## [2.29.2] - 2026-12-03

### Fixed

- A renamed or missing ESPN shooting key no longer prints a five-figure offensive rating: the six-factor card stays empty when the box score cannot be parsed.
- A scoring run that included an offensive rebound read one trip too long and low on points per possession.
- The GamePulse run list could show the live run twice and hid the third run on games with only one spare; runs are deduped by identity and the list shows every run left over.
- Standings retries reload the panel; they now retry the request.
- The shot-chart PNG export leaked its blob URL when a logo failed to load, and the settings update check could hang on a stalled connection.

### Changed

- One stint walk per payload, shared by the lineup tables, the run attribution and the game view.
- The service worker only proxies the hosts it declares, and only for the extension's own pages.
- The win-probability chart builds its paths and peak scan once per payload instead of on every pointer move; the DraftKings feed buckets selections by market instead of scanning the board per market; the consensus label counts books that priced anything.
- `npm run check` now typechecks as well as testing and building, the release workflow fails when the committed bundles are stale, and the manifest declares `minimum_chrome_version` with a store-length description.
- README screenshots re-shot against the current panel.

## [2.29.1] - 2026-12-03

### Fixed

- A run that included an offensive rebound counted the putback as a second trip, which inflated its trips and made its points per possession read low. Own rebounds now un-end the trip they belong to, the same rule the lineup ratings use.
- The live run could appear twice in the GamePulse list, and its five was labelled as if one group played a run that crossed a substitution; runs are now collected by identity and a split run reads "most with".
- The momentum readout no longer indexes past the win-probability series if a poll returns a shorter one.

### Changed

- One stint walk per payload, shared by the lineup tables, the run attribution and the game view, instead of walking the same log up to six times per render.

## [2.29.0] - 2026-12-03

### Added

- GamePulse explains a run instead of only sizing it: how long it took, the trips it used, points per possession, the opponent trips it stopped, and the five that were on the floor while it happened. The attribution runs off the same stint walk as the lineups tab, so a run and a lineup can never disagree.

### Changed

- The momentum readout moved into the flow under the chart, so it no longer covers biggest lead, lead changes and time ahead. With nothing hovered it reads out the biggest swing of the night instead of leaving dead space, and hovering never shifts the card.

### Fixed

- A finished game's GamePulse stops rendering an empty latest-run column beside the biggest run; the biggest run takes the full width.

## [2.28.0] - 2026-12-03

### Added

- Lineups can be read at 2, 3, 4 or 5 men. Every substitution creates a stint, a stint's five never changes, so each combination of that five inherits the stint's seconds and trips exactly. Groups made only of players who stayed on through a sub merge into one row, which is what makes the small sizes worth reading.
- Tap MIN, OFF, DEF or NET to sort the lineup table: high to low, then low to high, then back to minutes.
- Two lineup settings on the options page: padding (raw, 4, 8 or 16 possessions) and a minimum-minutes floor (off, 1, 2 or 5 minutes). Padding off shows the unadjusted per-100 numbers; the floor hides groups that barely played.
- The momentum chart answers a hover. Moving across the win-probability line drops a guide on the nearest play and reads it out: quarter and clock, the score at that moment, both teams' probability, the swing from the play before, and the play itself. Arrow keys walk the same line and Escape dismisses it, and the readout sits below the chart so the curve stays visible.

## [2.27.0] - 2026-12-03

### Added

- A LINEUPS tab on the game view, built from what ESPN already sends: the starters on the box score and every substitution in the play-by-play. It lists each five that shared the floor with its minutes and its OFF, DEF and NET ratings per 100 possessions, estimated from every shot, turnover, free throw and player offensive rebound in the log so a fast stretch stops flattering a lineup. Tap a player to keep only the fives that include him — pick two and you see what they do together, with combined minutes and ratings above the list. A substitution that names someone already on the floor (or takes off someone who is not out there) is ignored rather than inventing a four-man lineup, and a lineup that re-forms in the second half is one row because the unordered five is the key.
- A LINEUPS window — ALL, Q1–Q4 and OT — so a quarter can be read on its own. Stints are clipped to the period's edges and plays are matched by their own period, so a buzzer bucket at 0:00 belongs to the quarter it ended.

### Fixed

- Lineup possessions ran 10–18% hot against ESPN's own box score because a putback counted as two trips. Player offensive rebounds are now subtracted (team rebounds are not, since they create no shot), which puts the estimate within one possession of the box on every game checked.

## [2.26.0] - 2026-12-03

### Added

- The SHOT CHART can be filtered by quarter, the way the play log is, so a game reads one period at a time. The chart head counts the shots in the selected quarter, and ALL still means the whole game.
- The box score carries personal fouls. ESPN sends PF for every player and the column allowlist dropped it, so a player on five fouls looked exactly like one on none.

## [2.25.0] - 2026-12-03

### Added

- A finished game's play-by-play can be filtered by period. ESPN ships the whole log — a four-quarter game runs to roughly 530 plays — and the panel was cutting it to the last 18; a previous game now keeps all of it, with an ALL / Q1–Q4 / OT row above the feed to jump to a quarter. The section reads "530 PLAYS" instead of "LATEST" once the game is over. The feed opens on the final period: the whole log at once was a quarter-second paint and an eight-thousand-node scroll, with ALL one tap away.

### Fixed

- Overtime was invisible: every result was flattened to FINAL. The scores cards, HOME's results and spotlight rows, the game hero and the player card now read FINAL/OT (and FINAL/2OT) from ESPN's own final detail.
- The SHOTS tab wore a LIVE chip on a finished game with no shot locations, and its empty copy promised shots "once the first shot goes up" on a game that ended hours ago.
- A finished game with no tracking data still said "Tip-off. Win probability, shot locations and plays appear as the game moves."
- Confetti and the winner's glow replayed every time an old game was opened, so a celebration became a loop. They now fire once, for a result that landed in the last half hour, and never again for that game in the session.
- A past date in the tab bar kept counting seconds since the last fetch, as if the night could still change. It now names the selected night instead.

## [2.24.3] - 2026-12-03

### Fixed

- The colour the shot chart lifts now reaches the rest of the panel: the live card gradients on SCORES and HOME, the game, team and player-card heroes, the six-factor labels and split bar, game-pulse run labels and dots, the win-probability areas, play-tile edges, stat-comparison bars, the box-score confetti and the player card's left rule. Brooklyn and San Antonio no longer draw black on black anywhere, and the Clippers' navy reads as an indigo on every card instead of a void.
- Alert toasts take a pale-surface ink instead of the dark-surface lift: a dark kit stays dark, because it already reads against the light card, and a bright kit is deepened enough to hold its border.

## [2.24.2] - 2026-12-03

### Fixed

- Shot charts for dark-kitted teams were drawn in the team's raw colour, and ESPN hands out near-black: Brooklyn and San Antonio are literally `000000`, Denver `0e2240`, the Clippers `12173f`. Made shots, the rim ring, the paint tint and the hover card were a black mark on a black court. Marks now take the team's hue lifted to a lightness the floor can carry — Clippers navy reads as indigo — while vivid kits keep their exact colour and a colour with no hue at all becomes a light slate. The court wash and the team chip in the shot-chart toggle follow the same colour, so both teams stay identifiable.

## [2.24.1] - 2026-12-03

### Fixed

- TOP SCORERS only ever listed the home team. ESPN sends each side's leaders as its own group and the panel cut the combined list at four rows, so whichever team came first filled it: Luka Doncic's 45 in LAL's win, Jamal Murray's 39 and Michael Porter Jr.'s 35 were all missing while 24-point nights made the list. Both teams now keep their points, rebounds and assists, and ESPN's composite rating group is dropped as a duplicate of the scoring line.
- The leader strip on a scores card showed two stat lines for the same team and none for the other; it now shows one scorer per side.

## [2.24.0] - 2026-12-03

### Fixed

- A live game could land in the SPOTLIGHT card wearing a FINAL badge over its tip-off line. That card now only ever holds a game that has not started, and hides when the night has none, so every game in play sits under LIVE NOW.
- A game that tips late and runs past midnight disappeared from the panel at 12:00, because the night's board had rolled over. The previous night's board is now checked for anything still in play.
- Live rows on HOME carried the pregame total (`O/U 219.5`) on a game already in the second quarter. Totals and spreads only show before tip-off.
- The hero venue clipped mid-word (`MORTGAGE MATCHUP CENTE`); it ellipsises.
- The freshness stamp counted in hundredths of a second (`Updated 129.23s ago`) and clipped to `Up…` in the tab bar. It now reads `now`, `42s`, `3m`, and turns amber once data is over a minute old.

### Changed

- Live status reads the way the game does: `Q3 · 5:08` while the clock runs, `HALF` at the end of the second, `END Q1` / `END OT` when a period expires, instead of `Q2 · 0.0`.
- The quarter being played is lit in the linescore, so the last column reads as the total and the live column as the part still being written.
- The tab bar no longer re-renders a hundred times a second to keep that stamp current.

## [2.23.2] - 2026-12-03

### Changed

- Alert toasts are pale cards with dark ink instead of dark cards on a dark panel, framed in the team's colour with a heavier border, a larger headline and a three-pixel countdown bar. The old card sat within a shade of the panel background, so an alert was easy to miss.
- Kind colouring is picked for the light card: green for runs, blue for lead changes and slate for tip-offs.

## [2.23.0] - 2026-12-03

### Added

- The shot chart is tinted and marked by the selected team: floor wash, paint, rim ring, made dots and the made-shot legend all take the team's colour, and the team's logo lies translucent on the floor, swapping the moment you flip between the two sides.
- The scores tab's day picker is a scrollable date strip: today sits in the middle, the next two weeks run off to the right, the night you pick scrolls itself into view, and slim arrows still step one night at a time.
- Shot chart polish: a floor and wash gradient with a soft bloom, a rim ring, banded zone heat with percentages and makes-attempts inside each zone, heat ink and bars through the zone table, a cold-to-hot legend ramp, a shooting line above the chart and the court's logo hinting at the team you are looking at.

### Changed

- Zone heat stays readable on a team-coloured floor: the ZONES view steps the team wash back before painting the five bands.
- Shots are smaller so a full 80-attempt chart stays legible at panel width.

### Fixed

- Team colours arrive from ESPN as bare hex (`007a33`), which the shot chart rejected as invalid CSS, so the whole court fell back to the app's gold accent no matter which team was on screen.

## [2.22.0] - 2026-12-03

### Added

- Sound for alerts: each kind gets its own short Web Audio cue (rising pair for tip-off, arpeggio for a lead change, double chirp for clutch, triple for a run, falling trio for the final). No audio files, no new permissions, and a Sound switch in Settings that previews as you flip it. Chrome unlocks audio on your first click in the panel, as usual.
- Settings test buttons now play the cue for the kind they are testing.

### Changed

- Alert toasts are louder: a team-coloured border, glow and arrival flash, a kind icon, 12.5 px headlines, a nine-second countdown bar, and a lifted label colour so dark team palettes stay readable.

### Fixed

- Settings alert previews passed a colour without `#`, so their stripe, border and glow rendered as nothing.

## [2.21.0] - 2026-12-03

### Added

- Games involving a favorite team float to the top of their section on the SCORES tab, wearing a small gold star. The pin respects the existing grouping, so LIVE NOW still comes before UPCOMING and FINAL, and everything else keeps the order the board arrived in.

### Tests

- Scores: favorite teams float to the top, ties keep their board order, and no favorites leaves the list untouched.

## [2.20.0] - 2026-12-03

### Added

- FanDuel is a second live book. Their public NBA page carries each game's moneyline, spread with its price, and total with over/under prices, all matched to the ESPN game by team name and cached for ten minutes. The host permission is the only addition to the manifest.
- The injury report is grouped by team and shows each player's position, the way a pre-game sheet reads: team and count, then position, name and status.

### Changed

- The book table runs in the order a bettor reads it: book, spread, away moneyline, home moneyline, over/under — with the over and under prices stacked under the line.
- A consensus moneyline is rounded, since the median of two books lands on prices nobody posts (+472.5).

### Tests

- FanDuel: a game on their page becomes one quote (spread, total, both moneylines, over/under prices, and the decoy summer-league event ignored).
- FanDuel: a game that is not on the page has no quote.

## [2.19.0] - 2026-12-03

### Added

- The box score sorts: tap any column header (PTS, REB, AST, MIN, FG, +/−) for high-to-low, tap it again for low-to-high, and once more to go back to the lineup order. The active column wears a caret, headers work from the keyboard, and players who did not play stay at the bottom whichever way the column runs.

### Tests

- Box sort: a cell reads minutes as a clock, shooting as made-attempted and everything else as a plain number.
- Box sort: descending, ascending and unsorted orders with the bench last.
- Box sort: a column the table does not show leaves the order alone.

## [2.18.0] - 2026-12-03

### Added

- Signed numbers read as direction across the whole panel: a plus is blue, a minus is red, wherever a number carries one — the consensus spread and moneyline, every price and line in the book table, the pregame spread on scores and home, NET RTG, and the +/- column in the box score.

### Changed

- Line movement deltas are neutral now. A spread that moved is news, not good or bad, so the +/− on LINE MOVEMENT no longer takes a colour.

### Tests

- Core odds: the away open spread mirrors into the home line.
- Core odds: a book with no open block leaves every open value empty.
- Core odds: an empty payload stays quiet instead of throwing.

## [2.17.0] - 2026-12-03

### Added

- The LINE tab now reads ESPN's core odds feed as well as the summary, which brings the open line next to the current one: a LINE MOVEMENT block shows where the spread, total and moneyline opened against where they sit now, with the move called out.
- The injury report sits under the line, per team, code and return detail included, so a line can be read against who is actually available.

### Changed

- The book table fits the panel without sideways scrolling: the hold moved under the book name and the over/under prices stack, so every column is visible at 320 px.

## [2.16.0] - 2026-12-03

### Changed

- The player card's portrait is a cut-out head standing free on a soft glow, not a headshot sitting in a rounded box, so the face carries the hero instead of a tile. It is cropped to the head and faded out at the chest, and it is larger at panel width.
- The README's player card screenshot was re-shot on the current build.

## [2.15.0] - 2026-12-03

### Changed

- Play-by-play tiles wear the panel's kit: each play runs its team's colour across the tile, deeper when the play scored, with that team's logo tilted faintly behind it. The hover line with the player's night is unchanged.
- The README's play-by-play screenshot was re-shot on the current build.

## [2.14.0] - 2026-12-03

### Changed

- The home tab wears the same kit as the game header: live games in LIVE NOW take both teams' colours and their tilted logos behind the row, and the spotlight card is lit from both corners the same way.
- The game view hero carries its two team logos tilted behind the scoreline, so the top of a live game matches the rows you opened it from.
- The README's home dashboard and game deck screenshots were re-shot on the current build, against a full slate of live games.

## [2.13.1] - 2026-12-03

### Changed

- Live score rows give each team its own watermark again — one tilted mark per side, no doubled copies — with the team-colour gradient left exactly as it was.
- The README opens with the live slate beside a broadcast, above the shot-chart hero.

## [2.13.0] - 2026-12-03

### Changed

- Live score rows carry a single team logo behind the card instead of the doubled pair: one faint mark, tilted, centred so the gradient and the score stay the thing you read first.

## [2.12.0] - 2026-12-03

### Changed

- Live games on the Scores tab now read like the game header: both logos, the score between them, a gradient drawn from each team's colour and a large, doubled team logo sitting faintly behind the card.

## [2.11.0] - 2026-12-03

### Changed

- Play-by-play is now a stack of team-tinted play tiles: clock, team, points and score along the top and the play underneath, with away plays on the left and home plays on the right. Tiles slide in as plays arrive.
- Hovering or focusing a tile opens the player's headshot, his line for the game so far, the points on the play and the run it belongs to.
- The feed keeps 18 plays instead of 12, so recent scoring stays in view through a run of dead balls.
- README screenshots were regenerated at panel width from the real UI, and the old composite hero was replaced with a two-panel shot.

## [2.10.0] - 2026-12-03

### Changed

- The player card now leads with tonight's line: points, rebounds and assists as the headline numbers with the rest of the box line beneath, under its own TONIGHT heading. The season averages sit in a separate, labelled block, so an average can no longer be mistaken for tonight's number.
- A player in a live game is flagged before you read anything else — a LIVE badge with the quarter, clock and opponent under their name, the same clock beside the TONIGHT heading, and a red top edge on the card while the game runs.

## [2.9.0] - 2026-12-03

### Changed

- The panel no longer has a top banner: the ESPN mark, the wordmark and the live pill are gone, so the tabs and the dashboard sit at the very top. Refresh, auto-refresh and Settings now live behind one menu button beside the tabs, and the Settings page header is plain text.
- Every shooter on the SHOTS tab is reachable: the chip row wraps onto extra lines instead of hiding players past the right edge.

### Added

- A score that moves while a game is live now flashes the team's score and floats the points (`+2`, `+3`) above it, and the hero catches a slow sheen while the game runs.

## [2.8.0] - 2026-12-03

### Added

- The SHOTS tab now works like a shot lab: shooter chips filter the chart, SHOTS and ZONES views swap the dots for a shaded zone map, and highlight filters dim everything but assisted or blocked attempts.
- A zone table splits the night into Rim, Paint, Mid, Corner 3 and Above-break 3, with makes, attempts, FG% and shot share for each.
- A per-team shooting line above the chart (FG, points off field goals and eFG%), plus PNG download and copy-to-clipboard export of the chart.

### Fixed

- The half court is drawn to scale in a frame cropped just above the arc, so the three-point line, restricted area, backboard and free-throw circle sit where they do on a real floor.
- Exchange labels (Kalshi, Polymarket) no longer credit a price to the wrong team: matching is whole-word, so "Memphis" cannot match Philadelphia and "Golden State" cannot match Denver, and the Clippers match Kalshi's "Los Angeles C".

### Changed

- Shot dots, the player sheet's zone split and the tab-bar Updated label were tidied to match.

## [2.7.3] - 2026-12-02

### Changed

- The Updated indicator now counts elapsed hundredths of a second since the last fetch and resets on each update.

## [2.7.2] - 2026-12-02

### Changed

- The Updated indicator now shows the panel's exact local fetch time, including milliseconds, instead of a rounded relative label.

## [2.7.1] - 2026-12-02

### Fixed

- Alerts keep arriving while a game, team, standings or another date is open.
- Odds stop treating a game as live after it ends.
- Opening an alert for another game no longer carries over the previous game's data.
- Stalled requests now time out, and a non-JSON response is reported as an error.

### Changed

- Idle scoreboards refresh less often, and navigation reuses fresh cached data.
- Removed unused code, styles, dependencies and the `cdn.nba.com` host permission.
- Added logic tests (`npm test`).

## [2.7.0] - 2026-12-02

Initial release of ESPN Sideline.

### Added

- A Chrome/Edge side-panel NBA dashboard with live, upcoming and final games.
- A five-tab game deck: GAME, SHOTS, STATS, PLAYS and LINE.
- Game pulse, win-probability momentum, biggest lead, lead changes and time ahead.
- Interactive shot charts with player scouting cards, zones, distance and game totals.
- Six-factor team rates and season profiles with league ranks.
- Box scores, team comparisons, play-by-play and closing market lines.
- Local alerts for tip-off, lead changes, clutch games, scoring runs and finals.
- Favorite teams, including the next opponent, tip-off, home/away and live score.
- Panel defaults for the start screen, first game tab and live auto-refresh.
- A dark team picker and settings for alerts, dashboard blocks and panel behavior.
- A GitHub version check in Settings that reports whether a newer public build exists.

### Notes

- Data comes from ESPN's public endpoints. No account, API key or backend is required.
- Preferences are stored locally in `chrome.storage.local`.
- Only the API proxy runs in the service worker; there is no background game polling.
- The packaged extension contains only the side panel, Settings and service-worker proxy. The inherited content script, devtools panel and their generated bundles were removed.
- Packaged releases are built from source with `npm run build`.
