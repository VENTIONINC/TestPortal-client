// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { Provider } from 'react-redux';

import { TestScenarioDetailBoundary } from '@/components/test-scenarios/containers/TestScenarioDetailBoundary';
import { TestScenarioEditBoundary } from '@/components/test-scenarios/containers/TestScenarioEditBoundary';
import { ChakraProvider } from '@/components/ui';
import { useTestScenarioContextMenu } from '@/components/test-scenarios/hooks/useTestScenarioContextMenu';
import {
  useDeleteApiV2TestScenariosByScenarioIdStepsAndStepIdMutation,
  useGetApiV2TestScenariosByScenarioIdQuery,
  usePatchApiV2TestScenariosByScenarioIdStepsAndStepIdMutation,
  usePostApiV2TestScenariosByScenarioIdStepsMutation,
  usePutApiV2TestScenariosByScenarioIdStepsOrderMutation,
} from '@/redux/apis/generatedApi';
import { usePatchApiV2TestScenariosByScenarioIdMutation } from '@/redux/apis/extendedApi';
import { store } from '@/redux/store';

const routeParams = vi.hoisted(() => ({ scenarioId: 'scenario-1' as string | undefined }));
const selectedProject = vi.hoisted(() => ({ id: 'project-a' }));
const navigate = vi.fn();
const contextMenu = vi.fn();
const updateScenario = vi.fn();
const refetch = vi.fn();

vi.mock('react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router')>();

  return { ...actual, useParams: () => routeParams, useNavigate: () => navigate };
});
vi.mock('@/hooks/useSelectedProject', () => ({
  useSelectedProject: () => ({ selectedProjectId: selectedProject.id, project: undefined, isLoading: false }),
}));
vi.mock('@/components/test-scenarios/hooks/useTestScenarioContextMenu', () => ({
  useTestScenarioContextMenu: vi.fn(),
}));
vi.mock('@/redux/apis/generatedApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/redux/apis/generatedApi')>();

  return {
    ...actual,
    useGetApiV2TestScenariosByScenarioIdQuery: vi.fn(),
    usePostApiV2TestScenariosByScenarioIdStepsMutation: vi.fn(),
    usePatchApiV2TestScenariosByScenarioIdStepsAndStepIdMutation: vi.fn(),
    useDeleteApiV2TestScenariosByScenarioIdStepsAndStepIdMutation: vi.fn(),
    usePutApiV2TestScenariosByScenarioIdStepsOrderMutation: vi.fn(),
  };
});
vi.mock('@/redux/apis/extendedApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/redux/apis/extendedApi')>();

  return {
    ...actual,
    usePatchApiV2TestScenariosByScenarioIdMutation: vi.fn(),
    useDeleteApiV2TestSuitesBySuiteIdMembersMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
    useGetApiV2TestScenarioFoldersQuery: vi.fn(() => ({ currentData: [] })),
    useGetApiV2TestSuitesQuery: vi.fn(() => ({ currentData: [] })),
    usePostApiV2TestSuitesMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
    usePostApiV2TestSuitesBySuiteIdMembersMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
    usePostApiV2TestSuitesBySuiteIdMembershipChangesMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
    usePostApiV2TestScenariosByScenarioIdManualRunsMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
    useGetApiV2ProjectsByProjectIdManualRunEnvironmentProfilesQuery: vi.fn(() => ({
      data: [],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    })),
    usePostApiV2ProjectsByProjectIdManualRunEnvironmentProfilesMutation: vi.fn(() => [vi.fn(), { isLoading: false }]),
    usePatchApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdMutation: vi.fn(() => [
      vi.fn(),
      { isLoading: false },
    ]),
    useDeleteApiV2ProjectsByProjectIdManualRunEnvironmentProfilesAndProfileIdMutation: vi.fn(() => [
      vi.fn(),
      { isLoading: false },
    ]),
  };
});

const mockedDetailQuery = vi.mocked(useGetApiV2TestScenariosByScenarioIdQuery);
const mockedUpdateMutation = vi.mocked(usePatchApiV2TestScenariosByScenarioIdMutation);
const mockedAppendMutation = vi.mocked(usePostApiV2TestScenariosByScenarioIdStepsMutation);
const mockedStepUpdateMutation = vi.mocked(usePatchApiV2TestScenariosByScenarioIdStepsAndStepIdMutation);
const mockedDeleteMutation = vi.mocked(useDeleteApiV2TestScenariosByScenarioIdStepsAndStepIdMutation);
const mockedReorderMutation = vi.mocked(usePutApiV2TestScenariosByScenarioIdStepsOrderMutation);
const mockedContextMenu = vi.mocked(useTestScenarioContextMenu);

const scenarioFor = (projectId: string) => ({
  id: 'scenario-1',
  projectId,
  createdById: 'user-1',
  title: `${projectId} scenario`,
  contentMd: `# ${projectId} scenario`,
  details: `${projectId} details`,
  priority: null,
  isAutomated: false,
  relatedIssueUrl: `https://example.test/${projectId}`,
  preconditions: null,
  testData: null,

  steps: [],
  contentMdHash: `${projectId}-hash`,
  contentMdFormatVersion: 1,
  createdAt: '2026-09-01T10:00:00.000Z',
  updatedAt: '2026-09-02T11:00:00.000Z',
});

const renderWithRouter = (content: ReactNode) =>
  render(
    <ChakraProvider>
      <MemoryRouter>{content}</MemoryRouter>
    </ChakraProvider>,
    { wrapper: ({ children }) => <Provider store={store}>{children}</Provider> },
  );

