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
import { GameCard } from './types';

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

export function OddsPanel({ card, pickcenter }: { card: GameCard; pickcenter?: any[] }) {
  const { dkQuote, markets, loading, delayed } = useGameMarkets(card);
  const espnQuotes = useMemo(() => normalizeEspn(pickcenter, Date.now()), [pickcenter]);
  // A quote with no spread, total or moneyline is not a row: it is the absence
  // of a line, and the section says so in one line instead.
  const quotes = useMemo(
    () => mergeQuotes(espnQuotes, dkQuote ? [dkQuote] : []).filter(hasNumbers),
    [espnQuotes, dkQuote],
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
                {consensus.spread !== null ? `${card.home.abbr} ${formatSpread(consensus.spread)}` : '·'}
              </b>
            </div>
            <div className="e-consensus-cell">
              <em>TOTAL</em>
              <b>{consensus.total !== null ? consensus.total : '·'}</b>
            </div>
            <div className="e-consensus-cell">
              <em>MONEYLINE</em>
              <b>
                {orDot(formatML(consensus.awayML))} / {orDot(formatML(consensus.homeML))}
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

      {quotes.length > 0 && (
        <div className="e-odds-scroll">
          <table className="e-table e-odds-table">
            <thead>
              <tr>
                <th className="e-col-name">BOOK</th>
                <th>SPREAD</th>
                <th>TOTAL</th>
                <th>{card.away.abbr} ML</th>
                <th>{card.home.abbr} ML</th>
                <th>HOLD</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => {
                return (
                  <tr key={quote.bookId}>
                    <td className="e-col-name">
                      <BookCell quote={quote} />
                    </td>
                    <td className={bestClass(quote.spreadPrice, best.homeSpread)}>
                      <b>{quote.spread !== null ? formatSpread(quote.spread) : ''}</b>
                      {quote.spreadPrice !== null && <em>{formatML(quote.spreadPrice)}</em>}
                    </td>
                    <td>
                      <b>{quote.total !== null ? quote.total : ''}</b>
                      {(quote.overPrice !== null || quote.underPrice !== null) && (
                        <em>
                          {quote.overPrice !== null ? `O ${formatML(quote.overPrice)}` : ''}
                          {quote.overPrice !== null && quote.underPrice !== null ? ' / ' : ''}
                          {quote.underPrice !== null ? `U ${formatML(quote.underPrice)}` : ''}
                        </em>
                      )}
                    </td>
                    <td className={bestClass(quote.awayML, best.awayML)}>
                      <b>{quote.awayML !== null ? formatML(quote.awayML) : ''}</b>
                    </td>
                    <td className={bestClass(quote.homeML, best.homeML)}>
                      <b>{quote.homeML !== null ? formatML(quote.homeML) : ''}</b>
                    </td>
                    <td>
                      <b>{quote.holdPct !== null ? fmtPct(quote.holdPct) : ''}</b>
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
