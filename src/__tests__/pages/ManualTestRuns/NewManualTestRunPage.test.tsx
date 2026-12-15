// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const createRun = vi.fn();
const navigate = vi.fn();
const loadRuns = vi.fn();
const detailOrigin = {
  locationKey: 'details',
  projectId: 'project-1',
  scenarioId: 'scenario-1',
  search: '?originProject=project-1&originKind=all',
};
let entry: unknown;
const expectNoPendingFocus = () => {
  const { locationKey, projectId, scenarioId } = detailOrigin;
  const button = screen.getByRole<HTMLButtonElement>('button', { name: 'Run selected' });
  restoreRunButtonFocus(locationKey, projectId, scenarioId, button);
  expect(button).not.toHaveFocus();
};
let projectId = 'project-1';
vi.mock('react-router', () => ({
  useLocation: () => ({ state: entry }),
  useNavigate: () => navigate,
}));
vi.mock('@/redux/slices/projects', () => ({ useSelectedProjectId: () => projectId }));
vi.mock('@/redux/apis/extendedApi', () => ({
  useGetApiV2ManualTestRunsQuery: () => ({ currentData: { runs: [] } }),
  useLazyGetApiV2ManualTestRunsQuery: () => [loadRuns],
  useGetApiV2TestSuitesQuery: () => ({ currentData: [] }),
  usePostApiV2ManualTestRunsMutation: () => [createRun, { isLoading: false }],
}));
vi.mock('@/pages/TestScenarios/TestScenarioDetailPage', () => ({
  TestScenarioDetailPage: ({ origin }: { origin: typeof detailOrigin }) => (
    <div>
      Details {origin.scenarioId}
      {origin.search}
    </div>
  ),
}));
vi.mock('@/pages/TestScenarios/TestScenariosPage', () => ({
  TestScenariosPage: ({ initialTab }: { initialTab: string }) => <div>Tab {initialTab}</div>,
}));
vi.mock('@/components/manual-test-runs/components/ManualRunDetailsDialog', () => ({
  normalizeEnvironment: (items: unknown) => items,
  ManualRunDetailsDialog: ({
    onClose,
    selectedIds,
    onSelectionChange,
    onSubmit,
    error,
    sourceRunTitle,
    environment,
  }: {
    onClose: () => void;
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
    onSubmit: () => void;
    error: string;
    sourceRunTitle?: string;
    environment: { name: string; value: string }[];
  }) => (
    <>
      <div>Selected {selectedIds.join(',')}</div>
      <button onClick={() => onSelectionChange(['scenario-2'])}>Change selection</button>
      <button onClick={onClose}>Cancel</button>
      <button onClick={onSubmit}>Start</button>
      <div role="alert">{error}</div>
      <div>{sourceRunTitle}</div>
      <div>{environment.map((item) => `${item.name}: ${item.value}`).join(', ')}</div>
    </>
  ),
}));

import { restoreRunButtonFocus } from '@/components/test-scenarios/manualRunFocus';
import { NewManualTestRunPage } from '@/pages/ManualTestRuns/NewManualTestRunPage';

