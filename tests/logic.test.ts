import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AlertSnapshot, computeAlerts } from '../recovered-src/src/espn/alertRules';
import { IDLE_INTERVAL, LIVE_INTERVAL, isDue, pollDelay } from '../recovered-src/src/espn/polling';
import {
  OddsQuote,
  buildConsensus,
  coverFlags,
  formatML,
  formatSpread,
  matchTeam,
  normalizeCoreOdds,
  normalizeFanDuel,
} from '../recovered-src/src/espn/odds';
import { GameCard, PlayerLine } from '../recovered-src/src/espn/types';
import { elapsedUpdated, finalStatus, liveStatus } from '../recovered-src/src/espn/client';
import {
  normalizePlays,
  normalizeWinProb,
  playPeriods,
  playsInPeriod,
  topScorers,
} from '../recovered-src/src/espn/analysis';
import { normalizeRuns } from '../recovered-src/src/espn/factors';
import { sanitize } from '../recovered-src/src/espn/panelPrefs';
import { boxColumns, normalizeScoreboard } from '../recovered-src/src/espn/normalize';
import {
  buildLineups,
  buildStints,
  gameSecond,
  lineupRatings,
  periodBounds,
  sortLineups,
} from '../recovered-src/src/espn/lineupModel';
import { sortPlayers, statValue } from '../recovered-src/src/espn/boxSort';
import { pinFavoriteGames } from '../recovered-src/src/espn/favorites';
import { readableTeamColor, solid, teamInkOnLight } from '../recovered-src/src/espn/shotColor';

const game = (over: Partial<GameCard>, away = '0', home = '0'): GameCard =>
  ({
    id: '1',
    date: '2026-12-02T00:00:00Z',
    state: 'in',
    period: 1,
    clock: '10:00',
    away: { abbr: 'AAA', score: away, color: '000000', winner: false },
    home: { abbr: 'HHH', score: home, color: 'ffffff', winner: false },
    ...over,
  }) as GameCard;

function replay(boards: GameCard[], follows = new Set(['1'])) {
  let previous = new Map<string, AlertSnapshot>();
  const fired = new Set<string>();
  return boards.map((board) => {
    const result = computeAlerts(previous, [board], follows, fired);
    previous = result.next;
    return result.fresh.map((item) => item.kind);
  });
}

test('alerts: tip-off, lead change, clutch and final', () => {
  const kinds = replay([
    game({ state: 'pre' }),
    game({}, '0', '0'),
    game({}, '2', '0'),
    game({ clock: '9:00' }, '2', '3'),
    game({ period: 4, clock: '4:00' }, '90', '91'),
    game({ state: 'post', period: 4, clock: '0.0' }, '90', '95'),
  ]);
  assert.deepEqual(kinds[0], []);
  assert.ok(kinds[1].includes('tip'));
  assert.ok(kinds[3].includes('lead'));
  assert.ok(kinds[4].includes('clutch'));
  assert.ok(kinds[5].includes('final'));
});

test('alerts: unfollowed games stay silent', () => {
  assert.deepEqual(replay([game({ state: 'pre' }), game({})], new Set()), [[], []]);
});

test('polling follows the state of the slate', () => {
  const now = Date.parse('2026-12-02T00:00:00Z');
  const at = (minutes: number) => new Date(now + minutes * 60_000).toISOString();
  assert.equal(pollDelay([], now), IDLE_INTERVAL);
  assert.equal(pollDelay([game({ state: 'post' })], now), IDLE_INTERVAL);
  assert.equal(pollDelay([game({ state: 'in' })], now), LIVE_INTERVAL);
  assert.equal(pollDelay([game({ state: 'pre', date: at(5) })], now), LIVE_INTERVAL);
  assert.equal(pollDelay([game({ state: 'pre', date: at(-20) })], now), LIVE_INTERVAL);
  assert.equal(pollDelay([game({ state: 'pre', date: at(12) })], now), 2 * 60_000);
  assert.equal(pollDelay([game({ state: 'pre', date: at(180) })], now), IDLE_INTERVAL);
  assert.equal(isDue(now - LIVE_INTERVAL + 500, LIVE_INTERVAL, now), true);
  assert.equal(isDue(now - 5_000, LIVE_INTERVAL, now), false);
});

test('odds: consensus is the median and cover flags use it', () => {
  const quote = (spread: number, total: number) =>
    ({ spread, total, homeML: -150, awayML: 130, impliedHomePct: 58, impliedAwayPct: 42 }) as OddsQuote;
  const consensus = buildConsensus([quote(-3, 220), quote(-4, 222), quote(-5, 224)]);
  assert.equal(consensus?.spread, -4);
  assert.equal(consensus?.total, 222);
  const cover = coverFlags(game({ state: 'post' }, '100', '110'), consensus);
  assert.equal(cover?.spreadResult, 'covered');
  assert.equal(cover?.totalResult, 'under');
  assert.equal(formatML(130), '+130');
  assert.ok(formatSpread(-4).endsWith('4'));
});

