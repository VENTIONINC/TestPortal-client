// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useState } from 'react';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { removeDeletedFilters } from '@/components/test-scenarios/tags/tagUtils';
import { TagFilter } from '@/components/test-scenarios/tags';

import { renderWithCatalogProviders } from '../renderWithCatalogProviders';

const { list } = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock('@/redux/apis/generatedApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/redux/apis/generatedApi')>()),
  useGetApiV2ProjectsByProjectIdScenarioTagsQuery: list,
}));
const tag = { id: 'a', name: 'Alpha', description: 'Smoke cases' };

beforeEach(() => {
  vi.clearAllMocks();
  list.mockReturnValue({ currentData: [tag] });
});

describe('TagFilter', () => {
  it('truncates a long selection inside the trigger while retaining the full accessible name', () => {
    const name = 'release-candidate-2026-end-to-end-test-automation-long-name';
    list.mockReturnValue({ currentData: [{ ...tag, name }] });
    renderWithCatalogProviders(<TagFilter projectId="p" selectedIds={['a']} onChange={vi.fn()} />);
    const label = `Tags: ${name}`;
    expect(screen.getByRole('button', { name: label })).toBeVisible();
    expect(screen.getByText(label)).toHaveStyle({ overflow: 'hidden', textOverflow: 'ellipsis' });
  });

  it('filters immediately, keeps the popup open on clear and restores focus on Escape', async () => {
    const user = userEvent.setup();
    function Filter() {
      const [ids, setIds] = useState<string[]>([]);
      return <TagFilter projectId="p" selectedIds={ids} onChange={setIds} counts={{ a: 5 }} />;
    }
    renderWithCatalogProviders(<Filter />);
    await user.click(screen.getByRole('button', { name: 'Tags' }));
    const input = screen.getByRole('textbox', { name: 'Search tags' });
    await user.type(input, 'smoke{Enter}');
    expect(screen.getByRole('button', { name: 'Tags: Alpha' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Alpha' })).toBeChecked();
    expect(screen.getByText('5')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('checkbox', { name: 'Alpha' })).not.toBeChecked();
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Tags' })).toHaveFocus());
  });

  it('prunes only missing filters on a successful directory refresh and preserves local Undo', () => {
    const beta = { ...tag, id: 'b', name: 'Beta' };
    list.mockReturnValue({ currentData: [tag, beta] });
    function Filter() {
      const [ids, setIds] = useState(['a', 'b']);
      return <TagFilter projectId="p" selectedIds={ids} onChange={setIds} counts={{}} />;
    }
    const view = renderWithCatalogProviders(<Filter />);
    list.mockReturnValue({ currentData: [tag], isError: true });
    view.rerender(<Filter />);
    expect(screen.getByRole('button', { name: 'Tags: 2' })).toBeInTheDocument();
    list.mockReturnValue({ currentData: [tag] });
    view.rerender(<Filter />);
    expect(screen.getByRole('button', { name: 'Tags: Alpha' })).toBeInTheDocument();
    let undo!: () => void;
    act(() => {
      undo = removeDeletedFilters('p', ['a']);
    });
    list.mockReturnValue({ currentData: [] });
    view.rerender(<Filter />);
    act(undo);
    expect(screen.getByRole('button', { name: 'Tags: 1' })).toBeInTheDocument();
    list.mockReturnValue({ currentData: [tag], startedTimeStamp: Date.now() });
    view.rerender(<Filter />);
    expect(screen.getByRole('button', { name: 'Tags: Alpha' })).toBeInTheDocument();
    list.mockReturnValue({ currentData: [], startedTimeStamp: Date.now() });
    view.rerender(<Filter />);
    expect(screen.getByRole('button', { name: 'Tags' })).toBeInTheDocument();
  });
});
