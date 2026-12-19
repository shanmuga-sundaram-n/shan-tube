import React from 'react';

/** Lucide icons always render at a 1.5px stroke and are decorative by default. */
export function Icon({ as: Glyph, size = 18, ...rest }) {
  return <Glyph strokeWidth={1.5} size={size} aria-hidden="true" focusable="false" {...rest} />;
}

/** Icon-only (or icon + text) button. `label` is the accessible name and tooltip. */
export function IconButton({ icon, label, children, className = 'btn', type = 'button', iconSize, ...rest }) {
  return (
    <button type={type} aria-label={label} title={label} className={className} {...rest}>
      <Icon as={icon} size={iconSize} />
      {children}
    </button>
  );
}