test('odds: a book label names exactly one team', () => {
  const cardFor = (away: [string, string, string], home: [string, string, string]) =>
    game({
      away: { abbr: away[0], name: away[1], location: away[2] },
      home: { abbr: home[0], name: home[1], location: home[2] },
    }) as GameCard;

  const lac = cardFor(['LAC', 'Clippers', 'LA'], ['LAL', 'Lakers', 'Los Angeles']);
  assert.equal(matchTeam('Los Angeles C', lac), 'away');
  assert.equal(matchTeam('Los Angeles L', lac), 'home');

  // "DEN" used to match inside "GolDEN State" and steal the Warriors price.
  const gsw = cardFor(['DEN', 'Nuggets', 'Denver'], ['GS', 'Warriors', 'Golden State']);
  assert.equal(matchTeam('Golden State', gsw), 'home');
  assert.equal(matchTeam('Denver', gsw), 'away');

  const nop = cardFor(['ORL', 'Magic', 'Orlando'], ['NOP', 'Pelicans', 'New Orleans']);
  assert.equal(matchTeam('New Orleans', nop), 'home');
  assert.equal(matchTeam('Orlando', nop), 'away');

  const mem = cardFor(['MEM', 'Grizzlies', 'Memphis'], ['PHI', '76ers', 'Philadelphia']);
  assert.equal(matchTeam('Memphis', mem), 'away');
  assert.equal(matchTeam('76ers', mem), 'home');
  assert.equal(matchTeam('', mem), null);
});

test('a shot chart lifts a team colour the floor can carry', () => {
  assert.equal(solid('007a33'), '#007a33');
  assert.equal(solid('123'), '#112233');
  assert.equal(solid('not a colour'), '#f0b429');
  // A bright kit keeps the colour it arrived with.
  assert.equal(readableTeamColor('d91244'), '#d91244');
  // Brooklyn and San Antonio are literally black; Clippers navy is a shadow.
  assert.equal(readableTeamColor('000000'), '#a9b8cd');
  const lifted = readableTeamColor('12173f');
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(lifted.slice(i, i + 2), 16));
  assert.ok(
    (Math.max(r, g, b) + Math.min(r, g, b)) / 2 / 255 >= 0.41,
    `expected a lighter navy, got ${lifted}`,
  );
  assert.ok(b > r && b > g, `expected the navy hue to survive, got ${lifted}`);
});

test('a pale card keeps a dark kit and deepens a bright one', () => {
  // A black or navy kit already reads on the pale alert card.
  assert.equal(teamInkOnLight('000000'), '#000000');
  assert.equal(teamInkOnLight('12173f'), '#12173f');
  // Warriors gold would wash out on white, so it is deepened but stays gold.
  const gold = teamInkOnLight('ffc72c');
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(gold.slice(i, i + 2), 16));
  assert.ok((Math.max(r, g, b) + Math.min(r, g, b)) / 2 / 255 <= 0.53, `expected a deeper gold, got ${gold}`);
  assert.ok(r > b, `expected the gold hue, got ${gold}`);
});

test('leaders keep both teams, so the away scorer reaches TOP SCORERS', () => {
  const group = (name: string, label: string, value: string) => ({
    displayName: label,
    leaders: [{ athlete: { shortName: name }, displayValue: value }],
  });
  const side = (abbr: string, score: string, homeAway: string, groups: any[]) => ({
    homeAway,
    team: { id: abbr, abbreviation: abbr, displayName: abbr, shortDisplayName: abbr, name: abbr },
    score,
    leaders: groups,
  });
  const payload = {
    events: [
      {
        id: '401',
        date: '2026-12-02T00:00:00Z',
        competitions: [
          {
            status: { period: 4, displayClock: '0.0', type: { state: 'post', shortDetail: 'Final', detail: 'Final' } },
            competitors: [
              // ESPN lists the home side first here, which used to fill the list on its own.
              side('NO', '123', 'home', [
                group('B. McGowens', 'Points', '22'),
                group('D. Queen', 'Rebounds', '10'),
                group('J. Fears', 'Assists', '10'),
                group('J. Fears', 'Rating', '20 PTS, 7 REB, 10 AST'),
              ]),
              side('LAL', '129', 'away', [
                group('L. Doncic', 'Points', '45'),
                group('L. Doncic', 'Rebounds', '12'),
                group('L. Doncic', 'Assists', '11'),
                group('L. Doncic', 'Rating', '45 PTS, 12 REB, 11 AST'),
              ]),
            ],
          },
        ],
      },
    ],
  };
  const [card] = normalizeScoreboard(payload);
  assert.deepEqual(
    card.leaders.map((leader) => `${leader.teamAbbr} ${leader.name} ${leader.label}`),
    ['NO B. McGowens Points', 'NO D. Queen Rebounds', 'NO J. Fears Assists', 'LAL L. Doncic Points', 'LAL L. Doncic Rebounds', 'LAL L. Doncic Assists'],
  );
  const [best] = topScorers([card], 5);
  assert.equal(best.name, 'L. Doncic');
  assert.equal(best.points, '45');
});

test('updated label reads as time, not decimals', () => {
  const at = 1_000;
  assert.equal(elapsedUpdated(at, at + 400), 'just now');
  assert.equal(elapsedUpdated(at, at + 4_900), 'just now');
  assert.equal(elapsedUpdated(at, at + 15_000), '15s ago');
  assert.equal(elapsedUpdated(at, at + 90_000), '2m ago');
  assert.equal(elapsedUpdated(at, at + 3_600_000), '1h ago');
});

test('live chip shows the clock, and the break when the clock is dead', () => {
  assert.equal(liveStatus(3, '5:42'), 'Q3 · 5:42');
  assert.equal(liveStatus(6, '1:20'), 'OT2 · 1:20');
  assert.equal(liveStatus(2, '0.0'), 'HALF');
  assert.equal(liveStatus(1, '0.0'), 'END Q1');
  assert.equal(liveStatus(4, '0:00'), 'END Q4');
  assert.equal(liveStatus(5, '0.0'), 'END OT');
  assert.equal(liveStatus(0, ''), 'LIVE');
});

