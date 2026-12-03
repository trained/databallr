import { normalizeScoreboard } from './recovered-src/src/espn/normalize';
const res = await fetch('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261202&limit=100');
const seen = new Map<string, string>();
for (const g of normalizeScoreboard(await res.json())) for (const t of [g.away, g.home]) seen.set(t.abbr, t.color);
console.log([...seen].map(([a, c]) => `${a}=${c}`).join(' '));
