// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { CreateProjectDialog } from '@/components/ui/components/Dialogs/create-project/create-project-dialog';
import { generatedApi } from '@/redux/apis/generatedApi';
import { store } from '@/redux/store';

const renderDialog = () => {
  const closeDialog = vi.fn();
  render(
    <Provider store={store}>
      <ChakraProvider>
        <CreateProjectDialog closeDialog={closeDialog} closeAllDialogs={vi.fn()} />
      </ChakraProvider>
    </Provider>,
  );
  fireEvent.change(screen.getByRole('textbox', { name: /project name/i }), { target: { value: 'Checkout' } });
  return closeDialog;
};

afterEach(() => {
  cleanup();
  store.dispatch(generatedApi.util.resetApiState());
  vi.restoreAllMocks();
});

describe('CreateProjectDialog', () => {
  it.each([
    [undefined, 'TMS'],
    ['qab', 'QAB'],
    ['qAb', 'QAB'],
  ])('creates a project with %s and previews its normalized prefix %s', async (draft, expected) => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(Response.json({ id: 'new-project' }, { status: 201 }));
    const closeDialog = renderDialog();
    const prefix = screen.getByRole('textbox', { name: /scenario key prefix/i });
    expect(prefix).toHaveValue('TMS');
    expect(screen.getByText(/Example: TMS-1/)).toBeInTheDocument();
    if (draft) fireEvent.change(prefix, { target: { value: draft } });
    expect(prefix).toHaveAccessibleDescription(`Use exactly 3 letters from A to Z. Example: ${expected}-1`);

    await userEvent.click(screen.getByRole('button', { name: 'Create Project' }));
    await waitFor(() => expect(closeDialog).toHaveBeenCalledOnce());
    expect(fetch).toHaveBeenCalledOnce();
    const request = fetch.mock.calls[0][0] as Request;
    expect(request.method).toBe('POST');
    expect(new URL(request.url).pathname).toBe('/api/v2/projects');
    expect(await request.json()).toMatchObject({ name: 'Checkout', scenarioKeyPrefix: expected });
  });

  it('keeps invalid drafts for correction and blocks creation', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({}));
    const closeDialog = renderDialog();
    const prefix = screen.getByRole('textbox', { name: /scenario key prefix/i });
    const create = screen.getByRole('button', { name: 'Create Project' });
    for (const invalid of ['QA', 'QAbc', '', 'A', 'ABCDE', 'QA ', 'Q1A', 'ßaa']) {
      fireEvent.change(prefix, { target: { value: invalid } });
      expect(await screen.findByText(/exactly 3 letters from A to Z/i)).toBeInTheDocument();
      expect(prefix).toHaveValue(invalid);
      expect(screen.queryByText(/Example:/)).not.toBeInTheDocument();
      expect(create).toBeDisabled();
      await userEvent.click(create);
    }
    expect(fetch).not.toHaveBeenCalled();
    expect(closeDialog).not.toHaveBeenCalled();
    fireEvent.change(prefix, { target: { value: 'abc' } });
    expect(screen.getByText(/Example: ABC-1/)).toBeInTheDocument();
    await waitFor(() => expect(create).toBeEnabled());
  });
});
