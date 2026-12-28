// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';

import {
  columns,
  defaultLayout,
  gridSize,
  hasCustomLayout,
  displayLayout,
  pairedPlotHeight,
  savePlacement,
  parseLayouts,
  rowsForHeight,
} from '@/components/dashboard/utils/layout';

describe('Dashboard layout', () => {
  it.each([
    [480, 'xxs', 'xs'],
    [688, 'xs', 'sm'],
    [996, 'sm', 'md'],
    [1120, 'md', 'lg'],
  ] as const)('fits around %i', (width, before, after) => {
    for (const delta of [-1, 0, 1]) {
      const size = gridSize(width + delta);
      expect(size).toBe(delta < 0 ? before : after);
      const layout = defaultLayout(size);
      expect(new Set(layout.map((item) => item.i)).size).toBe(7);
      for (const y of new Set(layout.map((item) => item.y))) {
        const row = layout.filter((item) => item.y === y);
        let edge = 0;
        for (const item of row) {
          expect(item.x).toBe(edge);
          expect(item.minW).toBeLessThanOrEqual(item.w);
          edge += item.w;
        }
        expect(edge).toBe(columns[size]);
      }
      const first = layout.filter((item) => !item.y).map((item) => item.i);
      expect(first).toEqual(
        size === 'lg' ? ['stats', 'passRate'] : columns[size] >= 6 ? ['stats', 'quality'] : ['stats'],
      );
    }
  });
});

it('rounds up including exactly one trailing gap', () => {
  expect(rowsForHeight(8)).toBe(1);
  expect(rowsForHeight(32)).toBe(2);
  expect(rowsForHeight(32.1)).toBe(3);
});
it('repairs invalid, missing, duplicate and oversized entries without mutation', () => {
  for (const raw of ['{', 'null', '{"xs":42}']) expect(parseLayouts(raw)).toEqual({});
  const bad = { i: 'regression', x: 8, y: 4, w: 8, h: 9, minW: 6 };
  const raw = JSON.stringify({ xxs: [bad, bad, null, { ...bad, i: 'bogus' }] });
  const saved = parseLayouts(raw);
  const copy = JSON.stringify(saved);
  const items = displayLayout('xxs', saved, { stats: 18 });
  expect(new Set(items.map((item) => item.i)).size).toBe(7);
  items.forEach((item, index) => {
    expect(item).toMatchObject({ x: 0, w: 2, minW: 2 });
    expect(item.y).toBe(index ? items[index - 1].y + items[index - 1].h : 0);
  });
  expect(JSON.stringify(saved)).toBe(copy);
});
it('repairs the original v5 large layout including the off-grid issues chart', () => {
  const lg = defaultLayout('lg')
    .slice(0, 6)
    .map((item, n) => ({ ...item, x: n === 3 ? 8 : item.x, y: [0, 0, 6, 9, 12, 18][n] }));
  expect(displayLayout('lg', { lg }, {})).toEqual(defaultLayout('lg'));
});
it('appends coverage to saved layouts and handles partial layouts containing it', () => {
  for (const size of Object.keys(columns) as (keyof typeof columns)[]) {
    const previous = defaultLayout(size).slice(0, 6);
    const saved = displayLayout(size, { [size]: previous }, {});
    expect(saved.at(-1)).toMatchObject({ i: 'automationCoverage', w: columns[size], x: 0 });
    const partial = displayLayout(size, { [size]: saved.slice(1) }, {});
    expect(partial.filter((item) => item.i === 'automationCoverage')).toHaveLength(1);
    expect(partial).toHaveLength(7);
  }
});
it('keeps intentional moves and explicit sizes isolated across reflow, reload and reset', () => {
  const moved = defaultLayout('lg');
  moved[0].y = 16;
  moved[2].y = 0;
  moved[1].h = 24;
  let saved = savePlacement({}, 'lg', moved, 'passRate');
  const wide = saved.lg;
  const narrow = displayLayout('xxs', saved, { stats: 24 });
  saved = savePlacement(saved, 'xxs', narrow);
  expect(saved.lg).toBe(wide);
  const restored = parseLayouts(JSON.stringify(saved));
  expect(displayLayout('xxs', restored, { stats: 19 })[0].h).toBe(19);
  const layout = displayLayout('lg', restored, { passRate: 17 });
  expect(layout[0].i).toBe('quality');
  expect(layout[1].h).toBe(24);
  expect(displayLayout('lg', restored, { passRate: 5 }, true)[1].h).toBe(5);
  for (const size of ['xxs', 'lg'] as const)
    expect(displayLayout(size, parseLayouts(null), {})).toEqual(defaultLayout(size));
});

it('removes copied medium offsets and keeps a custom v5 chart height', () => {
  const sm = defaultLayout('sm').map((item) => ({ ...item, x: 0, w: 4, h: 12, minH: 4 }));
  const layout = displayLayout('sm', { sm }, { passRate: 20 });
  expect(layout.slice(0, 2).map(({ x, y, w }) => [x, y, w])).toEqual([
    [0, 0, 3],
    [3, 0, 3],
  ]);
  expect(layout[2]).toMatchObject({ i: 'passRate', x: 0, w: 6, h: 33 });
  expect(displayLayout('sm', { sm }, { passRate: 8 }, true)[2].h).toBe(8);
});

