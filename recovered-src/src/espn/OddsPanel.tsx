import React, { useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { fmtPct } from './client';
import { useGameMarkets } from './useOdds';
import {
  OddsQuote,
  bestPrice,
  buildConsensus,
  consensusLabel,
  coverFlags,
  formatML,
  formatSpread,
  hasNumbers,
  mergeQuotes,
  normalizeEspn,
} from './odds';
import { GameCard, InjuryRow } from './types';
import { Signed } from './bits';

function BookCell({ quote }: { quote: OddsQuote }) {
  const body = (
    <span>
      {quote.bookName}
      {quote.deeplink && <ExternalLink size={9} className="e-odds-ext" />}
    </span>
  );
  if (!quote.deeplink) return <span className="e-odds-book">{body}</span>;
  return (
    <a
      className="e-odds-book e-odds-book-link"
      href={quote.deeplink}
      target="_blank"
      rel="noopener noreferrer"
      title={`Open ${quote.bookName}`}
    >
      {body}
    </a>
  );
}

// A missing price reads as a dot, never as a dash: a dash looks like a value.
const orDot = (text: string) => (text === '—' ? '·' : text);

export function OddsPanel({
  card,
  pickcenter,
  injuries,
}: {
  card: GameCard;
  pickcenter?: any[];
  injuries?: InjuryRow[];
}) {
  const { dkQuote, fdQuote, bookQuotes, moves, markets, loading, delayed } = useGameMarkets(card);
  const espnQuotes = useMemo(() => normalizeEspn(pickcenter, Date.now()), [pickcenter]);
  // A quote with no spread, total or moneyline is not a row: it is the absence
  // of a line, and the section says so in one line instead.
  const quotes = useMemo(
    () =>
      mergeQuotes(espnQuotes, bookQuotes, dkQuote ? [dkQuote] : [], fdQuote ? [fdQuote] : []).filter(hasNumbers),
    [espnQuotes, bookQuotes, dkQuote, fdQuote],
  );
  const consensus = useMemo(() => buildConsensus(quotes), [quotes]);
  const cover = useMemo(() => coverFlags(card, consensus), [card, consensus]);
  const best = useMemo(
    () => ({
      awayML: bestPrice(quotes, (quote) => quote.awayML),
      homeML: bestPrice(quotes, (quote) => quote.homeML),
      homeSpread: bestPrice(quotes, (quote) => quote.spreadPrice),
    }),
    [quotes],
  );

  // Where the line opened against where it sits now, from the book that has
  // the most complete open book (DraftKings in practice).
  const primaryMove = useMemo(
    () =>
      moves.find((move) => move.bookId === 'draftkings' && (move.openSpread !== null || move.openTotal !== null)) ||
      moves.find((move) => move.openSpread !== null || move.openTotal !== null || move.openHomeML !== null) ||
      null,
    [moves],
  );

  const moveRows = useMemo(() => {
    if (!primaryMove) return [];
    const rows = [
      {
        label: 'SPREAD',
        open: primaryMove.openSpread !== null ? formatSpread(primaryMove.openSpread) : '',
        now: primaryMove.spread !== null ? formatSpread(primaryMove.spread) : '',
        delta:
          primaryMove.openSpread !== null && primaryMove.spread !== null
            ? primaryMove.spread - primaryMove.openSpread
            : null,
      },
      {
        label: 'TOTAL',
        open: primaryMove.openTotal !== null ? String(primaryMove.openTotal) : '',
        now: primaryMove.total !== null ? String(primaryMove.total) : '',
        delta:
          primaryMove.openTotal !== null && primaryMove.total !== null
            ? primaryMove.total - primaryMove.openTotal
            : null,
      },
      {
        label: 'MONEYLINE',
        open:
          primaryMove.openAwayML !== null && primaryMove.openHomeML !== null
            ? `${orDot(formatML(primaryMove.openAwayML))} / ${orDot(formatML(primaryMove.openHomeML))}`
            : '',
        now:
          primaryMove.awayML !== null && primaryMove.homeML !== null
            ? `${orDot(formatML(primaryMove.awayML))} / ${orDot(formatML(primaryMove.homeML))}`
            : '',
        delta: null as number | null,
      },
    ];
    return rows.filter((row) => row.open && row.now);
  }, [primaryMove]);

  // Databallr groups the report by team, so a reader can see who is out on each
  // side without scanning abbreviations.
  const injuryGroups = useMemo(() => {
    const groups: { teamAbbr: string; rows: InjuryRow[] }[] = [];
    (injuries || []).forEach((row) => {
      const group = groups.find((entry) => entry.teamAbbr === row.teamAbbr);
      if (group) group.rows.push(row);
      else groups.push({ teamAbbr: row.teamAbbr, rows: [row] });
    });
    return groups.map((group) => ({ ...group, rows: group.rows.slice(0, 6) }));
  }, [injuries]);
  const injuryCount = injuryGroups.reduce((total, group) => total + group.rows.length, 0);

  const label = card.state === 'pre' ? 'ODDS' : card.state === 'in' ? 'LIVE LINE' : 'CLOSING LINE';
  const hasEspn = Boolean(pickcenter && pickcenter.length);

  // Scores paint first: while the books are still answering we show nothing at
  // all rather than an empty shell. A game ESPN prices but the books do not is
  // a real empty state.
  if (!quotes.length && !markets.length) {
    if (loading || !hasEspn) return null;
    return (
      <section className="e-odds">
        <div className="e-section-label">
          <span>{label}</span>
        </div>
        <p className="e-odds-empty">No lines posted</p>
      </section>
    );
  }

  const bestClass = (value: number | null, bestValue: number | null) =>
    value !== null && bestValue !== null && value === bestValue && quotes.length > 1 ? 'is-best' : '';

  const awayFavoured =
    consensus?.impliedAwayPct !== null &&
    consensus?.impliedHomePct !== null &&
    (consensus?.impliedAwayPct ?? 0) > (consensus?.impliedHomePct ?? 0);

  return (
    <section className="e-odds">
      <div className="e-section-label">
        <span>{label}</span>
        <span className="e-section-count">
          {delayed ? <span className="e-odds-delayed">ODDS DELAYED</span> : consensusLabel(consensus)}
        </span>
      </div>

      {consensus && (
        <>
          <div className="e-consensus">
            <div className="e-consensus-cell">
              <em>SPREAD</em>
              <b>
                {consensus.spread !== null ? (
                  <>
                    {card.home.abbr} <Signed value={formatSpread(consensus.spread)} />
                  </>
                ) : (
                  '·'
                )}
              </b>
            </div>
            <div className="e-consensus-cell">
              <em>TOTAL</em>
              <b>{consensus.total !== null ? consensus.total : '·'}</b>
            </div>
            <div className="e-consensus-cell">
              <em>MONEYLINE</em>
              <b>
                {/* A consensus moneyline lands between two books, so it is rounded:
                    +472.5 is not a price anyone posts. */}
                <Signed value={orDot(formatML(consensus.awayML === null ? null : Math.round(consensus.awayML)))} /> /{' '}
                <Signed value={orDot(formatML(consensus.homeML === null ? null : Math.round(consensus.homeML)))} />
              </b>
            </div>
          </div>
          {consensus.impliedAwayPct !== null && consensus.impliedHomePct !== null && (
            <div className="e-consensus-fair">
              <span>FAIR PRICE</span>
              <b className={awayFavoured ? 'is-edge' : ''}>
                {card.away.abbr} {fmtPct(consensus.impliedAwayPct)}
              </b>
              <b className={awayFavoured ? '' : 'is-edge'}>
                {card.home.abbr} {fmtPct(consensus.impliedHomePct)}
              </b>
            </div>
          )}
        </>
      )}

      {moveRows.length > 0 && (
        <div className="e-move">
          <div className="e-move-head">
            <span>LINE MOVEMENT</span>
            <em>{primaryMove?.bookName} · OPEN → NOW</em>
          </div>
          {moveRows.map((row) => (
            <div key={row.label} className="e-move-row">
              <em>{row.label}</em>
              <b className="is-open">{row.label === 'SPREAD' ? <Signed value={row.open} /> : row.open}</b>
              <i aria-hidden="true">→</i>
              <b className="is-now">{row.label === 'SPREAD' ? <Signed value={row.now} /> : row.now}</b>
              {row.delta !== null && row.delta !== 0 && (
                <span className="e-move-delta">
                  {`${row.delta > 0 ? '+' : '−'}${Math.abs(row.delta).toFixed(Math.abs(row.delta) % 1 ? 1 : 0)}`}
                </span>
              )}
              {row.delta === 0 && <span className="e-move-delta">held</span>}
            </div>
          ))}
        </div>
      )}

      {injuryCount > 0 && card.state !== 'pre' && (
        <div className="e-line-injuries">
          <div className="e-move-head">
            <span>INJURY REPORT</span>
            <em>{injuryCount} LISTED</em>
          </div>
          {injuryGroups.map((group) => (
            <div key={group.teamAbbr} className="e-injury-group">
              <div className="e-injury-team">
                <b>{group.teamAbbr}</b>
                <em>{group.rows.length}</em>
              </div>
              <ul className="e-injuries">
                {group.rows.map((row) => (
                  <li key={`${row.teamAbbr}-${row.name}`}>
                    {row.position && <span className="e-injury-pos">{row.position}</span>}
                    <span className="e-injury-name">{row.name}</span>
                    <em>{row.detail ? `${row.status} · ${row.detail}` : row.status}</em>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {quotes.length > 0 && (
        <div className="e-odds-scroll">
          <table className="e-table e-odds-table">
            <thead>
              <tr>
                <th className="e-col-name">BOOK</th>
                <th>SPREAD</th>
                <th>{card.away.abbr} ML</th>
                <th>{card.home.abbr} ML</th>
                <th>O/U</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => {
                return (
                  <tr key={quote.bookId}>
                    <td className="e-col-name">
                      <BookCell quote={quote} />
                      {quote.holdPct !== null && <em className="e-odds-hold">hold {fmtPct(quote.holdPct)}</em>}
                    </td>
                    <td className={bestClass(quote.spreadPrice, best.homeSpread)}>
                      <b>{quote.spread !== null ? <Signed value={formatSpread(quote.spread)} /> : ''}</b>
                      {quote.spreadPrice !== null && (
                        <em>
                          <Signed value={formatML(quote.spreadPrice)} />
                        </em>
                      )}
                    </td>
                    <td className={bestClass(quote.awayML, best.awayML)}>
                      <b>{quote.awayML !== null ? <Signed value={formatML(quote.awayML)} /> : ''}</b>
                    </td>
                    <td className={bestClass(quote.homeML, best.homeML)}>
                      <b>{quote.homeML !== null ? <Signed value={formatML(quote.homeML)} /> : ''}</b>
                    </td>
                    <td>
                      <b>{quote.total !== null ? quote.total : ''}</b>
                      {quote.overPrice !== null && (
                        <em>
                          O <Signed value={formatML(quote.overPrice)} />
                        </em>
                      )}
                      {quote.underPrice !== null && (
                        <em>
                          U <Signed value={formatML(quote.underPrice)} />
                        </em>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {cover && (cover.spreadResult || cover.totalResult) && (
        <div className="e-cover">
          {cover.spreadResult && (
            <span className={`e-cover-chip is-${cover.spreadResult}`}>
              {cover.spreadLabel} ·{' '}
              {cover.spreadResult === 'covered'
                ? 'COVERED'
                : cover.spreadResult === 'push'
                  ? 'PUSH'
                  : 'NO COVER'}
            </span>
          )}
          {cover.totalResult && (
            <span className="e-cover-chip">
              TOTAL {cover.totalLabel} · {cover.totalResult.toUpperCase()}
            </span>
          )}
        </div>
      )}

      {markets.length > 0 && (
        <div className="e-markets">
          <div className="e-markets-title">PREDICTION MARKETS</div>
          {markets.map((market) => (
            <a
              key={market.id}
              className="e-market-row"
              href={market.deeplink || undefined}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="e-market-name">{market.name}</span>
              <span className="e-market-values">
                {card.away.abbr} {fmtPct(market.awayPct)} · {card.home.abbr} {fmtPct(market.homePct)}
              </span>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
