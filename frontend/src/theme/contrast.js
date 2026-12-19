// Helpers used by the token tests: parse theme blocks out of index.css and
// compute WCAG contrast ratios from the RGB channel tokens.

export const hexToChannels = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' ');
};

const luminance = (channels) => {
  const [r, g, b] = channels.split(' ').map((n) => {
    const v = Number(n) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Returns {token: "r g b"} for the given theme ("light" | "dark"). */
export function parseTheme(css, theme) {
  const selector = theme === 'light' ? ':root[data-theme=\'light\']' : `:root[data-theme='${theme}']`;
  const start = css.indexOf(selector);
  if (start === -1) throw new Error(`theme block not found: ${theme}`);
  const body = css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
  const out = {};
  for (const m of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}