it.each([
  [16, 9, true],
  [16, 18, false],
  [19, 16, false],
] as const)(
  'aligns Statistics (%i) with adjacent Pass rate (%i) without changing their measured heights',
  (stats, passRate, empty) => {
    const rows = { stats, passRate };
    const height = Math.max(stats, passRate);
    const wide = displayLayout('lg', {}, rows, empty);
    expect(wide[0]).toMatchObject({ i: 'stats', h: height, minH: stats });
    expect(wide[1]).toMatchObject({ i: 'passRate', h: height, minH: passRate });
    expect(wide[2].y).toBe(height);
    for (const size of ['xs', 'sm', 'md'] as const) {
      const separate = displayLayout(size, {}, rows, empty);
      expect(separate.find((item) => item.i === 'stats')?.h).toBe(stats);
      expect(separate.find((item) => item.i === 'passRate')?.h).toBe(passRate);
    }
  },
);

it('aligns a restored pair after closing a saved gap and keeps the following row clear', () => {
  const lg = defaultLayout('lg');
  lg[1].y = 2;
  const layout = displayLayout('lg', { lg }, { stats: 16, passRate: 9 }, true);
  expect(layout.slice(0, 2).map(({ y, h }) => [y, h])).toEqual([
    [0, 16],
    [0, 16],
  ]);
  expect(layout[2].y).toBe(16);
  expect(layout[3].y).toBe(16);
  expect(lg[1].y).toBe(2);
});

it.each([
  ['quality', 'issues'],
  ['donut', 'regression'],
] as const)('aligns %s and %s only while paired', (summary, chart) => {
  const rows = { [summary]: 14, [chart]: 16 };
  const wide = displayLayout('lg', {}, rows);
  expect(wide.find((item) => item.i === summary)).toMatchObject({ h: 16, minH: 14 });
  expect(pairedPlotHeight(wide, chart)).toBe(244);
  const tall = displayLayout(
    'lg',
    {
      lg: savePlacement(
        {},
        'lg',
        wide.map((item) => (item.i === chart ? { ...item, h: 23 } : item)),
        chart,
      ).lg,
    },
    rows,
  );
  expect(tall.find((item) => item.i === summary)?.h).toBe(23);
  const narrow = displayLayout('xs', {}, rows);
  expect(narrow.find((item) => item.i === summary)?.h).toBe(14);
  expect(pairedPlotHeight(narrow, chart)).toBeUndefined();
});

it.each(['sm', 'md'] as const)('aligns the two summaries in %s without reserving space when stacked', (size) => {
  for (const quality of [9, 11, 19]) {
    const rows = { stats: 16, quality, passRate: 20 };
    const height = Math.max(rows.stats, quality);
    const layout = displayLayout(size, {}, rows, quality === 9);
    expect(layout[0]).toMatchObject({ i: 'stats', y: 0, h: height, minH: 16 });
    expect(layout[1]).toMatchObject({ i: 'quality', y: 0, h: height, minH: quality });
    expect(layout[2]).toMatchObject({ i: 'passRate', y: height, h: 20 });
    const stack = displayLayout('xs', {}, rows);
    expect(stack.find((item) => item.i === 'quality')?.h).toBe(quality);
    expect(stack[0].h).toBe(16);
  }
});

it('matches a reordered summary pair but preserves the independent heights of separated summaries', () => {
  const sm = defaultLayout('sm');
  const rows = { stats: 16, quality: 11 };
  sm[0].x = 3;
  sm[1].x = 0;
  const paired = displayLayout('sm', { sm }, rows);
  expect(paired.slice(0, 2).map((item) => [item.i, item.h])).toEqual([
    ['quality', 16],
    ['stats', 16],
  ]);
  sm[0].y = 24;
  const separate = displayLayout('sm', { sm }, rows);
  expect(separate[0]).toMatchObject({ i: 'quality', h: 11 });
  expect(separate[1]).toMatchObject({ i: 'passRate', y: 11 });
  expect(separate[2]).toMatchObject({ i: 'stats', h: 16 });
});

describe('hasCustomLayout', () => {
  it('ignores defaults, invalid storage and automatically measured heights', () => {
    expect(hasCustomLayout(parseLayouts('{'))).toBe(false);
    const lg = defaultLayout('lg')
      .slice(0, 6)
      .map((item, n) => ({ ...item, x: n === 3 ? 8 : item.x, y: [0, 0, 6, 9, 12, 18][n] }));
    expect(hasCustomLayout({ lg })).toBe(false);
    for (const size of Object.keys(columns) as (keyof typeof columns)[]) {
      const layout = displayLayout(size, {}, { stats: 21, quality: 11, regression: 28 });
      expect(hasCustomLayout(savePlacement({}, size, layout))).toBe(false);
    }
  });

  it('counts explicit sizes, widths and reorders on any breakpoint', () => {
    const lg = defaultLayout('lg');
    expect(
      hasCustomLayout(
        savePlacement(
          {},
          'lg',
          lg.map((item) => (item.i === 'issues' ? { ...item, h: 13 } : item)),
          'issues',
        ),
      ),
    ).toBe(true);
    expect(hasCustomLayout({ lg: lg.map((item) => (item.i === 'issues' ? { ...item, w: 6 } : item)) })).toBe(true);
    const xs = defaultLayout('xs');
    xs[0].y = 16;
    xs[1].y = 0;
    expect(hasCustomLayout({ lg, xs })).toBe(true);
  });
});