describe('Test Scenario route boundaries', () => {
  beforeEach(() => {
    routeParams.scenarioId = 'scenario-1';
    selectedProject.id = 'project-a';
    navigate.mockReset();
    contextMenu.mockReset();
    updateScenario.mockReset();
    refetch.mockReset();
    mockedDetailQuery.mockReset();
    mockedContextMenu.mockReturnValue(contextMenu);
    mockedUpdateMutation.mockReturnValue([updateScenario, { isLoading: false }] as never);
    mockedAppendMutation.mockReturnValue([vi.fn(), { isLoading: false }] as never);
    mockedStepUpdateMutation.mockReturnValue([vi.fn(), { isLoading: false }] as never);
    mockedDeleteMutation.mockReturnValue([vi.fn(), { isLoading: false }] as never);
    mockedReorderMutation.mockReturnValue([vi.fn(), { isLoading: false }] as never);
    mockedDetailQuery.mockImplementation((args) => {
      const projectId = (args as { projectId: string }).projectId;
      const scenario = scenarioFor(projectId);

      return {
        data: scenario,
        currentData: scenario,
        isLoading: false,
        isFetching: false,
        error: undefined,
        refetch,
      } as never;
    });
  });

  it('requests the same project-scoped detail contract for read-only and edit routes', () => {
    const { unmount } = renderWithRouter(<TestScenarioDetailBoundary />);

    expect(mockedDetailQuery).toHaveBeenLastCalledWith({ scenarioId: 'scenario-1', projectId: 'project-a' });
    expect(screen.getByText('https://example.test/project-a')).toBeInTheDocument();
    expect(screen.queryByTestId('markdown-preview')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();

    unmount();
    renderWithRouter(<TestScenarioEditBoundary />);

    expect(mockedDetailQuery).toHaveBeenLastCalledWith({ scenarioId: 'scenario-1', projectId: 'project-a' });
    expect(screen.getByRole('textbox', { name: 'Requirement or ticket' })).toHaveValue(
      'https://example.test/project-a',
    );
  });

  it('preserves unsaved edits through a forbidden response and a background retry', () => {
    const view = renderWithRouter(<TestScenarioEditBoundary />);
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), { target: { value: 'Local draft' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Automated' }));
    const cached = scenarioFor('project-a');
    const refresh = (isFetching: boolean, error?: { status: number }) => {
      mockedDetailQuery.mockReturnValue({ data: cached, currentData: cached, error, isFetching, refetch } as never);
      view.rerender(
        <ChakraProvider>
          <MemoryRouter>
            <TestScenarioEditBoundary />
          </MemoryRouter>
        </ChakraProvider>,
      );
    };
    refresh(false, { status: 403 });
    expect(screen.queryByRole('checkbox', { name: 'Automated' })).toBeNull();
    expect(screen.queryByRole('textbox', { name: 'Title' })).toBeNull();
    refresh(true, { status: 403 });
    refresh(false);
    expect(screen.getByRole('checkbox', { name: 'Automated' })).toBeChecked();
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveValue('Local draft');
  });

  it('clears the edit form immediately and requests the new project scope after a project switch', () => {
    const { rerender } = renderWithRouter(<TestScenarioEditBoundary />);

    expect(screen.getByRole('textbox', { name: 'Requirement or ticket' })).toHaveValue(
      'https://example.test/project-a',
    );

    selectedProject.id = 'project-b';
    mockedDetailQuery.mockReturnValue({
      data: scenarioFor('project-a'),
      currentData: undefined,
      isLoading: true,
      isFetching: true,
      error: undefined,
      refetch,
    } as never);
    rerender(
      <ChakraProvider>
        <MemoryRouter>
          <TestScenarioEditBoundary />
        </MemoryRouter>
      </ChakraProvider>,
    );

    expect(mockedDetailQuery).toHaveBeenLastCalledWith({ scenarioId: 'scenario-1', projectId: 'project-b' });
    expect(screen.queryByDisplayValue('# project-a scenario')).not.toBeInTheDocument();
    expect(screen.queryByDisplayValue('project-a details')).not.toBeInTheDocument();
    expect(screen.getByText('Loading Test Scenario...')).toBeInTheDocument();
  });

  it('clears read-only details immediately when the selected project changes', () => {
    const { rerender } = renderWithRouter(<TestScenarioDetailBoundary />);

    expect(screen.getByText('https://example.test/project-a')).toBeInTheDocument();
    expect(screen.queryByTestId('markdown-preview')).not.toBeInTheDocument();

    selectedProject.id = 'project-b';
    mockedDetailQuery.mockReturnValue({
      data: scenarioFor('project-a'),
      currentData: scenarioFor('project-a'),
      isLoading: true,
      isFetching: true,
      error: undefined,
      refetch,
    } as never);
    rerender(
      <ChakraProvider>
        <MemoryRouter>
          <TestScenarioDetailBoundary />
        </MemoryRouter>
      </ChakraProvider>,
    );

    expect(mockedDetailQuery).toHaveBeenLastCalledWith({ scenarioId: 'scenario-1', projectId: 'project-b' });
    expect(screen.queryByText('project-a scenario')).not.toBeInTheDocument();
    expect(screen.getByText('Loading Test Scenario...')).toBeInTheDocument();
  });

  it('renders the shared unavailable state for a missing route scenario ID', () => {
    routeParams.scenarioId = '  ';

    renderWithRouter(<TestScenarioDetailBoundary />);

    expect(screen.getByText('Test Scenario unavailable')).toBeInTheDocument();
    expect(mockedDetailQuery).not.toHaveBeenCalled();
  });
});
