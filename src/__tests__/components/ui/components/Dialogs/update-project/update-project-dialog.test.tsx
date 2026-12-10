// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { UpdateProjectDialog } from '@/components/ui/components/Dialogs/update-project/update-project-dialog';
import { generatedApi, type Project, type UpdateProjectRequest } from '@/redux/apis/generatedApi';
import { store } from '@/redux/store';

const project: Project = {
  id: 'project-1',
  name: 'Checkout',
  scenarioKeyPrefix: 'TMS',
  description: null,
  categoryWeights: { bug: 100, infra: 100, script: 100, performance: 100, other: 100 },
  isActive: true,
  ownerId: 'owner-1',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};
const closeDialog = vi.fn();
const writes: UpdateProjectRequest[] = [];
const cacheProjects = (scenarioKeyPrefix: string) =>
  store.dispatch(
    generatedApi.util.upsertQueryEntries([
      { endpointName: 'getApiV2Projects', arg: undefined, value: [{ ...project, scenarioKeyPrefix }] },
    ]),
  );

const renderDialog = () =>
  render(
    <Provider store={store}>
      <ChakraProvider>
        <UpdateProjectDialog projectId="project-1" closeDialog={closeDialog} closeAllDialogs={vi.fn()} />
      </ChakraProvider>
    </Provider>,
  );

const prefixInput = () => screen.getByRole('textbox', { name: /scenario key prefix/i });
const saveButton = () => screen.getByRole('button', { name: 'Update Project' });
const changePrefix = (value: string) => fireEvent.change(prefixInput(), { target: { value } });

describe('UpdateProjectDialog', () => {
  let releaseListRefresh: () => void;

  beforeEach(() => {
    closeDialog.mockReset();
    writes.length = 0;
    cacheProjects('TMS');
    const listRefresh = new Promise<void>((resolve) => {
      releaseListRefresh = resolve;
    });
    let savedProject = { ...project };
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const request = input as Request;
      if (request.method === 'PUT') {
        const update: UpdateProjectRequest = await request.json();
        writes.push(update);
        savedProject = { ...savedProject, ...update };
        return Response.json(savedProject);
      }
      await listRefresh;
      return Response.json([savedProject]);
    });
  });

  afterEach(async () => {
    cleanup();
    releaseListRefresh();
    await Promise.all(store.dispatch(generatedApi.util.getRunningQueriesThunk()));
    store.dispatch(generatedApi.util.resetApiState());
    vi.restoreAllMocks();
  });

  it.each([
    ['APP', 'APP'],
    ['qab', 'QAB'],
    ['qAb', 'QAB'],
  ])('previews and saves %s as %s, then loads the saved prefix on reopening', async (input, canonical) => {
    const view = renderDialog();
    expect(prefixInput()).toHaveValue('TMS');
    changePrefix(input);
    expect(prefixInput()).toHaveAccessibleDescription(`Use exactly 3 letters from A to Z. Example: ${canonical}-1`);
    await userEvent.click(saveButton());
    await waitFor(() => expect(closeDialog).toHaveBeenCalledOnce());
    expect(writes).toEqual([{ scenarioKeyPrefix: canonical }]);

    view.unmount();
    renderDialog();
    expect(prefixInput()).toHaveValue(canonical);
  });

  it('retains invalid drafts, hides the example and allows correction or cancellation', async () => {
    const view = renderDialog();
    for (const invalid of ['QA', 'QAbc', '', 'A', 'ABCDE', 'QA1', 'QA-', ' QA', 'QA ', 'ßaa']) {
      changePrefix(invalid);
      expect(await screen.findByText(/exactly 3 letters from A to Z/i)).toBeInTheDocument();
      expect(prefixInput()).toHaveValue(invalid);
      expect(saveButton()).toBeDisabled();
      expect(screen.queryByText(/example.*-1/i)).not.toBeInTheDocument();
    }
    changePrefix('qAb');
    await waitFor(() => expect(saveButton()).toBeEnabled());
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(closeDialog).toHaveBeenCalledOnce();
    expect(writes).toHaveLength(0);

    view.unmount();
    renderDialog();
    expect(prefixInput()).toHaveValue('TMS');
  });

  it('omits the untouched prefix when renaming from a stale dialog', async () => {
    renderDialog();
    act(() => {
      cacheProjects('NEW');
    });
    fireEvent.change(screen.getByRole('textbox', { name: /project name/i }), { target: { value: 'Renamed' } });
    await userEvent.click(saveButton());
    await waitFor(() => expect(closeDialog).toHaveBeenCalledOnce());
    expect(writes).toEqual([{ name: 'Renamed' }]);
  });

  it('sends the complete weights object with an edited description when both change', async () => {
    renderDialog();
    fireEvent.change(screen.getByRole('spinbutton', { name: /bug weight/i }), { target: { value: '0' } });
    fireEvent.change(screen.getByRole('textbox', { name: /description/i }), { target: { value: 'Sandbox' } });
    await userEvent.click(saveButton());
    await waitFor(() => expect(closeDialog).toHaveBeenCalledOnce());
    expect(writes).toEqual([
      { description: 'Sandbox', categoryWeights: { bug: 0, infra: 100, script: 100, performance: 100, other: 100 } },
    ]);
  });
});