test('plays: points come from ESPN scoreValue and runs belong to the scoring play', () => {
  const payload = {
    plays: [
      { id: '1', text: 'A makes layup', scoringPlay: true, scoreValue: 2, awayScore: 2, homeScore: 0, team: { id: '29' }, period: { number: 1 }, clock: { displayValue: '11:40' } },
      { id: '2', text: 'A misses jumper', scoringPlay: false, awayScore: 2, homeScore: 0, team: { id: '29' }, period: { number: 1 }, clock: { displayValue: '11:10' } },
      { id: '3', text: 'A makes three', scoringPlay: true, scoreValue: 3, awayScore: 5, homeScore: 0, team: { id: '29' }, period: { number: 1 }, clock: { displayValue: '10:40' }, participants: [{ athlete: { id: '4594326' } }] },
      { id: '4', text: 'H makes free throw', scoringPlay: true, scoreValue: 1, awayScore: 5, homeScore: 1, team: { id: '8' }, period: { number: 1 }, clock: { displayValue: '10:10' } },
    ],
  };
  const rows = normalizePlays(payload, 10);
  assert.deepEqual(
    rows.map((row) => [row.id, row.points, row.runPoints, row.runCount]),
    [
      ['4', 1, 0, 0],
      ['3', 3, 5, 2],
      ['2', 0, 0, 0],
      ['1', 2, 0, 0],
    ],
  );
  assert.equal(rows[1].playerId, '4594326');
});

test('core odds: the away open spread mirrors into the home line', () => {
  // ESPN publishes the open on the away side: +7.5 away is -7.5 at home.
  const payload = [
    {
      provider: { id: '100', name: 'DraftKings' },
      spread: -3.5,
      overUnder: 215.5,
      overOdds: -108,
      underOdds: -112,
      awayTeamOdds: {
        moneyLine: 145,
        spreadOdds: -110,
        open: { pointSpread: { alternateDisplayValue: '+7.5' }, moneyLine: { american: '+180' } },
      },
      homeTeamOdds: { moneyLine: -170, spreadOdds: -110 },
      open: { total: { alternateDisplayValue: '218.5' } },
    },
  ];

  const { quotes, moves } = normalizeCoreOdds(payload, 1700000000000);

  assert.equal(quotes.length, 1);
  assert.equal(quotes[0].spread, -3.5);
  assert.equal(quotes[0].total, 215.5);
  assert.equal(quotes[0].updatedAt, 1700000000000);

  assert.equal(moves.length, 1);
  assert.equal(moves[0].bookName, 'DraftKings');
  assert.equal(moves[0].openSpread, -7.5);
  assert.equal(moves[0].spread, -3.5);
  assert.equal(moves[0].openTotal, 218.5);
  assert.equal(moves[0].total, 215.5);
  assert.equal(moves[0].openAwayML, 180);
  assert.equal(moves[0].openHomeML, null);
});

test('core odds: a book with no open block leaves every open value empty', () => {
  const payload = [
    {
      provider: { id: '58', name: 'ESPN BET' },
      spread: 2.5,
      overUnder: 221.5,
      awayTeamOdds: { moneyLine: 110 },
      homeTeamOdds: { moneyLine: -130 },
    },
  ];

  const { moves } = normalizeCoreOdds(payload, 1700000000000);

  assert.equal(moves.length, 1);
  assert.deepEqual(
    [moves[0].openSpread, moves[0].openTotal, moves[0].openAwayML, moves[0].openHomeML],
    [null, null, null, null],
  );
  assert.equal(moves[0].spread, 2.5);
  assert.equal(moves[0].homeML, -130);
});

test('core odds: an empty payload is quiet, not a crash', () => {
  const { quotes, moves } = normalizeCoreOdds(undefined, 1700000000000);
  assert.deepEqual([quotes.length, moves.length], [0, 0]);
});

test('box sort: a column reads minutes, shooting and plain numbers', () => {
  assert.equal(statValue('29:20'), 29 + 20 / 60);
  assert.equal(statValue('4-10'), 4);
  assert.equal(statValue('+12'), 12);
  assert.equal(statValue('−9'), -9);
  assert.equal(statValue('12'), 12);
  assert.equal(statValue(''), null);
  assert.equal(statValue('–'), null);
});

test('box sort: high to low, then low to high, with the bench last', () => {
  const labels = ['PLAYER', 'MIN', 'PTS'];
  const player = (name: string, pts: string, played = true): PlayerLine => ({
    id: name,
    name,
    shortName: name,
    headshot: '',
    jersey: '',
    position: 'G',
    starter: false,
    played,
    // ESPN's stats array lines up with the labels, PLAYER and all.
    stats: [name, '10:00', pts],
  });
  const roster = [player('a', '4'), player('b', '22'), player('c', '9'), player('dnp', '–', false)];

  assert.deepEqual(
    sortPlayers(roster, labels, { column: 'PTS', dir: 'desc' }).map((p) => p.name),
    ['b', 'c', 'a', 'dnp'],
  );
  assert.deepEqual(
    sortPlayers(roster, labels, { column: 'PTS', dir: 'asc' }).map((p) => p.name),
    ['a', 'c', 'b', 'dnp'],
  );
  // No sort keeps the lineup order the box score arrived in.
  assert.deepEqual(sortPlayers(roster, labels, null).map((p) => p.name), ['a', 'b', 'c', 'dnp']);
});

