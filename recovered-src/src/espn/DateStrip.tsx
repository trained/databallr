import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addDays, isToday, ymd } from './client';

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** Days either side of today that the strip always carries. */
const BACK = 7;
const AHEAD = 14;

function midnight(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function daysBetween(from: Date, to: Date): number {
  return Math.round((midnight(to) - midnight(from)) / 86400000);
}

/**
 * A scrollable row of dates, the way a league app lays out a season: today sits
 * in the middle, the nights ahead run off to the right, and the selected night
 * scrolls itself into view.
 */
export function DateStrip({ date, onPick }: { date: Date; onPick: (next: Date) => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const today = new Date();
  const offset = daysBetween(today, date);
  const start = Math.min(-BACK, offset);
  const end = Math.max(AHEAD, offset);
  const selected = ymd(date);

  const days: Date[] = [];
  for (let index = start; index <= end; index += 1) days.push(addDays(today, index));

  useEffect(() => {
    const chip = strip.current?.querySelector(`[data-day="${selected}"]`) as HTMLElement | null;
    chip?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [selected]);

  return (
    <div className="e-datebar">
      <button
        className="e-date-step"
        type="button"
        onClick={() => onPick(addDays(date, -1))}
        aria-label="Previous day"
      >
        <ChevronLeft size={14} />
      </button>
      <div className="e-dates" ref={strip} role="group" aria-label="Game dates">
        {days.map((day) => {
          const key = ymd(day);
          const active = key === selected;
          const t = isToday(day);
          return (
            <button
              key={key}
              type="button"
              data-day={key}
              className={`e-date-chip${active ? ' is-active' : ''}${t ? ' is-today' : ''}`}
              onClick={() => onPick(day)}
              aria-pressed={active}
              aria-label={`${WEEKDAYS[day.getDay()]} ${MONTHS[day.getMonth()]} ${day.getDate()}${
                t ? ', today' : ''
              }`}
            >
              <span className="e-date-dow">{t ? 'TODAY' : WEEKDAYS[day.getDay()]}</span>
              <span className="e-date-day">{day.getDate()}</span>
              <span className="e-date-mon">{MONTHS[day.getMonth()]}</span>
            </button>
          );
        })}
      </div>
      <button className="e-date-step" type="button" onClick={() => onPick(addDays(date, 1))} aria-label="Next day">
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
