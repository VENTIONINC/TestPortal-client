// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, MemoryRouter, RouterProvider, useNavigate } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TestScenarioDetailContainer } from '@/components/test-scenarios/containers/TestScenarioDetailContainer';
import { NewManualTestRunPage } from '@/pages/ManualTestRuns/NewManualTestRunPage';
import { ChakraProvider, toaster } from '@/components/ui';
import { useTestScenarioContextMenu } from '@/components/test-scenarios/hooks/useTestScenarioContextMenu';
import { useGetApiV2TestScenariosByScenarioIdQuery } from '@/redux/apis/generatedApi';
import {
  useDeleteApiV2TestSuitesBySuiteIdMembersMutation,
  useGetApiV2TestScenarioFoldersQuery,
  useGetApiV2TestSuitesQuery,
} from '@/redux/apis/extendedApi';

const loadRuns = () => ({ unwrap: async () => ({ runs: [], totalPages: 1 }) });
const navigate = vi.fn();
const refetchScenario = vi.fn();
const refetchSuites = vi.fn();
const contextMenu = vi.fn();
const removeMembers = vi.fn();

const persistedScenario = {
  id: 'scenario-1',
  projectId: 'project-1',
  folderId: 'nested-folder',
  createdById: 'user-1',
  revision: 1,
  createdBy: { id: 'user-1', name: 'Creator', email: 'creator@example.test' },
  updatedBy: null,
  suites: [{ id: 'suite-1', name: 'Smoke' }],
  scenarioKey: 'AUTH-1',
  title: 'Checkout flow',
  contentMd: '# Checkout flow',
  details: 'Scenario details',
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
const nestedFolders = [
  {
    id: 'parent',
    projectId: 'project-1',
    parentId: null,
    name: 'Checkout',
    description: null,
    position: 0,
    createdAt: '',
    updatedAt: '',
    scenarioCount: 0,
    _count: { scenarios: 0 },
    children: [
      {
        id: 'nested-folder',
        projectId: 'project-1',
        parentId: 'parent',
        name: 'Payments',
        description: null,
        position: 0,
        createdAt: '',
        updatedAt: '',
        scenarioCount: 0,
        _count: { scenarios: 0 },
        children: [],
      },
    ],
  },
];

vi.mock('@/components/test-scenarios/components/ScenarioCardTags', () => ({
  SavedScenarioCardTags: ({ tags }: { tags: { name: string }[] }) => (
    <div>Tags {tags.map((tag) => tag.name).join(', ')}</div>
  ),
}));
vi.mock('@/redux/slices/projects', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/redux/slices/projects')>()),
  useSelectedProjectId: () => 'project-1',
}));
vi.mock('@/pages/TestScenarios/TestScenariosPage', () => ({ TestScenariosPage: () => null }));
vi.mock('@/pages/TestScenarios/TestScenarioDetailPage', () => ({ TestScenarioDetailPage: () => null }));
vi.mock('@/components/manual-test-runs/components/ManualRunDetailsDialog', () => ({
  ManualRunDetailsDialog: ({ onClose }: { onClose: () => void }) => <button onClick={onClose}>Cancel</button>,
}));
vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();
  return { ...actual, useNavigate: vi.fn(() => navigate) };
});
vi.mock('@/components/test-scenarios/hooks/useTestScenarioContextMenu', () => ({
  useTestScenarioContextMenu: vi.fn(),
}));
vi.mock('@/redux/apis/generatedApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/redux/apis/generatedApi')>();
  return { ...actual, useGetApiV2TestScenariosByScenarioIdQuery: vi.fn() };
});
vi.mock('@/redux/apis/extendedApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/redux/apis/extendedApi')>();
  return {
    ...actual,
    useLazyGetApiV2ManualTestRunsQuery: () => [loadRuns],
    usePostApiV2ManualTestRunsMutation: () => [vi.fn(), { isLoading: false }],
    useGetApiV2TestScenarioFoldersQuery: vi.fn(),
    useGetApiV2TestSuitesQuery: vi.fn(),
    useDeleteApiV2TestSuitesBySuiteIdMembersMutation: vi.fn(),
  };
});
vi.mock('@/components/test-scenarios/components/SuitePicker', () => ({
  SuitePicker: ({
    selectedIds,
    onComplete,
  }: {
    selectedIds: string[];
    onComplete: (report: unknown, ids: string[]) => void;
  }) => (
    <button
      onClick={() =>
        onComplete({ succeededIds: selectedIds, failedIds: [], uncertainIds: [], unattemptedIds: [] }, selectedIds)
      }
    >
      Add to suite
    </button>
  ),
}));

