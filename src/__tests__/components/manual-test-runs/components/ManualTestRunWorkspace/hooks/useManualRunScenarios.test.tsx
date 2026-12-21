// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { configureStore } from '@reduxjs/toolkit';
import { act, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterAll, afterEach, expect, it, vi } from 'vitest';

import { useManualRun } from '@/components/manual-test-runs/components/ManualTestRunWorkspace/hooks/useManualRun';
import { useManualRunScenarios } from '@/components/manual-test-runs/components/ManualTestRunWorkspace/hooks/useManualRunScenarios';
import { useTagDeletion } from '@/components/test-scenarios/components/catalog/dialogs/manage-tags/hooks/useTagDeletion';
import { useTagRequest } from '@/components/test-scenarios/components/catalog/dialogs/manage-tags/hooks/useTagRequest';
import { extendedApi as api } from '@/redux/apis/extendedApi';

vi.hoisted(() => vi.stubEnv('VITE_API_URL', 'http://localhost'));
afterAll(() => vi.unstubAllEnvs());
afterEach(() => vi.restoreAllMocks());

const tag = { id: 'm', name: 'M1', description: '' };
const first = { id: '1', title: 'Guest', sourceScenarioKey: 'A', result: 'untested', tags: [tag] };
const second = { ...first, id: '2', title: 'Account', sourceScenarioKey: 'B', tags: [] };
const run = { id: 'r', projectId: 'p', status: 'in_progress', scenarios: [first, second] };

async function setup(initialRun = run) {
  const store = configureStore({
    reducer: { [api.reducerPath]: api.reducer, auth: () => ({}) },
    middleware: (defaults) => defaults().concat(api.middleware),
  });
  const fetch = vi
    .spyOn(globalThis, 'fetch')
    .mockRejectedValue(new Error('Unexpected request'))
    .mockResolvedValueOnce(Response.json(initialRun));
  const scope = { projectId: 'p', selectedRunId: 'r', listedRuns: [], onSelectRun: vi.fn() };
  const tagDialog = {
    projectId: 'p',
    checked: ['m'],
    search: '',
    setChecked: vi.fn(),
    setSearch: vi.fn(),
    refetch: vi.fn(),
  };
  const { result } = renderHook(
    () => {
      const details = useManualRun(scope);
      const scenarios = useManualRunScenarios({ ...scope, ...details });
      const { request } = useTagRequest();
      const tags = useTagDeletion({ ...tagDialog, request });
      return { ...details, ...scenarios, tags };
    },
    { wrapper: ({ children }) => <Provider store={store}>{children}</Provider> },
  );
  await waitFor(() => expect(result.current.run?.id).toBe('r'));
  return { result, fetch };
}

it('excludes a newly passed row from the next bulk request while the detail refresh is pending', async () => {
  const { result, fetch } = await setup();
  const updated = { ...run, scenarios: [{ ...first, result: 'passed' }, second] };
  const finalRun = { ...run, scenarios: [updated.scenarios[0], { ...second, result: 'failed' }] };
  const refresh = Promise.withResolvers<Response>();
  let bulkBody: unknown;
  fetch
    .mockResolvedValueOnce(Response.json(updated))
    .mockReturnValueOnce(refresh.promise)
    .mockImplementationOnce(async (request) => {
      bulkBody = await (request as Request).json();
      return Response.json(finalRun);
    })
    .mockResolvedValueOnce(Response.json(finalRun));

  act(() => result.current.scenarioFilters.setStatusFilter(['untested']));
  act(() => result.current.selectAllFilteredScenarios());
  expect(result.current.selectedCount).toBe(2);
  await act(async () => {
    await result.current.updateResult(result.current.run!.scenarios[0], 'passed');
  });
  expect(result.current.refreshing).toBe(true);
  expect(result.current.writesBlocked).toBe(false);
  expect(result.current.scenarioFilters.filteredScenarios.map(({ id }) => id)).toEqual(['2']);
  act(() => result.current.setBulkResult('failed'));
  await waitFor(() => expect(result.current.run?.scenarios[1].result).toBe('failed'));
  expect(result.current.showBulkActions).toBe(false);
  expect(bulkBody).toEqual({ scenarioIds: ['2'], result: 'failed' });
  refresh.resolve(Response.json(updated));
  await waitFor(() => expect(result.current.refreshing).toBe(false));
});

