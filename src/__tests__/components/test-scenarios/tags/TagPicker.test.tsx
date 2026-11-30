// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { toaster } from '@/components/ui/toaster';
import { TagPicker } from '@/components/test-scenarios/tags';

import { renderWithCatalogProviders } from '../renderWithCatalogProviders';

const { list } = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock('@/redux/apis/generatedApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/redux/apis/generatedApi')>()),
  useGetApiV2ProjectsByProjectIdScenarioTagsQuery: list,
}));
vi.mock('@/components/test-scenarios/components/catalog/dialogs/manage-tags/ManageTagsDialog', () => ({
  ManageTagsDialog: () => <div role="dialog">Manage project tags</div>,
}));
const tag = { id: 'a', name: 'Alpha', description: 'Smoke cases' };

beforeEach(() => {
  vi.clearAllMocks();
  list.mockReturnValue({ currentData: [tag] });
});

describe('TagPicker', () => {
  it('searches descriptions, toggles first match with Enter, and keeps the inline picker open for creation', async () => {
    const user = userEvent.setup();
    const toggle = vi.fn();
    const create = vi.fn();
    renderWithCatalogProviders(<TagPicker projectId="p" selectedIds={[]} onToggle={toggle} onCreate={create} />);
    const trigger = screen.getByRole('button', { name: 'Add tags' });
    await user.click(trigger);
    const input = screen.getByRole('textbox', { name: 'Find or create a tag' });
    expect(input).toHaveFocus();
    await user.type(input, 'smoke{Enter}');
    expect(toggle).toHaveBeenCalledWith(tag, true);
    await user.clear(input);
    await user.type(input, ' Beta {Enter}');
    expect(create).toHaveBeenCalledWith('Beta');
    expect(input).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(trigger).toHaveFocus();
  });

  it('checks the trimmed name before creating with Enter', async () => {
    const user = userEvent.setup();
    const create = vi.fn();
    renderWithCatalogProviders(<TagPicker projectId="p" selectedIds={[]} onToggle={vi.fn()} onCreate={create} />);
    await user.click(screen.getByRole('button', { name: 'Add tags' }));
    const input = screen.getByRole('textbox', { name: 'Find or create a tag' });
    const name = 'x'.repeat(120);
    await user.paste(name + 'x');
    await user.keyboard('{Enter}');
    expect(create).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('120 characters');
    await user.clear(input);
    await user.paste(` ${name} `);
    await user.keyboard('{Enter}');
    expect(create).toHaveBeenCalledWith(name);
  });

  it('dismisses the manager when its project changes', async () => {
    const user = userEvent.setup();
    const picker = (projectId: string) => (
      <TagPicker projectId={projectId} selectedIds={[]} onToggle={vi.fn()} onCreate={vi.fn()} />
    );
    const view = renderWithCatalogProviders(picker('first'));
    await user.click(screen.getByRole('button', { name: 'Add tags' }));
    await user.click(screen.getByRole('button', { name: 'Manage tags' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    view.rerender(picker('second'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('reports an assignment failure after the picker closes', async () => {
    const user = userEvent.setup();
    const toast = vi.spyOn(toaster, 'create').mockImplementation(() => 'toast');
    let reject!: (reason: Error) => void;
    const result = new Promise<void>((_, fail) => {
      reject = fail;
    });
    try {
      renderWithCatalogProviders(
        <TagPicker projectId="p" selectedIds={[]} onToggle={() => result} onCreate={vi.fn()} />,
      );
      await user.click(screen.getByRole('button', { name: 'Add tags' }));
      await user.click(screen.getByRole('checkbox', { name: 'Alpha' }));
      await user.click(screen.getByRole('button', { name: 'Done' }));
      await act(async () => reject(new Error('Assignment failed')));
      expect(toast).toHaveBeenCalledWith(expect.objectContaining({ type: 'error', description: 'Assignment failed' }));
    } finally {
      toast.mockRestore();
    }
  });
});
