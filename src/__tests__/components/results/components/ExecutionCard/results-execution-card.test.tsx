// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@testing-library/react';
import { it, expect, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { ResultsExecutionCard } from '@/components/results/components/ExecutionCard/results-execution-card';
import { ResultStatus } from '@/types';

vi.mock('@/components/issues', () => ({ InlineIssue: () => null }));
vi.mock('@/components/BulkActions', () => ({ BulkActions: () => null }));
vi.mock('@/components/ui/components/Dialogs', () => ({ useResultAnalysisDialog: () => vi.fn() }));
vi.mock('@/components/results/assign-issue-modal', () => ({ useAssignIssueModalDialog: () => vi.fn() }));
vi.mock('@/contexts/results-selection', () => ({
  useResultsSelection: () => ({ getSelectedIds: () => [], isSelected: () => false }),
}));

it('displays the same minute for distinct attempts without losing order or monitoring precision', () => {
  const results = [1, 59].map((second, retry) => {
    const startTime = new Date(2026, 11, 7, 13, 18, second, 123).toISOString();
    return {
      id: String(retry),
      retry,
      startTime,
      createdAt: startTime,
      updatedAt: startTime,
      duration: 62000,
      errors: [],
      status: ResultStatus.Passed,
      reportPortalLink: '',
      executionId: 'e',
      specId: 's',
    };
  });
  render(
    <ChakraProvider>
      <ResultsExecutionCard
        results={results}
        onContextMenu={vi.fn()}
        onResultContextMenu={vi.fn()}
        environment="dev"
        type="e2e"
        name="run"
        provider="test"
        monitoringPortalUrl="https://example.test"
        reportPortalUrl=""
        monitoringPortalEnabled
        reportPortalEnabled={false}
        specName="test"
        projectId="p"
      />
    </ChakraProvider>,
  );
  expect(screen.getAllByText('7 Dec 2026, 13:18')).toHaveLength(2);
  expect(screen.getAllByText('01m 02s')).toHaveLength(2);
  const links = screen.getAllByRole('link', { name: 'Monitoring' });
  expect(links).toHaveLength(2);
  links.forEach((link, index) => {
    const params = new URL((link as HTMLAnchorElement).href).searchParams;
    const start = Date.parse(results[index].startTime);
    expect(params.get('start')).toBe(String(start));
    expect(params.get('end')).toBe(String(start + 62000));
  });
});
