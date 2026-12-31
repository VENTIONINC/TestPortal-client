// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { PassRateChart } from '@/components/dashboard/components/DashboardChart/components/PassRateChart';
import { DashboardGrid, WIDGET_DESCRIPTIONS } from '@/components/dashboard/containers/DashboardGrid';

describe('WIDGET_DESCRIPTIONS', () => {
  it('defines help text for all dashboard widgets', () => {
    expect(Object.keys(WIDGET_DESCRIPTIONS)).toHaveLength(7);
    expect(WIDGET_DESCRIPTIONS.statistics).toMatch(/total test runs/i);
    expect(WIDGET_DESCRIPTIONS.productQuality).toMatch(/80%/);
    expect(WIDGET_DESCRIPTIONS.testRuns).toMatch(/donut chart/i);
    expect(WIDGET_DESCRIPTIONS.passRate).toMatch(/percentage view/i);
    expect(WIDGET_DESCRIPTIONS.issuesCategories).toMatch(/issue category/i);
    expect(WIDGET_DESCRIPTIONS.historyRegressionRuns).toMatch(/time bucket/i);
  });
});

vi.mock('@/components/dashboard/components/AutomationCoverageWidget', () => ({
  AutomationCoverageWidget: () => <div>Coverage</div>,
}));
vi.mock('@/components/dashboard/containers/useGridWidth', () => ({ useGridWidth: () => ({ width: 800 }) }));
vi.mock('@/components/dashboard/components', () => ({ ProductQualityWidget: () => <div>Independent quality</div> }));
vi.mock('react-grid-layout/legacy', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

it('distinguishes loading, empty buckets and runs without failures', () => {
  const view = (total: number, isLoading = false) => (
    <ChakraProvider>
      <DashboardGrid
        projectId="one"
        isLoading={isLoading}
        history={
          total < 0
            ? []
            : ([
                {
                  date: '2026-08-07',
                  metrics: {
                    total,
                    passed: total,
                    failed: 0,
                    skipped: 0,
                    timedOut: 0,
                    issues: { bug: 0, environment: 0, script: 0, performance: 0, other: 0 },
                  },
                },
              ] as never)
        }
      />
    </ChakraProvider>
  );
  const { rerender } = render(view(-1, true));
  expect(screen.queryByText('No test runs')).not.toBeInTheDocument();
  for (const total of [-1, 0]) {
    rerender(view(total));
    expect(screen.getAllByText('No test runs')).toHaveLength(5);
    expect(screen.getAllByText('0')).toHaveLength(5);
    expect(screen.queryByText('Independent quality')).not.toBeInTheDocument();
  }
  rerender(view(125000));
  expect(screen.queryByText('No test runs')).not.toBeInTheDocument();
  expect(screen.getByText('Independent quality')).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: 'About this widget' })).toHaveLength(7);
  expect(screen.getAllByRole('button', { name: 'Stacked view' })).toHaveLength(3);
  for (const name of ['Pass rate', 'Test runs', 'Failure Breakdown', 'History regression runs']) {
    expect(screen.getByRole('figure', { name })).toBeInTheDocument();
    expect(screen.getAllByText(name)).toHaveLength(name === 'Test runs' ? 2 : 1);
  }
  rerender(view(0));
  expect(screen.queryByText('Independent quality')).not.toBeInTheDocument();
});
it('keeps the standalone chart title', () => {
  render(
    <ChakraProvider>
      <PassRateChart data={[]} />
    </ChakraProvider>,
  );
  expect(screen.getByText('Pass rate')).toBeInTheDocument();
});

it('keeps Reset Layout inert on defaults and clears saved changes across widths', () => {
  const key = 'dashboard_grid_layout_v5';
  const view = (
    <ChakraProvider>
      <DashboardGrid projectId="one" isLoading />
    </ChakraProvider>
  );
  const button = () => screen.getByRole('button', { name: 'Reset Layout' });
  try {
    localStorage.setItem(key, '{}');
    const first = render(view);
    expect(button()).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(button());
    expect(localStorage.getItem(key)).toBe('{}');
    first.unmount();
    localStorage.setItem(key, JSON.stringify({ lg: [{ i: 'quality', x: 0, y: 0, w: 4, h: 6 }] }));
    render(view);
    expect(button()).not.toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(button());
    expect(localStorage.getItem(key)).toBeNull();
    expect(button()).toHaveAttribute('aria-disabled', 'true');
  } finally {
    localStorage.removeItem(key);
  }
});
