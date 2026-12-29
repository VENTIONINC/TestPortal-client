// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0
import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { ManageScenariosDialog } from '@/components/manual-test-runs/components/ManageScenariosDialog/ManageScenariosDialog';
import { SelectScenariosDialog } from '@/components/manual-test-runs/components/ManageScenariosDialog/SelectScenariosDialog';
import type { ExistingRunScenario } from '@/components/manual-test-runs/components/ManageScenariosDialog/ScenarioSelectionTable';
import type { GetApiV2TestScenariosApiArg, ManualTestRunRead } from '@/redux/apis/generatedApi';
import { useManageScenarioFilters } from '@/components/manual-test-runs/components/ManageScenariosDialog/hooks/useManageScenarioFilters';

const scenariosData = {
  scenarios: [
    { id: 'a', scenarioKey: 'A-1', title: 'Existing', folderName: null, priority: 'high' },
    { id: 'b', scenarioKey: 'B-1', title: 'New', folderName: null, priority: 'low' },
  ],
  total: 2,
  totalPages: 1,
};
const suitesData = [
  { id: 'one', name: 'Smoke', members: [{ testScenarioId: 'a' }] },
  { id: 'two', name: 'Regression', members: [{ testScenarioId: 'a' }, { testScenarioId: 'b' }] },
];
const nestedProject = 'nested-project';
const nestedScenarios = Array.from({ length: 101 }, (_, index) => ({
  id: `nested-${index + 1}`,
  scenarioKey: `N-${index + 1}`,
  title: index === 100 ? 'Final scenario' : `Nested scenario ${index + 1}`,
  folderName: 'Child folder',
  priority: 'low',
}));
const nestedFolders = [
  {
    id: 'parent',
    name: 'Parent folder',
    scenarioCount: 0,
    children: [{ id: 'child', name: 'Child folder', scenarioCount: nestedScenarios.length }],
  },
];

const getScenarios = vi.fn(
  ({ projectId, folderId, includeDescendants, search, page = 1, limit = 100 }: GetApiV2TestScenariosApiArg) => {
    if (projectId !== nestedProject) return { currentData: scenariosData };

    const matchesFolder = !folderId || folderId === 'child' || (folderId === 'parent' && includeDescendants);
    const matches = matchesFolder
      ? nestedScenarios.filter((scenario) => scenario.title.toLowerCase().includes(search?.toLowerCase() ?? ''))
      : [];
    return {
      currentData: {
        scenarios: matches.slice((page - 1) * limit, page * limit),
        total: matches.length,
        totalPages: Math.ceil(matches.length / limit),
      },
    };
  },
);
const loadScenarios = vi.fn();
const saveDetails = vi.fn();

beforeEach(() => {
  // user-event installs a getter; Chakra's focus tracker also wraps this method.
  userEvent.setup();
  Object.defineProperty(HTMLElement.prototype, 'focus', {
    configurable: true,
    writable: true,
    value: HTMLElement.prototype.focus,
  });
});

vi.mock('@/redux/apis/generatedApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/redux/apis/generatedApi')>()),
  useGetApiV2TestScenariosQuery: (args: GetApiV2TestScenariosApiArg) => getScenarios(args),
  useLazyGetApiV2TestScenariosQuery: () => [loadScenarios],
  useGetApiV2TestScenarioFoldersQuery: ({ projectId }: { projectId: string }) => ({
    currentData: projectId === nestedProject ? nestedFolders : [],
  }),
  usePutApiV2ManualTestRunsByRunIdDetailsMutation: () => [saveDetails],
  useGetApiV2TestSuitesQuery: () => ({ currentData: suitesData }),
}));

const dialogControls = {
  closeDialog: () => {},
  closeAllDialogs: () => {},
};

const pickerProps = {
  ...dialogControls,
  projectId: 'p',
  existing: [],
  initialIds: [],
  onSelectionChange: () => {},
  finalFocusEl: () => null,
};

