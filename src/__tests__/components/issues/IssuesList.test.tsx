// SPDX-License-Identifier: Apache-2.0
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { IssuesList } from '@/components/issues/list/issues-list';

vi.mock('@chakra-ui/react', async (original) => ({
  ...(await original<typeof import('@chakra-ui/react')>()),
  useMediaQuery: () => [false],
}));
const query = vi.hoisted(() => vi.fn());
vi.mock('@/redux/apis/extendedApi', () => ({ useGetIssuesWithStatsQuery: query }));
vi.mock('@/redux/slices/projects', () => ({ useSelectedProjectId: () => 'p' }));
vi.mock('@/redux/slices/issues', () => ({
  initialFilters: {},
  useIssuesFilters: () => ({}),
  useIssuesActions: () => ({}),
}));
vi.mock('@/contexts/FilterContext', () => ({ useFilterContext: () => ({ showFilters: false }) }));
vi.mock('@/hooks', () => ({
  normalizeExecutionTypeFilters: vi.fn(),
  useFiltersWithUrl: () => ({ formMethods: {}, filterProps: { filters: {} } }),
  useExecutionTypeOptions: () => ({ options: [], effectiveType: 'all' }),
}));
vi.mock('@/components/issues', () => ({
  IssueCard: ({ issue }: { issue: { name: string } }) => <div>{issue.name}</div>,
  IssueCardSkeleton: () => <div>Pending</div>,
}));
vi.mock('@/components/ui', async (original) => ({
  ...(await original<typeof import('@/components/ui')>()),
  Filter: () => null,
}));

it('keeps matching rows on retry and renders updated and empty results', () => {
  const view = () => (
    <ChakraProvider>
      <IssuesList />
    </ChakraProvider>
  );
  const currentData = { issues: [{ name: 'Existing' }] };
  query.mockReturnValue({ currentData });
  const { rerender } = render(view());
  const row = screen.getByText('Existing');
  query.mockReturnValue({ currentData, isFetching: true, isError: true });
  rerender(view());
  expect(screen.getByText('Existing')).toBe(row);
  query.mockReturnValue({ currentData: { issues: [{ name: 'Edited' }] } });
  rerender(view());
  expect(screen.getByText('Edited')).toBeInTheDocument();
  query.mockReturnValue({ currentData: { issues: [] }, isFetching: true });
  rerender(view());
  expect(screen.getByText('No issues found.')).toBeInTheDocument();
});