test('box sort: a column the table does not show leaves the order alone', () => {
  const labels = ['PLAYER', 'PTS'];
  const player = (name: string, pts: string): PlayerLine => ({
    id: name,
    name,
    shortName: name,
    headshot: '',
    jersey: '',
    position: 'G',
    starter: false,
    played: true,
    stats: [name, pts],
  });
  const roster = [player('a', '4'), player('b', '22')];
  assert.deepEqual(
    sortPlayers(roster, labels, { column: 'REB', dir: 'desc' }).map((p) => p.name),
    ['a', 'b'],
  );
});

test('fanduel: a game on their page becomes one quote', () => {
  const fd = {
    attachments: {
      events: {
        a: { eventId: 1, name: 'Charlotte Hornets @ Boston Celtics' },
        b: { eventId: 2, name: 'Charlotte Hornets (AZURE) @ Boston Celtics (STRIKE)' },
      },
      markets: {
        m1: {
          marketId: 'm1',
          eventId: 1,
          marketType: 'MONEY_LINE',
          marketStatus: 'OPEN',
          runners: [
            { runnerName: 'Charlotte Hornets', result: { type: 'AWAY' }, winRunnerOdds: { americanDisplayOdds: { americanOdds: 440 } } },
            { runnerName: 'Boston Celtics', result: { type: 'HOME' }, winRunnerOdds: { americanDisplayOdds: { americanOdds: -700 } } },
          ],
        },
        s1: {
          marketId: 's1',
          eventId: 1,
          marketType: 'MATCH_HANDICAP_(2-WAY)',
          marketStatus: 'OPEN',
          runners: [
            { runnerName: 'Charlotte Hornets +6.5', handicap: 6.5, winRunnerOdds: { americanDisplayOdds: { americanOdds: 100 } } },
            { runnerName: 'Boston Celtics -6.5', handicap: -6.5, winRunnerOdds: { americanDisplayOdds: { americanOdds: -132 } } },
          ],
        },
        t1: {
          marketId: 't1',
          eventId: 1,
          marketType: 'TOTAL_POINTS_(OVER/UNDER)',
          marketStatus: 'OPEN',
          runners: [
            { runnerName: 'Over 200.5', handicap: 200.5, winRunnerOdds: { americanDisplayOdds: { americanOdds: -110 } } },
            { runnerName: 'Under 200.5', handicap: 200.5, winRunnerOdds: { americanDisplayOdds: { americanOdds: -120 } } },
          ],
        },
        decoy: {
          marketId: 'decoy',
          eventId: 2,
          marketType: 'MATCH_HANDICAP_(2-WAY)',
          marketStatus: 'OPEN',
          runners: [{ runnerName: 'Boston Celtics (STRIKE) -99.5', handicap: -99.5 }],
        },
      },
    },
  };
  const card = game({
    away: { abbr: 'CHA', score: '0', color: '', winner: false, name: 'Hornets', location: 'Charlotte' } as any,
    home: { abbr: 'BOS', score: '0', color: '', winner: false, name: 'Celtics', location: 'Boston' } as any,
  });

  const quote = normalizeFanDuel(fd, card, 1700000000000);
  assert.ok(quote);
  assert.equal(quote.bookId, 'fanduel');
  assert.equal(quote.spread, -6.5);
  assert.equal(quote.spreadPrice, -132);
  assert.equal(quote.total, 200.5);
  assert.equal(quote.homeML, -700);
  assert.equal(quote.awayML, 440);
  assert.equal(quote.overPrice, -110);
  assert.equal(quote.underPrice, -120);
  assert.equal(quote.updatedAt, 1700000000000);
});

test('fanduel: a game that is not on the page has no quote', () => {
  const fd = { attachments: { events: { a: { eventId: 1, name: 'Charlotte Hornets @ Boston Celtics' } }, markets: {} } };
  const card = game({
    away: { abbr: 'NYK', score: '0', color: '', winner: false, name: 'Knicks', location: 'New York' } as any,
    home: { abbr: 'MIA', score: '0', color: '', winner: false, name: 'Heat', location: 'Miami' } as any,
  });
  assert.equal(normalizeFanDuel(fd, card, 1700000000000), null);
});

test('scores: favorite teams float to the top and nothing else moves', () => {
  const board = [
    game({ id: 'a', home: { abbr: 'BOS', score: '0', color: '', winner: false, id: '2' } as any }),
    game({ id: 'b', away: { abbr: 'NYK', score: '0', color: '', winner: false, id: '20' } as any }),
    game({ id: 'c', away: { abbr: 'LAL', score: '0', color: '', winner: false, id: '13' } as any }),
  ];
  // 13 is a favorite team, so game c leads; a and b keep their order.
  assert.deepEqual(
    pinFavoriteGames(board, ['13']).map((entry) => entry.id),
    ['c', 'a', 'b'],
  );
  // Two favorites keep the order they had on the board.
  assert.deepEqual(
    pinFavoriteGames(board, ['2', '20']).map((entry) => entry.id),
    ['a', 'b', 'c'],
  );
  // No favorites is the board untouched, same array.
  assert.equal(pinFavoriteGames(board, []), board);
});

test('finals: overtime survives the label', () => {
  assert.equal(finalStatus('Final'), 'FINAL');
  assert.equal(finalStatus('Final/OT'), 'FINAL/OT');
  assert.equal(finalStatus('Final/2OT'), 'FINAL/2OT');
  assert.equal(finalStatus(''), 'FINAL');
});

