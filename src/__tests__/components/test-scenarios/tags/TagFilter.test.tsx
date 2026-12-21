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

describe('run tag options', () => {
  it('keeps multiline tag rows from shrinking into each other in the scrollable list', async () => {
    const user = userEvent.setup();
    const tags = Array.from({ length: 8 }, (_, index) => ({
      id: String(index),
      name: `Tag ${index}`,
      description: 'Payments made from another account with insufficient funds using prepaid cards.',
    }));
    renderWithCatalogProviders(
      <TagFilter projectId="p" selectedIds={[]} onChange={vi.fn()} counts={{}} runTags={tags} />,
    );
    await user.click(screen.getByRole('button', { name: 'Tags' }));
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(8);
    for (const checkbox of checkboxes) {
      expect(checkbox.closest('label')).toHaveStyle({ flexShrink: '0' });
    }
  });

  it('uses the supplied summaries for search, counts, trigger labels and menu actions', async () => {
    const user = userEvent.setup();
    const local = { id: 'b', name: 'AC-21', description: 'Releases' };
    function RunFilter() {
      const [ids, setIds] = useState<string[]>([]);
      return <TagFilter projectId="p" selectedIds={ids} onChange={setIds} counts={{ b: 0 }} runTags={[local]} />;
    }
    renderWithCatalogProviders(<RunFilter />);
    await user.click(screen.getByRole('button', { name: 'Tags' }));
    expect(screen.queryByRole('checkbox', { name: 'Alpha' })).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'AC-21' }).closest('label')).toHaveTextContent('0');
    const input = screen.getByRole('textbox', { name: 'Search tags' });
    await user.type(input, 'release{Enter}');
    expect(screen.getByRole('button', { name: 'Tags: AC-21' })).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, 'Missing');
    expect(screen.getByText('No matches for “Missing”')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Manage tags' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('button', { name: 'Tags' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(list).toHaveBeenCalledWith({ projectId: 'p' }, { skip: true });
  });
  it('distinguishes no tags on any scenario from no matching search option', async () => {
    const user = userEvent.setup();
    renderWithCatalogProviders(
      <TagFilter projectId="p" selectedIds={[]} onChange={vi.fn()} counts={{}} runTags={[]} />,
    );
    await user.click(screen.getByRole('button', { name: 'Tags' }));
    expect(screen.getByText('No scenario in this run has a tag')).toBeVisible();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Manage tags' })).toBeVisible();
  });
});
