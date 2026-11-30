// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { PromptBuilderView } from '@/components/prompts/containers/PromptBuilderView';

const state = vi.hoisted(() => ({ select: vi.fn() }));
vi.mock('@/components/prompts/hooks', () => ({
  usePromptBuilder: () => ({
    prompt: { name: 'tms-workflow-assistant', parameters: {} },
    isFetching: false,
    parameterValues: {},
    validationErrors: {},
    generatedPrompt: '',
    isGenerating: false,
    requiredFieldsEmpty: false,
    handleParameterChange: vi.fn(),
    handleGenerate: vi.fn(),
    isTms: true,
    selectedProjectId: 'a',
    activeProjects: [
      { id: 'a', name: 'Alpha' },
      { id: 'b', name: 'Beta' },
    ],
    projectsLoading: false,
    setSelectedProjectId: state.select,
  }),
}));
it('shows the selected project and lets the user switch to another active project', async () => {
  render(
    <ChakraProvider>
      <MemoryRouter initialEntries={['/prompts/tms-workflow-assistant']}>
        <Routes>
          <Route path="/prompts/:name" element={<PromptBuilderView />} />
        </Routes>
      </MemoryRouter>
    </ChakraProvider>,
  );
  const projectSelect = screen.getByRole('combobox');
  expect(projectSelect).toHaveValue('a');
  expect(screen.getAllByRole('option')).toEqual([
    screen.getByRole('option', { name: 'Alpha' }),
    screen.getByRole('option', { name: 'Beta' }),
  ]);
  await userEvent.selectOptions(projectSelect, 'b');
  expect(state.select).toHaveBeenCalledWith('b');
});
