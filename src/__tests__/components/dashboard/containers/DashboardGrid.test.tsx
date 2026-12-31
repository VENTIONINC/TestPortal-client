// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { DashboardGrid } from '@/components/dashboard/containers/DashboardGrid';
import { ChakraProvider } from '@/components/ui';

vi.mock('@/components/dashboard/components/AutomationCoverageWidget', () => ({
  AutomationCoverageWidget: ({
    projectId,
    period,
    filters,
    setFilters,
  }: {
    projectId: string;
    period: string;
    filters: { suiteId?: string };
    setFilters: (next: { suiteId: string }) => void;
  }) => (
    <button data-period={period} onClick={() => setFilters({ suiteId: 'smoke' })}>
      Coverage for {projectId}
      {filters.suiteId && ' - ' + filters.suiteId}
    </button>
  ),
}));

const grid = vi.hoisted(() => ({ width: 1300 }));
vi.mock('@/components/dashboard/containers/useGridWidth', () => ({ useGridWidth: () => grid }));
vi.mock('@/components/dashboard/components', () => ({ ProductQualityWidget: () => null }));

beforeEach(() => {
  // Give Recharts a measurable viewport in jsdom.
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 149, 149));
});

afterEach(() => {
  grid.width = 1300;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.removeItem('dashboard_grid_layout_v5');
});

it.each([800, 1000])('swaps adjacent summaries at %ipx and resets without reloading', (width) => {
  grid.width = width;
  const { container } = render(dashboard());
  const widget = (id: string) => container.querySelector<HTMLElement>(`[data-widget="${id}"]`)!;
  const positions = () => ['stats', 'quality', 'passRate'].map((id) => widget(id).style.transform);
  const initial = positions();
  const plot = widget('stats');
  const cardWidth = (width - 48) / 2;
  Object.defineProperty(plot, 'offsetParent', { value: plot.parentElement });
  plot.getBoundingClientRect = () => new DOMRect(16, 16, cardWidth, 368);
  fireEvent.mouseDown(within(plot).getByRole('heading'), { clientX: 40, clientY: 40 });
  fireEvent.mouseMove(document, { clientX: 40 + cardWidth + 16, clientY: 40 });
  fireEvent.mouseUp(document, { clientX: 40 + cardWidth + 16, clientY: 40 });
  expect(positions()).toEqual([initial[1], initial[0], initial[2]]);
  fireEvent.click(screen.getByRole('button', { name: 'Reset Layout' }));
  expect(positions()).toEqual(initial);
  expect(localStorage.getItem('dashboard_grid_layout_v5')).toBeNull();
});

it('only saves a preferred height when the user changes it', () => {
  grid.width = 1120;
  const { container } = render(dashboard());
  const resize = (dx: number, dy: number) => {
    const handle = container.querySelector('[data-widget="regression"] .react-resizable-handle')!;
    fireEvent.mouseDown(handle, { clientX: 1100, clientY: 1100 });
    fireEvent.mouseMove(document, { clientX: 1100 + dx, clientY: 1100 + dy });
    fireEvent.mouseUp(document, { clientX: 1100 + dx, clientY: 1100 + dy });
    const saved = JSON.parse(localStorage.getItem('dashboard_grid_layout_v5')!);
    return saved.lg.find((item: { i: string }) => item.i === 'regression');
  };
  const narrow = resize(-360, 0);
  expect(narrow.w).toBe(4);
  expect(narrow.preferredRows).toBeUndefined();
  expect(resize(360, 0).preferredRows).toBeUndefined();
  expect(resize(0, 96).preferredRows).toBe(20);
  expect(resize(-360, 0)).toMatchObject({ w: 4, preferredRows: 20 });
});

const dashboard = (totalRuns = 22, isLoading = false, projectId = 'one') => (
  <ChakraProvider>
    <DashboardGrid projectId={projectId} summary={{ totalRuns, failures: 0, passRate: 100 }} isLoading={isLoading} />
  </ChakraProvider>
);

