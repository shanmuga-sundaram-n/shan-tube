import React from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { Icon } from './Icon.jsx';

/** Calm, non-red message block. Uses an icon plus text, never color alone. */
export function ErrorMsg({ error }) {
  if (!error) return null;
  return (
    <p role="alert" className="my-3 flex items-start gap-2 rounded-control border border-line border-l-4 border-l-notice bg-surface p-3 text-sm text-ink">
      <Icon as={Info} size={16} className="mt-0.5 shrink-0 text-notice" />
      <span>{error}</span>
    </p>
  );
}

const common = { width: 120, height: 90, viewBox: '0 0 120 90', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const illustrations = {
  shelf: (
    <svg {...common}>
      <path d="M14 72h92M20 72V34h14v38M38 72V24h16v48M58 72V40h12v32M74 72V30h16v42" />
      <path d="M94 72V38h12v34" />
    </svg>
  ),
  clock: (
    <svg {...common}>
      <circle cx="60" cy="45" r="28" />
      <path d="M60 28v17l11 7" />
    </svg>
  ),
  stack: (
    <svg {...common}>
      <rect x="26" y="22" width="68" height="14" rx="3" />
      <rect x="20" y="40" width="80" height="14" rx="3" />
      <rect x="26" y="58" width="68" height="14" rx="3" />
    </svg>
  ),
  magnifier: (
    <svg {...common}>
      <circle cx="54" cy="40" r="20" />
      <path d="M69 55l20 20" />
    </svg>
  ),
};

/** Short friendly message with a line illustration and an optional next step. */
export function EmptyState({ illustration = 'shelf', title, children, to, action }) {
  return (
    <div className="fade-in flex flex-col items-center gap-3 py-16 text-center">
      <div className="text-muted">{illustrations[illustration]}</div>
      <p className="text-lg font-semibold text-ink">{title}</p>
      {children && <p className="max-w-sm text-sm text-muted">{children}</p>}
      {to && (
        <Link to={to} className="btn mt-1">
          {action}
        </Link>
      )}
    </div>
  );
}

/** Wraps page content so it fades in calmly when it mounts (no skeletons). */
export const FadeIn = ({ children, className = '' }) => <div className={`fade-in ${className}`}>{children}</div>;