test('plays: a finished game keeps its whole log and can split it by period', () => {
  const payload = {
    plays: [
      { id: '1', text: 'miss', period: { number: 1 }, clock: { displayValue: '9:00' } },
      { id: '2', text: 'layup', period: { number: 1 }, clock: { displayValue: '1:00' }, scoringPlay: true, scoreValue: 2 },
      { id: '3', text: 'three', period: { number: 2 }, clock: { displayValue: '5:00' }, scoringPlay: true, scoreValue: 3 },
      { id: '4', text: 'buzzer', period: { number: 2 }, clock: { displayValue: '0.0' }, scoringPlay: true, scoreValue: 3 },
    ],
  };
  // 0 means all of it, still newest first.
  const all = normalizePlays(payload, 0);
  assert.equal(all.length, 4);
  assert.equal(all[0].id, '4');
  assert.deepEqual(playPeriods(all), [1, 2]);
  assert.deepEqual(
    playsInPeriod(all, 2).map((play) => play.id),
    ['4', '3'],
  );
  assert.equal(playsInPeriod(all, 'all').length, 4);
  // A live game still asks for a short tail.
  assert.deepEqual(
    normalizePlays(payload, 2).map((play) => play.id),
    ['4', '3'],
  );
});

test('lineups: starters, substitutions, minutes and plus/minus', () => {
  assert.equal(gameSecond(1, '12:00'), 0);
  assert.equal(gameSecond(1, '6:00'), 360);
  // Elapsed game time, so the end of Q2 is 24 minutes in.
  assert.equal(gameSecond(2, '0:00'), 1440);
  assert.equal(gameSecond(5, '4:30'), 2910);

  const athlete = (id: string, name: string, starter: boolean) => ({
    starter,
    athlete: { id, shortName: name, displayName: name },
  });
  const payload = {
    boxscore: {
      players: [
        {
          team: { id: '13', abbreviation: 'LAL' },
          statistics: [
            {
              athletes: [
                athlete('11', 'A. One', true),
                athlete('12', 'B. Two', true),
                athlete('13', 'C. Three', true),
                athlete('14', 'D. Four', true),
                athlete('15', 'E. Five', true),
                athlete('16', 'F. Six', false),
              ],
            },
          ],
        },
        {
          team: { id: '3', abbreviation: 'BOS' },
          statistics: [
            {
              athletes: [
                athlete('21', 'G. Seven', true),
                athlete('22', 'H. Eight', true),
                athlete('23', 'I. Nine', true),
                athlete('24', 'J. Ten', true),
                athlete('25', 'K. Eleven', true),
              ],
            },
          ],
        },
      ],
    },
    plays: [
      { id: '1', period: { number: 1 }, clock: { displayValue: '12:00' }, awayScore: 0, homeScore: 0, text: 'Start' },
      {
        id: '2',
        period: { number: 1 },
        clock: { displayValue: '9:00' },
        awayScore: 2,
        homeScore: 0,
        scoringPlay: true,
        shootingPlay: true,
        pointsAttempted: 2,
        scoreValue: 2,
        team: { id: '13' },
        text: 'LAL layup',
      },
      {
        id: '3',
        period: { number: 1 },
        clock: { displayValue: '6:00' },
        awayScore: 2,
        homeScore: 0,
        type: { text: 'Substitution' },
        team: { id: '13' },
        participants: [{ athlete: { id: '16' } }, { athlete: { id: '11' } }],
        text: 'F. Six enters the game for A. One',
      },
      {
        id: '4',
        period: { number: 1 },
        clock: { displayValue: '3:00' },
        awayScore: 5,
        homeScore: 0,
        scoringPlay: true,
        shootingPlay: true,
        pointsAttempted: 3,
        scoreValue: 3,
        team: { id: '13' },
        text: 'LAL three',
      },
      {
        id: '4a',
        period: { number: 1 },
        clock: { displayValue: '4:00' },
        awayScore: 5,
        homeScore: 0,
        type: { text: 'Lost Ball Turnover' },
        team: { id: '13' },
        text: 'LAL lost ball',
      },
      {
        id: '5',
        period: { number: 1 },
        clock: { displayValue: '1:00' },
        awayScore: 5,
        homeScore: 2,
        scoringPlay: true,
        shootingPlay: true,
        pointsAttempted: 2,
        scoreValue: 2,
        team: { id: '3' },
        text: 'BOS dunk',
      },
      { id: '6', period: { number: 1 }, clock: { displayValue: '0:00' }, awayScore: 5, homeScore: 2, text: 'End of 1st' },
    ],
  };

  const boards = buildLineups(payload);
  assert.equal(boards.length, 2);
  const lal = boards.find((board) => board.abbr === 'LAL')!;
  assert.equal(lal.units.length, 2);
  const starters = lal.units.find((unit) => !unit.players.includes('16'))!;
  const bench = lal.units.find((unit) => unit.players.includes('16'))!;
  // Six minutes each way, and only the second unit was out for the 3 and the BOS bucket.
  assert.equal(starters.seconds, 360);
  assert.equal(starters.pointsFor, 2);
  assert.equal(starters.pointsAgainst, 0);
  assert.equal(bench.seconds, 360);
  assert.equal(bench.pointsFor, 3);
  assert.equal(bench.pointsAgainst, 2);
  // Possessions come off the log: a shot attempt and a turnover end a trip.
  assert.equal(starters.possessionsFor, 1);
  assert.equal(starters.possessionsAgainst, 0);
  assert.equal(bench.possessionsFor, 2);
  assert.equal(bench.possessionsAgainst, 1);

  const starterRatings = lineupRatings(starters);
  assert.equal(starterRatings.off, 200);
  // No possessions faced means no defensive number to stand behind, not a zero.
  assert.equal(starterRatings.def, null);
  assert.equal(starterRatings.net, null);
  const benchRatings = lineupRatings(bench);
  assert.equal(benchRatings.off, 150);
  assert.equal(benchRatings.def, 200);
  assert.equal(benchRatings.net, -50);

  // A one-trip sample padded toward a league-average night stops shouting.
  const padded = lineupRatings(
    { pointsFor: 2, pointsAgainst: 0, possessionsFor: 1, possessionsAgainst: 1 },
    { off: 100, def: 100 },
    8,
  );
  assert.equal(Number(padded.off!.toFixed(1)), 111.1);
  assert.equal(Number(padded.def!.toFixed(1)), 88.9);
  assert.deepEqual(lal.current.slice().sort(), ['12', '13', '14', '15', '16']);
  assert.equal(lal.names['16'], 'F. Six');
  const bos = boards.find((board) => board.abbr === 'BOS')!;
  assert.equal(bos.units[0].seconds, 720);
  assert.equal(bos.units[0].pointsFor, 2);
  assert.equal(bos.units[0].pointsAgainst, 5);
  assert.equal(bos.units[0].possessionsFor, 1);
  assert.equal(bos.units[0].possessionsAgainst, 3);
  assert.equal(Math.round(lineupRatings(bos.units[0]).def!), 167);
});

