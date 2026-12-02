import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { SectionDef, SectionPrefs, sectionOn } from './prefs';

/**
 * A compact dropdown that shows or hides dashboard blocks. Closed by default so
 * the panel reads as data, not chrome.
 */
export function SectionMenu({
  defs,
  prefs,
  onToggle,
  onReset,
  align = 'right',
}: {
  defs: SectionDef[];
  prefs: SectionPrefs;
  onToggle: (id: string) => void;
  onReset: () => void;
  align?: 'left' | 'right';
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement | null>(null);
  const visible = defs.filter((def) => sectionOn(prefs, def.id)).length;

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={`e-filter${open ? ' is-open' : ''}`} ref={wrap}>
      <button
        className="e-filter-btn"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="true"
        title="Choose which blocks to show"
      >
        <SlidersHorizontal size={11} />
        <span>SECTIONS</span>
        <em>
          {visible}/{defs.length}
        </em>
        <ChevronDown size={11} className="e-filter-chevron" />
      </button>
      {open && (
        <div className={`e-filter-menu is-${align}`} role="group" aria-label="Visible sections">
          <div className="e-filter-head">
            <span>SHOW BLOCKS</span>
            <button type="button" onClick={onReset} disabled={visible === defs.length}>
              <RotateCcw size={10} />
              RESET
            </button>
          </div>
          {defs.map((def) => {
            const active = sectionOn(prefs, def.id);
            return (
              <button
                key={def.id}
                type="button"
                role="switch"
                aria-checked={active}
                className={`e-filter-row${active ? ' is-on' : ''}`}
                onClick={() => onToggle(def.id)}
              >
                <span className="e-filter-copy">
                  <b>{def.label}</b>
                  <em>{def.hint}</em>
                </span>
                <span className="e-switch" aria-hidden="true">
                  <span />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
