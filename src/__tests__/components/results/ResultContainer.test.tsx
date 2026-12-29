// SPDX-License-Identifier: Apache-2.0
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { ResultContainerInner } from '@/components/results/containers/ResultContainer';

const stats = vi.hoisted(() => vi.fn());
const list = vi.hoisted(() => vi.fn());
vi.mock('@/redux/apis/generatedApi', async (original) => ({
  ...(await original<typeof import('@/redux/apis/generatedApi')>()),
  useGetApiV2ResultsStatsQuery: stats,
}));
vi.mock('@/redux/slices/projects', () => ({ useSelectedProjectId: () => 'p' }));
vi.mock('@/redux/slices/results', () => ({
  useSelectedDates: () => ['2026-07-02'],
  useResultsActions: () => ({ setSelectedDates: vi.fn() }),
}));
vi.mock('@/contexts/results-selection', () => ({
  useResultsSelection: () => ({ getSelectedCount: () => 0, getSelectedIds: () => [] }),
}));
vi.mock('@/hooks', () => ({ useExecutionTypeOptions: () => ({ options: [], effectiveType: 'all' }) }));
vi.mock('@/components/results/hooks', () => ({
  useResultsData: list,
  useResultsEffectiveFilters: () => ({
    effectiveFilters: { from: '2026-07-01', to: '2026-07-03' },
    debouncedFilters: {},
    filterProps: { filters: {} },
  }),
}));
vi.mock('@/components/ui', async (original) => ({
  ...(await original<typeof import('@/components/ui')>()),
  Filter: () => null,
  LoaderOverlay: ({ isLoading }: { isLoading: boolean }) => (isLoading ? 'Overlay' : null),
}));
vi.mock('@/components/results/components', () => ({
  ResultsFloatingHeader: ({ isFetching }: { isFetching: boolean }) => (
    <div>{isFetching ? 'Pending header' : 'Header'}</div>
  ),
  TopSectionContainer: ({ isFetching }: { isFetching: boolean }) => <div>{isFetching ? 'Pending stats' : 'Stats'}</div>,
  ResultsList: ({ isFetching }: { isFetching: boolean }) => <div>{isFetching ? 'Pending rows' : 'Rows'}</div>,
}));

it('loads statistics independently and keeps empty statistics visible during a refresh', () => {
  const view = () => (
    <ChakraProvider>
      <ResultContainerInner />
    </ChakraProvider>
  );
  const rows = { rawResults: [], availableTags: [], availableDates: [] };
  list.mockReturnValue({ ...rows, isFetching: false });
  stats.mockReturnValue({ isFetching: true });
  const { rerender } = render(view());
  expect(screen.getByText('Rows')).toBeInTheDocument();
  expect(screen.queryByText('Overlay')).not.toBeInTheDocument();
  expect(screen.getByText('Pending stats')).toBeInTheDocument();
  stats.mockReturnValue({ isFetching: true, currentData: {} });
  rerender(view());
  expect(screen.getByText('Header')).toBeInTheDocument();
  expect(screen.getByText('Stats')).toBeInTheDocument();
  list.mockReturnValue({ ...rows, isFetching: true });
  rerender(view());
  expect(screen.getByText('Overlay')).toBeInTheDocument();
  expect(screen.getByText('Stats')).toBeInTheDocument();
});