it('keeps the right column packed after a short drag and reset', () => {
  const { container } = render(dashboard());
  const widget = (id: string) => container.querySelector<HTMLElement>(`[data-widget="${id}"]`)!;
  const positions = () => ['passRate', 'issues', 'regression'].map((id) => widget(id).style.transform);
  const initial = positions();
  expect(new Set(initial).size).toBe(3);

  // jsdom provides no geometry. Supply the starting position for the real grid drag handler.
  const plot = widget('passRate');
  Object.defineProperty(plot, 'offsetParent', { value: plot.parentElement });
  plot.getBoundingClientRect = () => new DOMRect(444, 16, 840, 368);
  fireEvent.mouseDown(within(plot).getByRole('heading'), { clientX: 490, clientY: 40 });
  fireEvent.mouseMove(document, { clientX: 490, clientY: 88 });
  expect(container.querySelector('.react-grid-placeholder')).toBeInTheDocument();
  fireEvent.mouseUp(document, { clientX: 490, clientY: 88 });
  expect(positions()).toEqual(initial);
  fireEvent.click(screen.getByRole('button', { name: 'Reset Layout' }));
  expect(positions()).toEqual(initial);
});

it('passes Dashboard Period through to coverage and retains local filters on period changes', () => {
  const view = (period: string) => (
    <ChakraProvider>
      <DashboardGrid projectId="one" period={period} />
    </ChakraProvider>
  );
  const { rerender } = render(view('30'));
  fireEvent.click(screen.getByText('Coverage for one'));
  for (const period of ['30', '7', 'yesterday', '1', '90', '180']) {
    rerender(view(period));
    expect(screen.getByText('Coverage for one - smoke')).toHaveAttribute('data-period', period);
  }
});

it('keeps coverage and its help available without execution results', async () => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const { rerender } = render(dashboard(0));
  expect(screen.getByText('Coverage for one')).toBeVisible();
  const heading = screen.getByRole('heading', { name: 'Automation coverage' });
  const help = within(heading.parentElement!.parentElement!).getByRole('button', { name: 'About this widget' });
  fireEvent.click(help);
  expect((await screen.findAllByText(/created in the selected period/)).length).toBeGreaterThan(0);
  rerender(
    <ChakraProvider>
      <DashboardGrid projectId="one" isLoading />
    </ChakraProvider>,
  );
  expect(screen.getByText('Coverage for one')).toBeVisible();
  rerender(
    <ChakraProvider>
      <DashboardGrid projectId="one" executionError />
    </ChakraProvider>,
  );
  expect(screen.getByText('Coverage for one')).toBeVisible();
});

it('preserves independent chart controls across pending and empty results', () => {
  const { rerender } = render(dashboard());
  const control = (name: string, label: string) =>
    within(screen.getByRole('figure', { name })).getByRole('button', { name: label });

  fireEvent.click(control('History regression runs', 'Percent view'));
  fireEvent.click(control('History regression runs', 'Stacked view'));
  fireEvent.click(control('Failure Breakdown', 'Stacked view'));

  fireEvent.click(screen.getByText('Coverage for one'));
  expect(screen.getByText('Coverage for one - smoke')).toBeVisible();
  rerender(dashboard(22, false, 'two'));
  expect(screen.getByText('Coverage for two')).toBeVisible();
  expect(control('History regression runs', 'Percent view')).toHaveAttribute('aria-pressed', 'true');
  expect(control('History regression runs', 'Stacked view')).toHaveAttribute('aria-pressed', 'true');
  rerender(dashboard());
  expect(screen.getByText('Coverage for one')).toBeVisible();

  for (const pending of [true, false]) {
    rerender(dashboard(0, pending));
    expect(screen.queryByRole('figure')).not.toBeInTheDocument();
    rerender(dashboard(55));
    expect(control('History regression runs', 'Percent view')).toHaveAttribute('aria-pressed', 'true');
    expect(control('History regression runs', 'Stacked view')).toHaveAttribute('aria-pressed', 'true');
    expect(control('Failure Breakdown', 'Stacked view')).toHaveAttribute('aria-pressed', 'true');
    expect(control('Pass rate', 'Multiple view')).toHaveAttribute('aria-pressed', 'true');
  }
});

it('fits the donut and its active sector inside a narrow chart', () => {
  render(dashboard());
  const chart = screen.getByRole('figure', { name: 'Test runs' });
  const sector = () => chart.querySelector<SVGPathElement>('.recharts-sector')!;
  const diameter = () => {
    // The first SVG arc is the outer edge of the sector.
    const path = sector().getAttribute('d');
    return 2 * Number(path?.match(/A\s*([\d.]+)/)?.[1]);
  };
  const width = Number(chart.querySelector('.recharts-surface')?.getAttribute('width'));
  const initial = diameter();
  expect(initial).toBeGreaterThan(0);
  expect(initial).toBeLessThan(width);
  fireEvent.mouseEnter(sector());
  expect(diameter()).toBeGreaterThan(initial);
  expect(diameter()).toBeLessThanOrEqual(width);
});
