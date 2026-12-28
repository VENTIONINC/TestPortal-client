// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import type { Layout, LayoutItem } from 'react-grid-layout/legacy';

export const columns = { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 };
export type Size = keyof typeof columns;
export const gap = 16;
export const rowHeight = 8;

// With outer padding and a 16px gutter, 688 leaves two 320px summaries.
// At 1120 a 4/8 split leaves 352px for counts and 720px for the plot.
// Keep the intermediate column counts for existing v5 preferences.
export const gridSize = (width: number): Size => {
  if (width >= 1120) return 'lg';
  if (width >= 996) return 'md';
  if (width >= 688) return 'sm';
  return width >= 480 ? 'xs' : 'xxs';
};

const order = ['stats', 'passRate', 'quality', 'issues', 'donut', 'regression', 'automationCoverage'];
const medium = ['stats', 'quality', 'passRate', 'issues', 'donut', 'regression', 'automationCoverage'];

export function defaultLayout(size: Size): LayoutItem[] {
  const cols = columns[size];
  const paired = size === 'md' || size === 'sm';
  return (paired ? medium : order).map((i, index) => {
    const summary = i === 'stats' || i === 'quality';
    const split = i === 'automationCoverage' ? 0 : size === 'lg' ? 4 : paired && index < 2 ? cols / 2 : 0;
    const x = index % 2 ? split : 0;
    const w = x ? cols - x : split || cols;
    const row = size === 'lg' ? Math.floor(index / 2) : paired ? Math.max(0, index - 1) : index;
    return {
      i,
      x,
      w,
      y: row * 16,
      h: 16,
      minW: Math.min(cols, size === 'lg' ? 4 : w),
      minH: 16,
      isResizable: !summary && i !== 'donut',
    };
  });
}

export const rowsForHeight = (height: number) => Math.ceil((height + gap) / (rowHeight + gap));

type SavedItem = LayoutItem & { preferredRows?: number };
export type Preferences = Partial<Record<Size, SavedItem[]>>;

export function parseLayouts(raw: string | null): Preferences {
  if (!raw) return {};
  try {
    const value = JSON.parse(raw);
    const result: Preferences = {};
    for (const size of Object.keys(columns) as Size[]) {
      if (Array.isArray(value?.[size]))
        result[size] = value[size].filter(
          (item: SavedItem) =>
            item && order.includes(item.i) && [item.x, item.y, item.w, item.h].every(Number.isSafeInteger),
        );
    }
    return result;
  } catch {
    return {};
  }
}

// Before TP-100 all three resizable plots used nine 50px rows by default.
const legacyStride = 50 + gap;
function preferredHeight(item?: SavedItem) {
  if (!item) return;
  if (item.preferredRows !== undefined) return item.preferredRows;
  if (item.h !== 9 && item.h > 0 && item.minH === 4) return Math.ceil((item.h * legacyStride) / (rowHeight + gap));
}

const byPosition = (a: LayoutItem, b: LayoutItem) => a.y - b.y || a.x - b.x;
const stock: Record<string, number[]> = {
  stats: [0, 0, 4],
  quality: [0, 6, 4],
  donut: [0, 12, 4],
  passRate: [4, 0, 8],
  issues: [8, 9, 8],
  regression: [4, 18, 8],
};
function isLegacyDefault(items: SavedItem[]) {
  return (
    items.length === 6 &&
    new Set(items.map((item) => item.i)).size === 6 &&
    items.every(({ i, x, y, w }) => {
      if (!stock[i]) return false;
      const [left, top, span] = stock[i];
      return (x === left || (i === 'issues' && x === 4)) && top === y && span === w;
    })
  );
}

const chartPairs = { passRate: 'stats', issues: 'quality', regression: 'donut' } as const;

export function pairedPlotHeight(layout: Layout, chart: keyof typeof chartPairs) {
  const plot = layout.find((item) => item.i === chart);
  const summary = layout.find((item) => item.i === chartPairs[chart]);
  return plot && summary && plot.y === summary.y ? 244 : undefined;
}