describe('manual run creation', () => {
  beforeEach(() => {
    entry = { scenarioIds: ['scenario-1'], detailOrigin };
    createRun.mockReset();
    navigate.mockReset();
    loadRuns.mockReset().mockReturnValue({ unwrap: () => Promise.resolve({ runs: [], totalPages: 1 }) });
    projectId = 'project-1';
  });
  it('keeps the original suite scenario behind the dialog when the draft selection changes', () => {
    const search = '?originProject=project-1&originKind=suite&originId=suite-1';
    entry = { scenarioIds: ['scenario-1'], detailOrigin: { ...detailOrigin, search } };
    render(<NewManualTestRunPage />);
    fireEvent.click(screen.getByText('Change selection'));
    expect(screen.getByText('Selected scenario-2')).toBeInTheDocument();
    expect(screen.getByText('Details scenario-1' + search)).toBeInTheDocument();
    expect(screen.queryByText('Tab scenarios')).not.toBeInTheDocument();
  });

  it('allows the tester to change the initial single selection before starting', async () => {
    createRun.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'run-2' }) });
    render(<NewManualTestRunPage />);
    expect(screen.getByText('Selected scenario-1')).toBeInTheDocument();
    expect(createRun).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Change selection'));
    fireEvent.click(screen.getByText('Start'));
    await act(async () => {});
    expect(createRun.mock.calls[0][0].manualTestRunCreateRequest.scenarioIds).toEqual(['scenario-2']);
  });

  it.each([
    [{ scenarioIds: ['scenario-1'] }, '/test-management', undefined],
    [{ suiteId: 'suite-1' }, '/test-management', { testManagementTab: 'suites' }],
    [null, '/manual-test-runs', undefined],
  ] as const)('keeps the existing close destination for %j', (state, destination, expectedState) => {
    entry = state;
    render(<NewManualTestRunPage />);
    expect(
      screen.getByText('Tab ' + (state && 'suiteId' in state ? 'suites' : state ? 'scenarios' : 'manual-runs')),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByText('Cancel'));
    expect(navigate).toHaveBeenCalledWith(destination, { state: expectedState });
  });

  it('cancels to the original scenario even after editing the selection', () => {
    render(<NewManualTestRunPage />);
    fireEvent.click(screen.getByText('Change selection'));
    fireEvent.click(screen.getByText('Cancel'));
    expect(createRun).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(-1);
  });

  it('discards the previous selection when reopening a details draft in another project', async () => {
    const page = render(<NewManualTestRunPage />);
    fireEvent.click(screen.getByText('Cancel'));
    page.unmount();

    projectId = 'project-2';
    render(<NewManualTestRunPage />);
    expect(screen.getByText('Selected')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Start'));
    expect(createRun).not.toHaveBeenCalled();

    createRun.mockReturnValue({ unwrap: async () => ({ id: 'run-2' }) });
    fireEvent.click(screen.getByText('Change selection'));
    await act(async () => {
      fireEvent.click(screen.getByText('Start'));
    });
    expect(createRun).toHaveBeenCalledTimes(1);
    expect(createRun.mock.calls[0][0]).toMatchObject({
      projectId: 'project-2',
      manualTestRunCreateRequest: { scenarioIds: ['scenario-2'] },
    });
  });

  it('ignores a return target belonging to another project', () => {
    entry = { scenarioIds: ['scenario-1'], detailOrigin: { ...detailOrigin, projectId: 'other' } };
    render(<NewManualTestRunPage />);
    expect(screen.queryByText(/^Details /)).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Cancel'));
    expect(navigate).toHaveBeenCalledWith('/test-management', { state: undefined });
  });

  it('prefills from the most recently created run even when it is on a later history page', async () => {
    loadRuns.mockImplementation(({ page }: { page: number }) => ({
      unwrap: () =>
        Promise.resolve(
          page === 1
            ? {
                totalPages: 2,
                runs: [
                  {
                    title: 'Older edited run',
                    startedAt: '2026-01-01T00:00:00Z',
                    environmentProperties: [{ name: 'Browser', value: 'Old' }],
                  },
                ],
              }
            : {
                totalPages: 2,
                runs: [
                  {
                    title: 'Newest run',
                    startedAt: '2026-02-01T00:00:00Z',
                    environmentProperties: [{ name: 'Browser', value: 'New' }],
                  },
                ],
              },
        ),
    }));
    render(<NewManualTestRunPage />);
    expect(await screen.findByText('Newest run')).toBeInTheDocument();
    expect(screen.getByText('Browser: New')).toBeInTheDocument();
  });
  it('warns that a run may have been created after a lost response', async () => {
    createRun.mockReturnValue({ unwrap: () => Promise.reject({ status: 'FETCH_ERROR' }) });
    render(<NewManualTestRunPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(await screen.findByText(/A run may have been created/)).toBeInTheDocument();
    expect(createRun).toHaveBeenCalledTimes(1);
  });
  it('does not navigate when the project changes before creation completes', async () => {
    let resolve!: (value: { id: string }) => void;
    createRun.mockReturnValue({
      unwrap: () =>
        new Promise((done) => {
          resolve = done;
        }),
    });
    const view = render(<NewManualTestRunPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    projectId = 'project-2';
    view.rerender(<NewManualTestRunPage />);
    projectId = 'project-1';
    view.rerender(<NewManualTestRunPage />);
    await act(async () => resolve({ id: 'run-1' }));
    expect(navigate).not.toHaveBeenCalledWith(expect.stringContaining('run-1'), expect.anything());
  });
  it('closes the project-scoped draft when the selected project changes', () => {
    const view = render(<NewManualTestRunPage />);
    projectId = 'project-2';
    view.rerender(<NewManualTestRunPage />);
    expect(screen.queryByRole('button', { name: 'Start' })).not.toBeInTheDocument();
    expect(navigate).toHaveBeenCalledWith('/manual-test-runs', { replace: true });
    expect(createRun).not.toHaveBeenCalled();
    view.rerender(<button>Run selected</button>);
    expectNoPendingFocus();
  });
  it('does not navigate when the form has been closed before creation completes', async () => {
    let resolve!: (value: { id: string }) => void;
    createRun.mockReturnValue({
      unwrap: () =>
        new Promise((done) => {
          resolve = done;
        }),
    });
    const view = render(<NewManualTestRunPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    view.unmount();
    await act(async () => resolve({ id: 'run-1' }));
    expect(navigate).not.toHaveBeenCalled();
  });
  it('opens the run after a successful response in the original scope', async () => {
    createRun.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'run-1' }) });
    const view = render(<NewManualTestRunPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    await act(async () => {});
    expect(createRun.mock.calls[0][0].manualTestRunCreateRequest.scenarioIds).toEqual(['scenario-1']);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate.mock.calls[0][0]).toContain('run-1');
    view.rerender(<button>Run selected</button>);
    expectNoPendingFocus();
  });
  it('does not submit twice while the first creation is pending', () => {
    createRun.mockReturnValue({ unwrap: () => new Promise(() => {}) });
    render(<NewManualTestRunPage />);
    const start = screen.getByRole('button', { name: 'Start' });
    fireEvent.click(start);
    fireEvent.click(start);
    expect(createRun).toHaveBeenCalledTimes(1);
  });
});