const mockedGetScenario = vi.mocked(useGetApiV2TestScenariosByScenarioIdQuery);
const mockedFolders = vi.mocked(useGetApiV2TestScenarioFoldersQuery);
const mockedSuites = vi.mocked(useGetApiV2TestSuitesQuery);
const mockedRemove = vi.mocked(useDeleteApiV2TestSuitesBySuiteIdMembersMutation);
const mockedContextMenu = vi.mocked(useTestScenarioContextMenu);
const renderContainer = (projectId = 'project-1', scenarioId = 'scenario-1', entry = '/') =>
  render(
    <ChakraProvider>
      <MemoryRouter initialEntries={[entry]}>
        <TestScenarioDetailContainer projectId={projectId} scenarioId={scenarioId} />
      </MemoryRouter>
    </ChakraProvider>,
  );

describe('TestScenarioDetailContainer', () => {
  beforeEach(() => {
    vi.mocked(useNavigate).mockReturnValue(navigate);
    navigate.mockReset();
    refetchScenario.mockReset();
    refetchSuites.mockReset();
    contextMenu.mockReset();
    removeMembers.mockReset();
    mockedContextMenu.mockReturnValue(contextMenu);
    mockedGetScenario.mockReturnValue({
      data: persistedScenario,
      currentData: persistedScenario,
      isLoading: false,
      isFetching: false,
      error: undefined,
      refetch: refetchScenario,
    } as never);
    mockedFolders.mockReturnValue({
      currentData: nestedFolders,
      isLoading: false,
      isFetching: false,
      isError: false,
    } as never);
    mockedSuites.mockReturnValue({
      currentData: [],
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: refetchSuites,
    } as never);
    mockedRemove.mockReturnValue([removeMembers, { isLoading: false }] as never);
    vi.spyOn(toaster, 'create').mockClear();
  });

  it('opens setup by keyboard for the displayed scenario only', async () => {
    const user = userEvent.setup();
    renderContainer();
    const run = screen.getByRole('button', { name: 'Run selected' });
    expect(run).not.toHaveFocus();
    run.focus();
    await user.keyboard('{Enter}');
    expect(navigate).toHaveBeenCalledWith('/manual-test-runs/new', {
      state: {
        scenarioIds: ['scenario-1'],
        detailOrigin: { locationKey: 'default', projectId: 'project-1', scenarioId: 'scenario-1', search: '' },
      },
    });
  });

  it.each([403, 404])('hides the action when details return %s', (status) => {
    mockedGetScenario.mockReturnValue({ error: { status } } as never);
    renderContainer();
    expect(screen.queryByRole('button', { name: 'Run selected' })).not.toBeInTheDocument();
  });

  it('keeps Run selected hidden after 403 until a retry succeeds', () => {
    const view = renderContainer();
    expect(screen.getByRole('button', { name: 'Run selected' })).toBeEnabled();
    const refresh = (error?: { status: number | string }, isFetching = false) => {
      mockedGetScenario.mockReturnValue({
        currentData: persistedScenario,
        data: persistedScenario,
        error,
        isFetching,
      } as never);
      view.rerender(
        <ChakraProvider>
          <MemoryRouter>
            <TestScenarioDetailContainer projectId="project-1" scenarioId="scenario-1" />
          </MemoryRouter>
        </ChakraProvider>,
      );
    };
    refresh({ status: 403 });
    expect(screen.queryByRole('button', { name: 'Run selected' })).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    refresh({ status: 'FETCH_ERROR' });
    expect(screen.queryByRole('button', { name: 'Run selected' })).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    refresh(undefined, true);
    expect(screen.queryByRole('button', { name: 'Run selected' })).not.toBeInTheDocument();
    refresh();
    expect(screen.getByRole('button', { name: 'Run selected' })).toBeEnabled();
  });

  it('restores focus after Cancel and browser Back without duplicating history', async () => {
    const actual = await vi.importActual<typeof import('react-router')>('react-router');
    vi.mocked(useNavigate).mockImplementation(actual.useNavigate);
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [
        { path: '/test-management', element: <div>Catalog</div> },
        {
          path: '/test-scenarios/:id',
          element: <TestScenarioDetailContainer projectId="project-1" scenarioId="scenario-1" />,
        },
        { path: '/manual-test-runs/new', element: <NewManualTestRunPage /> },
      ],
      { initialEntries: ['/test-management', '/test-scenarios/scenario-1'] },
    );
    render(
      <ChakraProvider>
        <RouterProvider router={router} />
      </ChakraProvider>,
    );
    for (const action of ['cancel', 'back']) {
      screen.getByRole('button', { name: 'Run selected' }).focus();
      await user.keyboard('{Enter}');
      const cancel = await screen.findByRole('button', { name: 'Cancel' });
      mockedGetScenario.mockReturnValue({ isLoading: true } as never);
      if (action === 'cancel') await user.click(cancel);
      else await act(() => router.navigate(-1));
      await screen.findByText('Loading Test Scenario...');
      mockedGetScenario.mockReturnValue({ currentData: persistedScenario } as never);
      await act(() => router.revalidate());
      expect(await screen.findByRole('button', { name: 'Run selected' })).toHaveFocus();
    }
    await act(() => router.navigate(-1));
    expect(router.state.location.pathname).toBe('/test-management');
  });

  it('does not launch a stale scenario while the next one loads', () => {
    const view = renderContainer();
    expect(screen.getByRole('button', { name: 'Run selected' })).toBeEnabled();
    mockedGetScenario.mockReturnValue({ data: persistedScenario, isFetching: true } as never);
    view.rerender(
      <ChakraProvider>
        <MemoryRouter>
          <TestScenarioDetailContainer projectId="project-1" scenarioId="scenario-2" />
        </MemoryRouter>
      </ChakraProvider>,
    );
    expect(screen.queryByRole('button', { name: 'Run selected' })).not.toBeInTheDocument();
  });

  it.each(['folder', 'suite'])('keeps %s context separate from the run selection', async (kind) => {
    const search = '?originProject=project-1&originKind=' + kind + '&originId=source';
    renderContainer('project-1', 'scenario-1', '/' + search);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Run selected' }));
    expect(navigate).toHaveBeenCalledWith('/manual-test-runs/new', {
      state: {
        scenarioIds: ['scenario-1'],
        detailOrigin: { locationKey: 'default', projectId: 'project-1', scenarioId: 'scenario-1', search },
      },
    });
  });

  it('preserves suite origin when opening the editor', async () => {
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=suite&originId=suite-1');
    await userEvent.setup().click(screen.getByRole('button', { name: 'Edit' }));
    expect(navigate).toHaveBeenCalledWith(
      '/test-scenarios/scenario-1/edit?originProject=project-1&originKind=suite&originId=suite-1',
    );
  });

  it('returns to the current scenario folder after it changes', () => {
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=folder&originId=parent');
    expect(screen.getByRole('link', { name: 'Back to Payments' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1&folderId=nested-folder',
    );
    expect(screen.getByRole('link', { name: 'Scenarios' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1',
    );
  });
  it('uses the saved folder when the originating folder has been removed', () => {
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=folder&originId=removed');
    expect(screen.getByRole('link', { name: 'Back to Payments' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1&folderId=nested-folder',
    );
  });
  it('does not show a save confirmation for old saved links', () => {
    renderContainer('project-1', 'scenario-1', '/?saved=1');
    expect(screen.queryByText('Changes saved.')).not.toBeInTheDocument();
  });
  it('returns to the originating suite', () => {
    mockedSuites.mockReturnValue({
      currentData: [{ id: 'suite-1', name: 'Smoke' }],
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: refetchSuites,
    } as never);
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=suite&originId=suite-1');
    expect(screen.getByRole('link', { name: 'Back to Smoke' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1&tab=suites&suiteId=suite-1',
    );
  });
  it('uses the saved folder for an all-scenarios origin', () => {
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=all');
    expect(screen.getByRole('link', { name: 'Back to Payments' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1&folderId=nested-folder',
    );
  });
  it('uses the saved folder for an unfiled origin', () => {
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=unfiled');
    expect(screen.getByRole('link', { name: 'Back to Payments' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1&folderId=nested-folder',
    );
  });
  it('uses the saved folder for a cross-project origin', () => {
    renderContainer('project-1', 'scenario-1', '/?originProject=other&originKind=folder&originId=parent');
    expect(screen.getByRole('link', { name: 'Back to Payments' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1&folderId=nested-folder',
    );
  });
  it('uses the saved folder for a direct link', () => {
    renderContainer();
    expect(screen.getByRole('link', { name: 'Back to Payments' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1&folderId=nested-folder',
    );
  });

  it('resolves nested folder labels and return paths within the selected project', () => {
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=folder&originId=nested-folder');
    expect(mockedGetScenario).toHaveBeenCalledWith({ scenarioId: 'scenario-1', projectId: 'project-1' });
    expect(mockedFolders).toHaveBeenCalledWith({ projectId: 'project-1' });
    expect(screen.getByRole('link', { name: 'Back to Payments' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1&folderId=nested-folder',
    );
    expect(screen.getByTestId('scenario-detail-sidebar')).toHaveTextContent('Payments');
  });

  it('returns unfiled scenarios to the No folder scope', () => {
    mockedGetScenario.mockReturnValue({
      data: { ...persistedScenario, folderId: null },
      currentData: { ...persistedScenario, folderId: null },
      isLoading: false,
      isFetching: false,
      error: undefined,
      refetch: refetchScenario,
    } as never);
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=unfiled');
    expect(screen.getByRole('link', { name: 'Back to No folder' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1&folderId=unfiled',
    );
  });

  it('falls back to all scenarios when a saved folder no longer exists', () => {
    mockedFolders.mockReturnValue({ currentData: [], isLoading: false, isFetching: false, isError: false } as never);
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=folder&originId=nested-folder');
    expect(screen.getByRole('link', { name: 'Back to All scenarios' })).toHaveAttribute(
      'href',
      '/test-management?projectId=project-1',
    );
  });

  it('opens the existing editor without exposing a direct start or run history', async () => {
    const user = userEvent.setup();
    renderContainer();
    expect(screen.queryByRole('button', { name: 'Start manual run' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Run history' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    expect(navigate).toHaveBeenCalledWith('/test-scenarios/scenario-1/edit');
    await user.click(screen.getByRole('button', { name: 'Actions for Checkout flow' }));
    expect(mockedContextMenu).toHaveBeenCalledWith(
      'project-1',
      undefined,
      false,
      expect.any(Function),
      expect.any(Function),
    );
    expect(contextMenu).toHaveBeenCalledWith(expect.anything(), persistedScenario);
  });

  it('opens a clone draft with its source and origin', () => {
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=suite&originId=suite-1');
    const clone = mockedContextMenu.mock.calls.at(-1)?.[3];
    clone?.({ id: 'scenario-1', title: 'Checkout flow' });
    expect(navigate).toHaveBeenCalledWith(
      '/test-scenarios/new?clone=scenario-1&originProject=project-1&originKind=suite&originId=suite-1',
    );
  });
  it('returns to the suite list after deleting from a suite', () => {
    mockedSuites.mockReturnValue({
      currentData: [{ id: 'suite-1', name: 'Smoke' }],
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: refetchSuites,
    } as never);
    renderContainer('project-1', 'scenario-1', '/?originProject=project-1&originKind=suite&originId=suite-1');
    mockedContextMenu.mock.calls.at(-1)?.[4]?.('scenario-1');
    expect(navigate).toHaveBeenCalledWith('/test-management?projectId=project-1&tab=suites');
  });

  it('shows confirmed suite membership and refreshes it after a successful add', async () => {
    const user = userEvent.setup();
    renderContainer();
    expect(screen.getByText('Smoke')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add to suite' }));
    await waitFor(() => expect(refetchScenario).toHaveBeenCalled());
    expect(refetchSuites).toHaveBeenCalled();
  });

  it('preserves membership on failed removal and reports the failure', async () => {
    const user = userEvent.setup();
    removeMembers.mockReturnValue({
      unwrap: () => Promise.reject({ status: 400, data: { message: 'Service unavailable' } }),
    });
    renderContainer();
    await user.click(screen.getByRole('button', { name: 'Remove Smoke suite' }));
    await waitFor(() => expect(screen.getByText(/Service unavailable/)).toBeInTheDocument());
    expect(screen.getByText('Smoke')).toBeInTheDocument();
    expect(removeMembers).toHaveBeenCalledWith({
      suiteId: 'suite-1',
      body: { projectId: 'project-1', scenarioIds: ['scenario-1'] },
    });
  });
  it('refreshes membership when a server error leaves removal uncertain', async () => {
    removeMembers.mockReturnValue({ unwrap: () => Promise.reject({ status: 500 }) });
    renderContainer();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Remove Smoke suite' }));
    expect(await screen.findByText(/removal outcome is unknown/i)).toBeInTheDocument();
    expect(refetchScenario).toHaveBeenCalled();
    expect(refetchSuites).toHaveBeenCalled();
  });

  it('updates membership after a successful removal', async () => {
    const user = userEvent.setup();
    removeMembers.mockReturnValue({ unwrap: () => Promise.resolve([]) });
    renderContainer();
    await user.click(screen.getByRole('button', { name: 'Remove Smoke suite' }));
    await waitFor(() => expect(refetchScenario).toHaveBeenCalled());
    expect(toaster.create).toHaveBeenCalledWith({ title: 'Removed from suite.', type: 'success' });
  });

  it('uses the new project scope after a project switch', () => {
    renderContainer('project-2', 'scenario-2');
    expect(mockedGetScenario).toHaveBeenCalledWith({ scenarioId: 'scenario-2', projectId: 'project-2' });
    expect(mockedFolders).toHaveBeenCalledWith({ projectId: 'project-2' });
  });
});
