// recovered-src/src/espn/client.ts
var TTL = {
  // Live data: kept below the 15s poll interval so every poll reaches the network.
  scoreboard: 8e3,
  summary: 8e3,
  standings: 30 * 6e4,
  teams: 24 * 60 * 6e4,
  teamSchedule: 15 * 6e4,
  recent: 5 * 6e4,
  roster: 60 * 6e4,
  teamSeason: 2 * 60 * 6e4,
  athlete: 6 * 60 * 6e4,
  odds: 6e4
};
var BACKOFF_MS = 5 * 6e4;
function parseNum(value) {
  if (value === void 0 || value === null) return null;
  const n = parseFloat(String(value).replace(/[^0-9.+-]/g, ""));
  return Number.isFinite(n) ? n : null;
}
function safeHex(color, fallback = "1d1f24") {
  const cleaned = String(color || "").replace("#", "").trim();
  return /^[0-9a-fA-F]{6}$/.test(cleaned) ? cleaned : fallback;
}
function teamLogoFor(team) {
  if (!team) return "";
  const anyTeam = team;
  if (anyTeam.logo) return anyTeam.logo;
  if (anyTeam.logos && anyTeam.logos.length) {
    const preferred = anyTeam.logos.find((l) => (l.rel || []).includes("default")) || anyTeam.logos.find((l) => (l.rel || []).includes("full")) || anyTeam.logos[0];
    if (preferred?.href) return preferred.href;
  }
  const abbr = String(anyTeam.abbreviation || anyTeam.abbr || "").toLowerCase();
  return abbr ? `https://a.espncdn.com/i/teamlogos/nba/500/${abbr}.png` : "";
}

// recovered-src/src/espn/normalize.ts
var asArray = (value) => Array.isArray(value) ? value : [];
function normalizeTeam(raw) {
  const team = raw?.team || raw || {};
  return {
    id: String(team.id || ""),
    abbr: String(team.abbreviation || team.abbr || "").toUpperCase(),
    name: String(team.name || team.shortDisplayName || ""),
    location: String(team.location || ""),
    color: safeHex(team.color),
    altColor: safeHex(team.alternateColor, "111318"),
    logo: teamLogoFor(team.team || team)
  };
}
function records(competitor) {
  const list = asArray(competitor?.records);
  const overall = list.find((r) => r?.type === "total" || r?.name === "overall");
  return String(overall?.summary || list[0]?.summary || "");
}
function normalizeSide(competitor) {
  const team = normalizeTeam(competitor?.team || competitor);
  return {
    ...team,
    score: competitor?.score !== void 0 && competitor?.score !== null ? String(competitor.score) : "",
    record: records(competitor),
    winner: Boolean(competitor?.winner),
    linescores: asArray(competitor?.linescores).map((line) => parseNum(line?.displayValue ?? line?.value)).filter((n) => n !== null)
  };
}
function normalizeLeaders(competition) {
  const out = [];
  asArray(competition?.competitors).forEach((competitor) => {
    const abbr = String(competitor?.team?.abbreviation || "").toUpperCase();
    const own = [];
    asArray(competitor?.leaders).forEach((group) => {
      const label = String(group?.displayName || group?.name || "").replace(/ Per Game$/i, "");
      if (/^rating$/i.test(label)) return;
      const first = asArray(group?.leaders)[0];
      if (!first?.athlete) return;
      const name = first.athlete.shortName || first.athlete.displayName || "";
      const value = String(first.displayValue ?? first.value ?? "");
      if (!name || !value) return;
      own.push({ teamAbbr: abbr, name, value, label });
    });
    out.push(...own.slice(0, 3));
  });
  return out;
}
function normalizeScoreboard(payload) {
  const events = asArray(payload?.events);
  return events.map((event) => {
    const competition = event?.competitions?.[0];
    if (!competition) return null;
    const competitors = asArray(competition.competitors);
    const home = competitors.find((c) => c?.homeAway === "home") || competitors[1];
    const away = competitors.find((c) => c?.homeAway === "away") || competitors[0];
    if (!home || !away) return null;
    const status = competition.status || event.status || {};
    const type = status.type || {};
    const state = type.state || "pre";
    const note = asArray(competition.notes)[0]?.headline || "";
    const broadcast = asArray(competition.broadcasts)[0]?.names?.[0] || competition?.broadcast || "";
    return {
      id: String(event.id || competition.id || ""),
      date: String(event.date || competition.date || ""),
      state,
      detail: String(status.displayClock && state === "in" ? status.displayClock : type.shortDetail || type.detail || ""),
      period: Number(status.period) || 0,
      clock: String(status.displayClock || ""),
      away: normalizeSide(away),
      home: normalizeSide(home),
      venue: String(competition?.venue?.fullName || ""),
      broadcast: String(broadcast),
      note: String(note),
      leaders: normalizeLeaders(competition)
    };
  }).filter((game) => Boolean(game));
}

// tmp-colors.ts
var res = await fetch("https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=20261202&limit=100");
var seen = /* @__PURE__ */ new Map();
for (const g of normalizeScoreboard(await res.json())) for (const t of [g.away, g.home]) seen.set(t.abbr, t.color);
console.log([...seen].map(([a, c]) => `${a}=${c}`).join(" "));
