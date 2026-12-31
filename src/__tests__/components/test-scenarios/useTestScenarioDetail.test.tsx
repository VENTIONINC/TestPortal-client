// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useTestScenarioDetail } from '@/components/test-scenarios/hooks/useTestScenarioDetail';
import { useGetApiV2TestScenariosByScenarioIdQuery, type TestScenario } from '@/redux/apis/generatedApi';

vi.mock('@/redux/apis/generatedApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/redux/apis/generatedApi')>();

  return { ...actual, useGetApiV2TestScenariosByScenarioIdQuery: vi.fn() };
});

const mockedDetailQuery = vi.mocked(useGetApiV2TestScenariosByScenarioIdQuery);

const scenario: TestScenario = {
  revision: 1,
  tags: [],
  suites: [],
  createdBy: { id: 'user-1', name: 'Creator', email: 'creator@example.test' },
  updatedBy: null,
  folderId: null,
  id: 'scenario-1',
  projectId: 'project-1',
  createdById: 'user-1',
  scenarioKey: 'TMS-1',
  title: 'Checkout flow',
  contentMd: '# Checkout flow',
  details: 'Original details',
  priority: 'high',
  relatedIssueUrl: 'https://example.test/TP-20',
  preconditions: 'Signed in',
  testData: null,

  steps: [],
  contentMdHash: 'hash-1',
  contentMdFormatVersion: 1,
  createdAt: '2026-09-01T10:00:00.000Z',
  updatedAt: '2026-09-02T11:00:00.000Z',
};

describe('useTestScenarioDetail', () => {
  beforeEach(() => {
    mockedDetailQuery.mockReset();
  });

  it('shows matching cached details immediately when reopened during a refresh', () => {
    mockedDetailQuery.mockReturnValue({ currentData: scenario, isFetching: true, isLoading: false } as never);
    const { result } = renderHook(() => useTestScenarioDetail('project-1', 'scenario-1'));

    expect(result.current.scenario).toBe(scenario);
    expect(result.current.isLoading).toBe(false);
  });

  it.each([403, 404])('ignores cached details through a retry after %s', (status) => {
    mockedDetailQuery.mockReturnValue({ currentData: scenario, error: { status } } as never);
    const { result, rerender } = renderHook(() => useTestScenarioDetail('project-1', 'scenario-1'));
    expect(result.current.scenario).toBeUndefined();

    mockedDetailQuery.mockReturnValue({ currentData: scenario, isFetching: true } as never);
    rerender();
    expect(result.current.scenario).toBeUndefined();

    mockedDetailQuery.mockReturnValue({ currentData: scenario, isFetching: false } as never);
    rerender();
    expect(result.current.scenario).toBe(scenario);
  });

  it('refreshes persisted metadata when only full-scenario details changes', async () => {
    let response = scenario;
    mockedDetailQuery.mockImplementation(
      () =>
        ({
          data: response,
          currentData: response,
          isLoading: false,
          isFetching: false,
          error: undefined,
          refetch: vi.fn(),
        }) as never,
    );

    const { result, rerender } = renderHook(() => useTestScenarioDetail('project-1', 'scenario-1'));

    await waitFor(() => expect(result.current.scenario?.details).toBe('Original details'));

    response = { ...scenario, details: 'Updated details' };
    rerender();

    await waitFor(() => expect(result.current.scenario?.details).toBe('Updated details'));
  });

  it('refreshes a key-only response without changing the other persisted fields', async () => {
    let response = scenario;
    mockedDetailQuery.mockImplementation(
      () =>
        ({
          data: response,
          currentData: response,
          isLoading: false,
          isFetching: false,
          error: undefined,
          refetch: vi.fn(),
        }) as never,
    );

    const { result, rerender } = renderHook(() => useTestScenarioDetail('project-1', 'scenario-1'));
    await waitFor(() => expect(result.current.scenario?.scenarioKey).toBe('TMS-1'));

    response = { ...scenario, scenarioKey: 'R1' };
    rerender();

    await waitFor(() => expect(result.current.scenario?.scenarioKey).toBe('R1'));
    expect(result.current.scenario?.details).toBe('Original details');
    expect(result.current.scenario?.title).toBe('Checkout flow');

    response = { ...response, tags: [{ id: 'tag', name: 'M1', description: 'First release' }] };
    rerender();
    await waitFor(() => expect(result.current.scenario?.tags).toEqual(response.tags));
  });
});