test('lineups: an offensive rebound is not a new possession', () => {
  const athlete = (id: string) => ({ starter: true, athlete: { id, shortName: `P${id}` } });
  const roster = (ids: string[]) => ({ statistics: [{ athletes: ids.map(athlete) }] });
  const payload = {
    boxscore: {
      players: [
        { team: { id: '1', abbreviation: 'AAA' }, ...roster(['1', '2', '3', '4', '5']) },
        { team: { id: '2', abbreviation: 'BBB' }, ...roster(['6', '7', '8', '9', '10']) },
      ],
    },
    plays: [
      { id: '1', period: { number: 1 }, clock: { displayValue: '12:00' } },
      {
        id: '2',
        period: { number: 1 },
        clock: { displayValue: '11:00' },
        type: { text: 'Missed Shot' },
        shootingPlay: true,
        pointsAttempted: 2,
        team: { id: '1' },
      },
      { id: '3', period: { number: 1 }, clock: { displayValue: '10:50' }, type: { text: 'Offensive Rebound' }, team: { id: '1' } },
      {
        id: '4',
        period: { number: 1 },
        clock: { displayValue: '10:40' },
        type: { text: 'Made Shot' },
        shootingPlay: true,
        pointsAttempted: 2,
        scoringPlay: true,
        scoreValue: 2,
        team: { id: '1' },
      },
      { id: '5', period: { number: 1 }, clock: { displayValue: '0:00' } },
    ],
  };

  const boards = buildLineups(payload);
  const offence = boards.find((board) => board.abbr === 'AAA')!;
  const defence = boards.find((board) => board.abbr === 'BBB')!;
  // Miss, putback and the rebound between them are one trip, not two.
  assert.equal(offence.units[0].possessionsFor, 1);
  assert.equal(offence.units[0].pointsFor, 2);
  assert.equal(defence.units[0].possessionsAgainst, 1);
  assert.equal(lineupRatings(offence.units[0]).off, 200);
});

test('lineups: a quarter window clips stints and skips other periods', () => {
  const athlete = (id: string) => ({ starter: true, athlete: { id, shortName: `P${id}` } });
  const roster = (ids: string[]) => ({ statistics: [{ athletes: ids.map(athlete) }] });
  const payload = {
    boxscore: {
      players: [
        { team: { id: '1', abbreviation: 'AAA' }, ...roster(['1', '2', '3', '4', '5']) },
        { team: { id: '2', abbreviation: 'BBB' }, ...roster(['6', '7', '8', '9', '10']) },
      ],
    },
    plays: [
      { id: '1', period: { number: 1 }, clock: { displayValue: '12:00' } },
      {
        id: '2',
        period: { number: 1 },
        clock: { displayValue: '6:00' },
        type: { text: 'Made Shot' },
        shootingPlay: true,
        pointsAttempted: 2,
        scoringPlay: true,
        scoreValue: 2,
        team: { id: '1' },
      },
      {
        id: '3',
        period: { number: 1 },
        clock: { displayValue: '3:00' },
        type: { text: 'Made Three' },
        shootingPlay: true,
        pointsAttempted: 3,
        scoringPlay: true,
        scoreValue: 3,
        team: { id: '2' },
      },
      {
        id: '4',
        period: { number: 2 },
        clock: { displayValue: '10:00' },
        type: { text: 'Made Shot' },
        shootingPlay: true,
        pointsAttempted: 2,
        scoringPlay: true,
        scoreValue: 2,
        team: { id: '1' },
      },
      { id: '5', period: { number: 2 }, clock: { displayValue: '0:00' } },
    ],
  };

  const whole = buildLineups(payload).find((board) => board.abbr === 'AAA')!.units[0];
  assert.equal(whole.seconds, 1440);
  assert.equal(whole.pointsFor, 4);
  assert.equal(whole.pointsAgainst, 3);
  assert.equal(whole.possessionsFor, 2);

  const first = buildLineups(payload, 1).find((board) => board.abbr === 'AAA')!.units[0];
  assert.equal(first.seconds, 720);
  assert.equal(first.pointsFor, 2);
  assert.equal(first.pointsAgainst, 3);
  assert.equal(first.possessionsFor, 1);

  const second = buildLineups(payload, 2).find((board) => board.abbr === 'AAA')!.units[0];
  assert.equal(second.seconds, 720);
  assert.equal(second.pointsFor, 2);
  assert.equal(second.pointsAgainst, 0);
  assert.equal(second.possessionsFor, 1);
  // Bounds are the ones the log is measured against.
  assert.deepEqual(periodBounds(2), { from: 720, to: 1440 });
  assert.deepEqual(periodBounds(5), { from: 2880, to: 3180 });
});

