import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AlertSnapshot, computeAlerts } from '../recovered-src/src/espn/alertRules';
import { IDLE_INTERVAL, LIVE_INTERVAL, isDue, pollDelay } from '../recovered-src/src/espn/polling';
import { OddsQuote, buildConsensus, coverFlags, formatML, formatSpread } from '../recovered-src/src/espn/odds';
import { GameCard } from '../recovered-src/src/espn/types';
import { elapsedUpdated } from '../recovered-src/src/espn/client';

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

test('updated label counts in hundredths', () => {
  const at = 1_000;
  assert.equal(elapsedUpdated(at, at + 10), '0.01s ago');
  assert.equal(elapsedUpdated(at, at + 20), '0.02s ago');
  assert.equal(elapsedUpdated(at, at + 1_230), '1.23s ago');
});