it.each(['single', 'bulk'])(
  'does not reapply a removed assignee filter after a second assignment (%s)',
  async (mode) => {
    const anna = { id: 'a', name: 'Anna', email: 'anna@example.org' };
    const assigned = { ...run, scenarios: [{ ...first, assigneeId: anna.id, assignee: anna }, second] };
    const { result, fetch } = await setup(assigned);
    const users = Promise.withResolvers<Response>();
    fetch
      .mockReturnValueOnce(users.promise)
      .mockResolvedValueOnce(
        Response.json({ ...run, scenarios: [{ ...first, assigneeId: null, assignee: null }, second] }),
      )
      .mockResolvedValueOnce(Response.json(assigned))
      .mockResolvedValueOnce(Response.json({ ...assigned, title: 'Refreshed' }));

    // Keep the detail refetch queued until both writes have been confirmed.
    act(() => result.current.loadScenarioUsers());
    act(() => result.current.scenarioFilters.setStatusFilter(['untested']));
    act(() => result.current.scenarioFilters.setAssigneeFilter(mode === 'single' ? ['a'] : ['a', 'unassigned']));
    if (mode === 'bulk') {
      act(() => result.current.scenarioFilters.setSelectedScenarioIds(['1']));
      act(() => result.current.setBulkAssignee(null));
    } else {
      act(() => void result.current.updateAssignee('1', null));
    }
    await waitFor(() => expect(result.current.run?.scenarios[0].assigneeId).toBeNull());
    const remaining = mode === 'single' ? [] : ['unassigned'];
    expect(result.current.scenarioFilters.assigneeFilter).toEqual(remaining);

    await act(async () => {
      await result.current.updateAssignee('1', anna.id);
    });
    users.resolve(Response.json([anna]));
    await waitFor(() => expect(result.current.run?.title).toBe('Refreshed'));
    expect(result.current.scenarioFilters.assigneeFilter).toEqual(remaining);
    expect(result.current.scenarioFilters.statusFilter).toEqual(['untested']);
    expect(result.current.scenarioFilters.filteredScenarios.map(({ id }) => id)).toEqual(
      mode === 'single' ? ['1', '2'] : ['2'],
    );
  },
);

it.each([false, true])(
  'keeps the restored tag after a late deletion refresh (other query pending: %s)',
  async (otherQueryPending) => {
    const { result, fetch } = await setup();
    const deletion = Promise.withResolvers<Response>();
    const restoration = Promise.withResolvers<Response>();
    const users = Promise.withResolvers<Response>();
    fetch
      .mockResolvedValueOnce(Response.json({ affectedCount: 1, revision: '1' }))
      .mockResolvedValueOnce(Response.json({ operationId: 'd' }))
      .mockReturnValueOnce(deletion.promise);
    if (otherQueryPending) fetch.mockReturnValueOnce(users.promise);
    fetch.mockResolvedValueOnce(Response.json({})).mockReturnValueOnce(restoration.promise);
    act(() => result.current.scenarioFilters.setTagFilter(['m']));
    act(() => result.current.tags.startDeletion([{ ...tag, usageCount: 1 }]));
    await waitFor(() => expect(result.current.tags.confirmation?.impact).toBeDefined());
    await act(() => result.current.tags.confirmDeletion());
    expect(result.current.scenarioFilters.tagFilter).toEqual([]);
    await waitFor(() => expect(result.current.refreshing).toBe(true));
    if (otherQueryPending) act(() => result.current.loadScenarioUsers());
    act(() => result.current.tags.undoDeletion());
    await waitFor(() => expect(result.current.scenarioFilters.tagFilter).toEqual(['m']));

    deletion.resolve(Response.json({ ...run, scenarios: [{ ...first, tags: [] }, second] }));
    await waitFor(() => expect(result.current.run?.scenarios[0].tags).toEqual([]));
    if (otherQueryPending) users.resolve(Response.json([]));
    await waitFor(() => expect(result.current.refreshing).toBe(true));
    restoration.resolve(Response.json(run));
    await waitFor(() => expect(result.current.run?.scenarios[0].tags).toEqual([tag]));
    expect(result.current.scenarioFilters.tagFilter).toEqual(['m']);
    expect(result.current.scenarioFilters.filteredScenarios.map(({ id }) => id)).toEqual(['1']);

    // A later edit can still permanently remove the last occurrence in this run.
    fetch.mockResolvedValueOnce(Response.json({ ...run, scenarios: [second] }));
    act(() => result.current.retryLoad());
    await waitFor(() => expect(result.current.run?.scenarios).toHaveLength(1));
    fetch.mockResolvedValueOnce(Response.json(run));
    act(() => result.current.retryLoad());
    await waitFor(() => expect(result.current.run?.scenarios).toHaveLength(2));
    expect(result.current.scenarioFilters.tagFilter).toEqual([]);
  },
);
