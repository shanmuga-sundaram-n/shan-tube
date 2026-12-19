import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { contrast, hexToChannels, parseTheme } from './contrast.js';

const css = fs.readFileSync(path.resolve(__dirname, '../index.css'), 'utf8');
const light = parseTheme(css, 'light');
const dark = parseTheme(css, 'dark');

// Palette values from the ui-theme spec (hex), keyed by token name.
const SPEC = {
  dark: { bg: '#0F1115', surface: '#171A21', raised: '#1F232C', border: '#2A2F3A', text: '#E8E6E1', 'text-2': '#9AA0AA', accent: '#D4A657', success: '#7FA88B' },
  light: { bg: '#F6F3EC', surface: '#FCFAF6', border: '#DDD6C8', text: '#1B1A17', 'text-2': '#5E5B53', accent: '#8A5A00' },
};

describe('palette tokens (ui-theme spec)', () => {
  test.each(Object.entries(SPEC.dark))('dark --%s', (name, hex) => {
    expect(dark[name]).toBe(hexToChannels(hex));
  });
  test.each(Object.entries(SPEC.light))('light --%s', (name, hex) => {
    expect(light[name]).toBe(hexToChannels(hex));
  });
  test('light mode defines raised and success tokens', () => {
    expect(light.raised).toBeTruthy();
    expect(light.success).toBeTruthy();
  });
});

const TEXT_PAIRS = [
  ['text', 'bg'], ['text', 'surface'], ['text', 'raised'],
  ['text-2', 'bg'], ['text-2', 'surface'], ['text-2', 'raised'],
  ['success', 'bg'], ['success', 'surface'],
  ['notice', 'bg'], ['notice', 'surface'], ['notice', 'raised'],
  ['bg', 'text'], // primary button label on its fill
];
const COMPONENT_PAIRS = [
  ['accent', 'bg'], ['accent', 'surface'], ['accent', 'raised'],
  ['border-strong', 'bg'], ['border-strong', 'surface'],
];

describe.each([['light', light], ['dark', dark]])('WCAG AA contrast (%s)', (_name, theme) => {
  test.each(TEXT_PAIRS)('text %s on %s >= 4.5:1', (fg, bgName) => {
    expect(contrast(theme[fg], theme[bgName])).toBeGreaterThanOrEqual(4.5);
  });
  test.each(COMPONENT_PAIRS)('component %s on %s >= 3:1', (fg, bgName) => {
    expect(contrast(theme[fg], theme[bgName])).toBeGreaterThanOrEqual(3);
  });
});

describe('global rules in index.css', () => {
  test('keyboard focus shows an accent ring', () => {
    expect(css).toMatch(/:focus-visible\s*{[^}]*outline:\s*2px solid rgb\(var\(--accent\)\)/);
  });
  test('reduced motion removes animation, transition and slate transform', () => {
    const block = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    expect(block).toMatch(/animation-duration:\s*0\.001ms/);
    expect(block).toMatch(/transition-duration:\s*0\.001ms/);
    expect(block).toMatch(/transform:\s*none/);
  });
  test('base type is 15px / 1.6 and motion is 180ms ease-out', () => {
    expect(css).toMatch(/font-size:\s*15px/);
    expect(css).toMatch(/line-height:\s*1\.6/);
    expect(css).toMatch(/--motion-fast:\s*180ms/);
  });
  test('no shimmer or pulse animation is defined', () => {
    expect(css).not.toMatch(/shimmer|pulse/i);
  });
});