test('lineups: smaller groups come off the same stints, and a column sorts them', () => {
  const athlete = (id: string) => ({ starter: true, athlete: { id, shortName: `P${id}` } });
  const roster = (ids: string[]) => ({ statistics: [{ athletes: ids.map(athlete) }] });
  const shot = (id: string, clock: string, points: number, team: string) => ({
    id,
    period: { number: 1 },
    clock: { displayValue: clock },
    type: { text: 'Made Shot' },
    shootingPlay: true,
    pointsAttempted: points,
    scoringPlay: true,
    scoreValue: points,
    team: { id: team },
  });
  const payload = {
    boxscore: {
      players: [
        { team: { id: '1', abbreviation: 'AAA' }, ...roster(['1', '2', '3', '4', '5']) },
        { team: { id: '2', abbreviation: 'BBB' }, ...roster(['6', '7', '8', '9', '10']) },
      ],
    },
    plays: [
      { id: '1', period: { number: 1 }, clock: { displayValue: '12:00' } },
      shot('2', '6:00', 2, '1'),
      {
        id: '3',
        period: { number: 1 },
        clock: { displayValue: '6:00' },
        type: { text: 'Substitution' },
        team: { id: '1' },
        participants: [{ athlete: { id: '6' } }, { athlete: { id: '1' } }],
        text: 'P6 enters the game for P1',
      },
      shot('4', '3:00', 3, '1'),
      { id: '5', period: { number: 1 }, clock: { displayValue: '0:00' } },
    ],
  };

  const three = buildLineups(payload, undefined, 3).find((board) => board.abbr === 'AAA')!;
  // Ten triples a stint, but the stints share four players, so the four triples
  // made only of those players are one row carrying both stints.
  assert.equal(three.units.length, 16);
  const recurring = three.units.find((unit) => ['2', '3', '4'].every((id) => unit.players.includes(id)))!;
  assert.equal(recurring.seconds, 720);
  assert.equal(recurring.stints, 2);
  assert.equal(recurring.pointsFor, 5);
  assert.equal(
    three.units.reduce((sum, unit) => sum + unit.seconds, 0),
    7200,
  );
  const mixed = three.units.find((unit) => ['2', '3', '6'].every((id) => unit.players.includes(id)))!;
  assert.equal(mixed.seconds, 360);
  assert.equal(mixed.pointsFor, 3);
  assert.equal(mixed.players.length, 3);

  const five = buildLineups(payload).find((board) => board.abbr === 'AAA')!.units;
  assert.equal(sortLineups(five, { column: 'min', dir: 'asc' }).map((unit) => unit.seconds)[0], 360);
  const byNet = sortLineups(five, { column: 'net', dir: 'desc' });
  const rated = byNet.filter((unit) => lineupRatings(unit).net !== null);
  const nets = rated.map((unit) => lineupRatings(unit).net as number);
  assert.ok(nets.every((value, position) => position === 0 || nets[position - 1] >= value));
  // Groups that defended nothing have no net rating, so they sit at the bottom.
  assert.ok(byNet.slice(rated.length).every((unit) => lineupRatings(unit).net === null));
  // No sort means minutes, the default the tab opens with.
  assert.equal(sortLineups(five, null)[0].seconds, 360);
});

test('runs: a scoring run knows its trips, its stops and its five', () => {
  const athlete = (id: string) => ({ starter: true, athlete: { id, shortName: `A${id}` } });
  const roster = (ids: string[]) => ({ statistics: [{ athletes: ids.map(athlete) }] });
  const shot = (id: string, clock: string, points: number, team: string, away: number, home: number) => ({
    id,
    period: { number: 1 },
    clock: { displayValue: clock },
    type: { text: points > 0 ? 'Made Shot' : 'Missed Shot' },
    shootingPlay: true,
    pointsAttempted: 2,
    scoringPlay: points > 0,
    scoreValue: points,
    team: { id: team },
    awayScore: away,
    homeScore: home,
  });
  const payload = {
    boxscore: {
      teams: [
        { homeAway: 'away', team: { id: '1', abbreviation: 'AAA', color: '1d428a' } },
        { homeAway: 'home', team: { id: '2', abbreviation: 'BBB', color: 'c8102e' } },
      ],
      players: [
        { team: { id: '1', abbreviation: 'AAA' }, ...roster(['11', '12', '13', '14', '15']) },
        { team: { id: '2', abbreviation: 'BBB' }, ...roster(['21', '22', '23', '24', '25']) },
      ],
    },
    plays: [
      { id: '0', period: { number: 1 }, clock: { displayValue: '12:00' }, awayScore: 0, homeScore: 0 },
      shot('1', '11:00', 2, '1', 2, 0),
      shot('2', '10:45', 0, '2', 2, 0),
      shot('3', '10:30', 2, '1', 4, 0),
      shot('4', '10:15', 0, '2', 4, 0),
      shot('5', '10:00', 3, '1', 7, 0),
      shot('6', '9:00', 2, '2', 7, 2),
    ],
  };

  const pulse = normalizeRuns(payload);
  const run = pulse.biggest!;
  assert.equal(run.points, 7);
  // 11:00 to 10:00 is one minute of game clock in the same quarter.
  assert.equal(run.seconds, 60);
  assert.equal(run.possessions, 3);
  // Two opponent misses inside the run are two stops.
  assert.equal(run.stops, 2);
  assert.deepEqual(run.lineup, ['A11', 'A12', 'A13', 'A14', 'A15']);
});