const manageProps = (existing: ExistingRunScenario[]) => {
  const run: ManualTestRunRead = {
    id: 'r',
    projectId: 'p',
    title: 'Run',
    status: 'in_progress',
    executedById: null,
    executedBy: null,
    startedAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    completedAt: null,
    completedById: null,
    completedBy: null,
    skippedAtCompletion: 0,
    hasBeenReopened: false,
    environmentProperties: [],
    browser: null,
    operatingSystem: null,
    device: null,
    apiEnvironment: null,
    build: null,
    deployment: null,
    scenarios: existing.map((scenario, position) => ({
      ...scenario,
      id: 'run-' + scenario.sourceScenarioId,
      sourceScenarioKey: scenario.sourceScenarioId,
      title: 'Scenario ' + scenario.sourceScenarioId,
      position,
      details: null,
      preconditions: null,
      testData: null,
      folderPath: null,
      priority: 'low',
      tags: [],
      requirementContext: [],
      executionComment: null,
      defectReference: null,
      assigneeId: null,
      assignee: null,
      resultById: null,
      resultBy: null,
      resultAt: null,
      resultHistory: [],
      steps: [],
    })),
  };
  saveDetails.mockReturnValue({ unwrap: () => Promise.resolve(run) });
  return {
    ...dialogControls,
    projectId: 'p',
    runId: 'r',
    runTitle: 'Run',
    existing,
    getRun: () => run,
    mutate: async (operation: (id: string) => Promise<ManualTestRunRead>) => {
      await operation('r');
      return true;
    },
  };
};

