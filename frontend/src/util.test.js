import { expect, test } from 'vitest';
import { dayLabel, groupByDay } from './util.js';

const now = new Date(2026, 11, 16, 12, 0).getTime();
const at = (d, h = 9) => new Date(2026, 11, d, h, 0).getTime();

test('dayLabel names today and yesterday, then a short date', () => {
  expect(dayLabel(at(16, 8), now)).toBe('Today');
  expect(dayLabel(at(15, 23), now)).toBe('Yesterday');
  expect(dayLabel(at(10), now)).toMatch(/Thu 10 Dec/);
  expect(dayLabel(new Date(2025, 5, 3).getTime(), now)).toMatch(/2025/);
});

test('groupByDay keeps order and starts a group at each new day', () => {
  const vs = [{ id: 'a', published_at: at(16, 10) }, { id: 'b', published_at: at(16, 8) }, { id: 'c', published_at: at(15) }, { id: 'd' }];
  const g = groupByDay(vs, now);
  expect(g.map((x) => [x.label, x.videos.length])).toEqual([['Today', 2], ['Yesterday', 1], ['Date unknown', 1]]);
});