test('runs: a putback is one trip, not two', () => {
  const athlete = (id: string) => ({ starter: true, athlete: { id, shortName: `A${id}` } });
  const roster = (ids: string[]) => ({ statistics: [{ athletes: ids.map(athlete) }] });
  const play = (id: string, clock: string, kind: string, points: number, away: number) => ({
    id,
    period: { number: 1 },
    clock: { displayValue: clock },
    type: { text: kind },
    shootingPlay: kind !== 'Offensive Rebound',
    pointsAttempted: kind === 'Offensive Rebound' ? 0 : 2,
    scoringPlay: points > 0,
    scoreValue: points,
    team: { id: '1' },
    awayScore: away,
    homeScore: 0,
  });
  const payload = {
    boxscore: {
      teams: [
        { homeAway: 'away', team: { id: '1', abbreviation: 'AAA', color: '1d428a' } },
        { homeAway: 'home', team: { id: '2', abbreviation: 'BBB', color: 'c8102e' } },
      ],
      players: [
        { team: { id: '1', abbreviation: 'AAA' }, ...roster(['11', '12', '13', '14', '15']) },
        { team: { id: '2', abbreviation: 'BBB' }, ...roster(['21', '22', '23', '24', '25']) },
      ],
    },
    plays: [
      play('0', '12:00', 'Missed Shot', 0, 0),
      play('1', '11:00', 'Missed Shot', 0, 0),
      play('2', '10:58', 'Offensive Rebound', 0, 0),
      play('3', '10:55', 'Made Shot', 2, 2),
      play('4', '10:20', 'Made Shot', 2, 4),
    ],
  };

  const run = normalizeRuns(payload).current!;
  assert.equal(run.points, 4);
  // Miss, rebound and putback are the same trip; the last bucket is the second.
  assert.equal(run.possessions, 2);
  assert.equal(Number((run.points / run.possessions!).toFixed(2)), 2);
});

test('prefs: a stored panel setting is validated before it is used', () => {
  // A stale or hand-edited store must fall back, not leak into the ratings.
  const junk = sanitize({
    startView: 'nowhere',
    gameTab: 'shots',
    autoRefresh: 'yes',
    lineupPad: 999,
    lineupMinSeconds: 'lots',
  });
  assert.equal(junk.startView, 'home');
  assert.equal(junk.gameTab, 'shots');
  assert.equal(junk.autoRefresh, true);
  assert.equal(junk.lineupPad, 8);
  assert.equal(junk.lineupMinSeconds, 0);

  const kept = sanitize({ lineupPad: 16, lineupMinSeconds: 120 });
  assert.equal(kept.lineupPad, 16);
  assert.equal(kept.lineupMinSeconds, 120);
  assert.equal(sanitize(null).lineupPad, 8);
});

test('lineups: one payload is walked once, however many views ask', () => {
  const payload = {
    boxscore: {
      teams: [
        { homeAway: 'away', team: { id: '1', abbreviation: 'AAA', color: '1d428a' } },
        { homeAway: 'home', team: { id: '2', abbreviation: 'BBB', color: 'c8102e' } },
      ],
      players: [
        {
          team: { id: '1', abbreviation: 'AAA' },
          statistics: [
            {
              athletes: ['11', '12', '13', '14', '15'].map((id) => ({
                starter: true,
                athlete: { id, shortName: `A${id}` },
              })),
            },
          ],
        },
      ],
    },
    plays: [{ id: '0', period: { number: 1 }, clock: { displayValue: '12:00' } }],
  };

  const first = buildStints(payload);
  assert.equal(buildStints(payload), first);
  assert.equal(normalizeRuns(payload) && buildStints(payload), first);
  // A different payload is a different walk, not a stale one.
  const other = { ...payload, plays: [...payload.plays] };
  assert.notEqual(buildStints(other), first);
  // Five and two-man boards come off the same walk.
  assert.equal(buildLineups(payload).length, buildLineups(payload, undefined, 2).length);
});

test('momentum: a win-prob point carries the play that moved it', () => {
  const payload = {
    plays: [
      {
        id: 'p1',
        period: { number: 3 },
        clock: { displayValue: '4:12' },
        awayScore: 78,
        homeScore: 81,
        text: 'LAL 3PT jumper',
      },
    ],
    winprobability: [{ playId: 'p1', homeWinPercentage: 0.62, tiePercentage: 0 }],
  };
  const [point] = normalizeWinProb(payload);
  assert.equal(point.homePct, 62);
  assert.equal(point.period, 3);
  assert.equal(point.clock, '4:12');
  assert.equal(point.awayScore, 78);
  assert.equal(point.homeScore, 81);
  assert.equal(point.text, 'LAL 3PT jumper');
});

test('box columns keep personal fouls and drop the noise', () => {
  const labels = ['MIN', 'FG', '3PT', 'FT', 'OREB', 'DREB', 'REB', 'AST', 'STL', 'BLK', 'TO', 'PF', '+/-'];
  assert.deepEqual(boxColumns(labels), ['MIN', 'FG', '3PT', 'FT', 'REB', 'AST', 'STL', 'BLK', 'TO', 'PF', '+/-']);
  // An unfamiliar label set still falls back to a table rather than nothing.
  assert.deepEqual(boxColumns(['FOO', 'BAR']), ['FOO', 'BAR']);
});