it.each(['Select scenarios', 'Manage scenarios'])(
  'shows the full subtree count across search and pages in %s',
  async (dialog) => {
    getScenarios.mockClear();
    const user = userEvent.setup();
    render(
      <ChakraProvider>
        {dialog === 'Select scenarios' ? (
          <SelectScenariosDialog {...pickerProps} projectId={nestedProject} />
        ) : (
          <ManageScenariosDialog {...manageProps([])} projectId={nestedProject} />
        )}
      </ChakraProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Parent folder 101' }));
    expect(getScenarios).toHaveBeenCalledWith(
      expect.objectContaining({ projectId: nestedProject, folderId: 'parent', includeDescendants: true, page: 1 }),
    );
    expect(screen.getByRole('checkbox', { name: 'Select Nested scenario 1' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Select Final scenario' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Page 2 of 2')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Select Final scenario' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Parent folder 101' })).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: 'Search available scenarios' }), 'Final');
    expect(screen.getByRole('checkbox', { name: 'Select Final scenario' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Select Nested scenario 1' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Parent folder 101' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Child folder 101' })).toBeInTheDocument();
  },
);

it('shows existing results and summarizes membership changes before saving', async () => {
  saveDetails.mockClear();
  render(
    <ChakraProvider>
      <ManageScenariosDialog {...manageProps([{ sourceScenarioId: 'a', result: 'passed' }])} />
    </ChakraProvider>,
  );
  const user = userEvent.setup();
  expect(screen.getByText('Passed')).toBeInTheDocument();
  await user.click(screen.getByRole('checkbox', { name: 'Select New' }));
  expect(screen.getByText('1 to add as Untested · 0 to remove')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(saveDetails).toHaveBeenCalledWith({
    projectId: 'p',
    runId: 'r',
    manualTestRunDetailsRequest: { title: 'Run', environmentProperties: [], scenarioIds: ['a', 'b'] },
  });
});

it('retains the matching suite during delayed pagination and ignores late pages after a filter change', async () => {
  let first = scenariosData;
  getScenarios.mockImplementation(() => ({ currentData: first }) as never);
  const { result, rerender, unmount } = renderHook(() => useManageScenarioFilters('p'));
  try {
    act(() => result.current.toggleSuite('one'));
    await waitFor(() => expect(result.current.rows.map((row) => row.id)).toEqual(['a']));
    let finish!: (value: typeof scenariosData) => void;
    const pending = new Promise<typeof scenariosData>((resolve) => {
      finish = resolve;
    });
    loadScenarios.mockReturnValueOnce({ unwrap: () => pending });
    first = { ...scenariosData, totalPages: 2 };
    rerender();
    expect(result.current.isFetching).toBe(true);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.rows.map((row) => row.id)).toEqual(['a']);

    first = scenariosData;
    act(() => result.current.toggleSuite('two'));
    expect(result.current.rows).toEqual([]);
    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    await act(async () => finish(scenariosData));
    expect(result.current.rows.map((row) => row.id)).toEqual(['a', 'b']);
  } finally {
    unmount();
    getScenarios.mockReset();
  }
});

it('keeps loaded scenarios readable while a refresh is pending', () => {
  getScenarios.mockReturnValueOnce({ currentData: scenariosData, isFetching: true } as never);
  render(
    <ChakraProvider>
      <SelectScenariosDialog {...pickerProps} />
    </ChakraProvider>,
  );
  expect(screen.getByRole('checkbox', { name: 'Select Existing' })).toBeDisabled();
  expect(screen.queryByText('Loading scenarios…')).not.toBeInTheDocument();
});

it('filters by multiple suites, shows counts, searches and clears the filter', async () => {
  render(
    <ChakraProvider>
      <SelectScenariosDialog {...pickerProps} />
    </ChakraProvider>,
  );
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Suite' }));
  expect(screen.getByText('Smoke').closest('label')).toHaveTextContent('1');
  expect(screen.getByText('Regression').closest('label')).toHaveTextContent('2');
  await user.type(screen.getByRole('textbox', { name: 'Search suites' }), 'smoke');
  await waitFor(() => expect(screen.queryByText('Regression')).not.toBeInTheDocument());
  await user.clear(screen.getByRole('textbox', { name: 'Search suites' }));
  await user.click(screen.getByRole('checkbox', { name: 'Smoke' }));
  await waitFor(() => {
    expect(screen.getByRole('checkbox', { name: 'Select Existing' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Select New' })).not.toBeInTheDocument();
  });
  await user.click(screen.getByRole('checkbox', { name: 'Regression' }));
  expect(await screen.findByRole('checkbox', { name: 'Select New' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Clear' }));
  expect(screen.getByRole('button', { name: 'Suite' })).toBeInTheDocument();
});

it('shows the number and result breakdown when removing a marked scenario', async () => {
  saveDetails.mockClear();
  const existing = [
    { sourceScenarioId: 'a', result: 'passed' as const },
    { sourceScenarioId: 'b', result: 'untested' as const },
  ];
  render(
    <ChakraProvider>
      <ManageScenariosDialog {...manageProps(existing)} />
    </ChakraProvider>,
  );
  const user = userEvent.setup();
  await user.click(screen.getByRole('checkbox', { name: 'Select Existing' }));
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(saveDetails).not.toHaveBeenCalled();
  expect(screen.getByRole('alert')).toHaveTextContent('1 saved results (1 passed)');
  await user.click(screen.getByRole('checkbox', { name: 'Select Existing' }));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  await user.click(screen.getByRole('checkbox', { name: 'Select Existing' }));
  await user.click(screen.getByRole('button', { name: 'Save changes' }));
  await user.click(screen.getByRole('button', { name: 'Remove results and save' }));
  expect(saveDetails).toHaveBeenCalledOnce();
});

it('applies a draft selection without saving the run', async () => {
  const onSelectionChange = vi.fn();
  render(
    <ChakraProvider>
      <SelectScenariosDialog
        {...pickerProps}
        existing={[{ sourceScenarioId: 'a', result: 'passed' }]}
        initialIds={['b']}
        onSelectionChange={onSelectionChange}
      />
    </ChakraProvider>,
  );
  const user = userEvent.setup();
  expect(screen.getByRole('checkbox', { name: 'Select New' })).toBeChecked();
  await user.click(screen.getByRole('checkbox', { name: 'Select Existing' }));
  await user.click(screen.getByRole('button', { name: 'Done' }));
  expect(onSelectionChange).toHaveBeenCalledWith(['b', 'a']);
});

it('shows the suite name for one selection and the count for multiple selections', async () => {
  render(
    <ChakraProvider>
      <SelectScenariosDialog {...pickerProps} />
    </ChakraProvider>,
  );
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name: 'Suite' }));
  await user.click(screen.getByRole('checkbox', { name: 'Smoke' }));
  expect(screen.getByRole('button', { name: 'Suite: Smoke' })).toBeInTheDocument();
  await user.click(screen.getByRole('checkbox', { name: 'Regression' }));
  expect(screen.getByRole('button', { name: 'Suite: 2' })).toBeInTheDocument();
});
