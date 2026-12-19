import React from 'react';
import { Link } from 'react-router-dom';

/** shan-tube mark: a gold rounded square holding a play triangle. */
export function LogoMark({ size = 32, className = '' }) {
  return (
    <span aria-hidden="true" style={{ width: size, height: size }} className={`flex flex-none items-center justify-center rounded-lg bg-accent text-bg ${className}`}>
      <svg width={size / 2} height={size / 2} viewBox="0 0 24 24" fill="currentColor" focusable="false"><path d="M8 5v14l11-7z" /></svg>
    </span>
  );
}

/** Brand link: always goes home. `compact` shows only the mark (collapsed sidebar). */
export default function Logo({ compact = false, onNavigate }) {
  return (
    <Link
      to="/"
      aria-label="shan-tube home"
      title={compact ? 'shan-tube home' : undefined}
      onClick={onNavigate}
      className="flex items-center gap-2.5 rounded-control p-1 text-ink"
    >
      <LogoMark />
      {!compact && <span className="font-serif text-xl font-semibold leading-none tracking-tight">shan-tube</span>}
    </Link>
  );
}
