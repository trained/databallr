import React from 'react';

export function Logo({
  src,
  alt = '',
  size = 24,
  className = '',
}: {
  src?: string;
  alt?: string;
  size?: number;
  className?: string;
}) {
  if (!src) {
    return <span className={`e-logo-fallback ${className}`} style={{ width: size, height: size }} />;
  }
  return (
    <img
      className={`e-logo ${className}`}
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={(event) => {
        const img = event.currentTarget;
        img.style.visibility = 'hidden';
      }}
    />
  );
}

export function TeamArt({
  away,
  home,
  size = 'md',
}: {
  away?: string;
  home?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  if (!away && !home) return null;
  return (
    <span className={`e-art is-${size}`} aria-hidden="true">
      {away && <img className="is-away" src={away} alt="" />}
      {home && <img className="is-home" src={home} alt="" />}
    </span>
  );
}

/**
 * A signed number reads as direction everywhere in the panel: positive blue,
 * negative red. Unsigned values (totals, counts, "PK") stay in the body colour.
 */
export function Signed({ value, className = '' }: { value: string | number; className?: string }) {
  const text = String(value ?? '');
  const sign = text.startsWith('+') ? 'is-pos' : /^[−-]/.test(text) ? 'is-neg' : '';
  return <span className={`e-signed${sign ? ` ${sign}` : ''}${className ? ` ${className}` : ''}`}>{text}</span>;
}

export function LiveDot({ className = '' }: { className?: string }) {
  return <span className={`e-live-dot ${className}`} aria-hidden="true" />;
}

export function Skeleton({ height = 16, width = '100%', radius = 6 }: { height?: number | string; width?: number | string; radius?: number }) {
  return <span className="e-skel" style={{ display: 'block', height, width, borderRadius: radius }} />;
}

export function SkeletonRows({ count = 5, height = 52 }: { count?: number; height?: number }) {
  return (
    <div className="e-skel-list">
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} height={height} radius={8} />
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="e-empty">
      <div className="e-empty-title">Couldn&apos;t load this</div>
      <p className="e-empty-text">{message}</p>
      {onRetry && (
        <button className="e-btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="e-empty">
      <div className="e-empty-title">{title}</div>
      {text && <p className="e-empty-text">{text}</p>}
    </div>
  );
}

export function SectionLabel({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="e-section-label">
      <span>{children}</span>
      {right}
    </div>
  );
}