// Read v5 coordinates as placement hints. Never apply old minimums or
// content heights to a different grid, or mutate the saved source.
export function displayLayout(size: Size, saved: Preferences, rows: Record<string, number>, compact = false) {
  const cols = columns[size];
  const source = saved[size] ?? [];
  const custom = source.length > 0 && !(size === 'lg' && isLegacyDefault(source));
  const defaults = defaultLayout(size);
  const items = defaults
    .map((item) => {
      const pref = custom ? source.find((p) => p.i === item.i) : undefined;
      const minH = rows[item.i] ?? item.h;
      const preferred = preferredHeight(source.find((p) => p.i === item.i));
      const allowResize = !compact || item.i === 'automationCoverage';
      const h =
        allowResize && item.isResizable && preferred && Number.isSafeInteger(preferred) && preferred <= 100
          ? Math.max(minH, preferred)
          : minH;
      const w = pref ? Math.min(cols, Math.max(item.minW ?? 1, pref.w)) : item.w;
      const x = Math.min(cols - w, Math.max(0, pref?.x ?? item.x));
      return {
        ...item,
        isResizable: item.isResizable && allowResize,
        w,
        x,
        h,
        minH,
        y: pref ? Math.max(0, pref.y) : custom ? Number.MAX_SAFE_INTEGER : item.y,
      };
    })
    .sort(byPosition);
  // v5 could copy both left-column summaries into the same medium
  // column. Pair adjacent summaries in reading order, otherwise use a full row.
  if (custom && (size === 'sm' || size === 'md')) {
    const summaries = items.filter((item) => item.i === 'stats' || item.i === 'quality');
    const paired = items.indexOf(summaries[1]) === items.indexOf(summaries[0]) + 1;
    summaries.forEach((item, index) => {
      item.w = paired ? cols / 2 : cols;
      item.x = paired ? index * item.w : 0;
    });
  }
  // Compare rendered positions after packing. Old saved offsets can put
  // adjacent widgets on the same row even if their saved y values differ.
  function pack() {
    const bottom = Array<number>(cols).fill(0);
    let row = -1,
      top = 0;
    for (const item of items) {
      if (row !== item.y) {
        row = item.y;
        top = Math.max(...bottom);
      }
      item.y = custom ? Math.max(...bottom.slice(item.x, item.x + item.w)) : top;
      bottom.fill(item.y + item.h, item.x, item.x + item.w);
    }
  }
  pack();
  // The intermediate layouts place both summaries together above the plots.
  const rowPairs = size === 'lg' ? Object.entries(chartPairs) : [['stats', 'quality']];
  for (const [firstId, secondId] of rowPairs) {
    const first = items.find((item) => item.i === firstId);
    const second = items.find((item) => item.i === secondId);
    if (!first || !second || first.y !== second.y || first.h === second.h) continue;
    // Keep minH intrinsic so the cards can shrink again when separated.
    const height = Math.max(first.h, second.h);
    first.h = height;
    second.h = height;
    // The default rows already start below their tallest sibling.
    if (custom) pack();
  }
  return items.sort(byPosition);
}

// On medium grids only the two half-width summaries can move horizontally.
// The grid pushes the other summary down on collision. Keep both in their row.
export function resolveDrop(size: Size, current: Layout, next: Layout, old: LayoutItem): Layout {
  if ((size !== 'sm' && size !== 'md') || old.w !== columns[size] / 2) return next;
  const dropped = next.find((item) => item.i === old.i);
  if (!dropped || dropped.y !== old.y || dropped.x === old.x) return next;
  if (Math.abs(dropped.x - old.x) < old.w / 2) return current;
  return current.map((item) => (item.y === old.y ? { ...item, x: old.w - item.x } : item));
}

export function samePlacement(a: Layout, b: Layout) {
  return (
    a.length === b.length &&
    a.every(({ i, x, y, w, h }) => {
      const item = b.find((entry) => entry.i === i);
      return item && item.x === x && item.y === y && item.w === w && item.h === h;
    })
  );
}

// Reset clears all sizes. Compare normalized placements with uniform content
// heights so panel toggles, loading and automatic row measurements don't count.
export function hasCustomLayout(saved: Preferences): boolean {
  return (Object.keys(columns) as Size[]).some((size) => {
    const source = saved[size];
    if (!source?.length) return false;
    const defaults = defaultLayout(size);
    const layout = displayLayout(size, saved, {});
    return layout.some(({ i, x, y, w, isResizable }, index) => {
      const expected = defaults[index];
      if (i !== expected.i || x !== expected.x || y !== expected.y || w !== expected.w) return true;
      const preferred = preferredHeight(source.find((item) => item.i === i));
      return (
        isResizable && preferred !== undefined && Number.isSafeInteger(preferred) && preferred > 0 && preferred <= 100
      );
    });
  });
}

export function savePlacement(saved: Preferences, size: Size, layout: Layout, heightChangedId?: string): Preferences {
  const next = layout.map(({ i, x, w, h, y }) => {
    const previous = saved[size]?.find((item) => item.i === i);
    const preferredRows = heightChangedId === i ? h : preferredHeight(previous);
    // Keep v5 heights in the old 50px row units. A drag only saves order and spans.
    const legacyHeight = preferredRows
      ? Math.ceil((preferredRows * (rowHeight + gap)) / legacyStride)
      : (previous?.h ?? (w > 4 ? 9 : 6));
    return { i, x, w, y, h: legacyHeight, preferredRows };
  });
  return { ...saved, [size]: next };
}
