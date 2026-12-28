// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useState } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import {
  AutomationCoverageWidget,
  type CoverageFilters,
} from '@/components/dashboard/components/AutomationCoverageWidget';

const { query, retry, folders, suites, authors } = vi.hoisted(() => ({
  query: vi.fn(),
  retry: vi.fn(),
  folders: vi.fn(),
  suites: vi.fn(),
  authors: vi.fn(),
}));
vi.mock('@/redux/apis/extendedApi', () => ({
  useGetApiV2TestScenariosAutomationCoverageQuery: query,
  useGetApiV2TestScenarioFoldersQuery: folders,
  useGetApiV2TestSuitesOptionsQuery: suites,
}));
vi.mock('@/redux/apis/generatedApi', () => ({
  useGetApiV2TestScenariosAuthorsQuery: authors,
}));
vi.mock('@/components/test-scenarios/tags', () => ({
  TagFilter: ({ onChange }: { onChange: (ids: string[]) => void }) => (
    <button onClick={() => onChange(['z', 'a', 'z'])}>Tags</button>
  ),
}));

function Widget({ projectId }: { projectId: string }) {
  const [filters, setFilters] = useState<CoverageFilters>({});
  return <AutomationCoverageWidget projectId={projectId} filters={filters} setFilters={setFilters} />;
}
const view = (id = 'one') => (
  <ChakraProvider>
    <Widget key={id} projectId={id} />
  </ChakraProvider>
);
const counts = { total: 5, automated: 3, manual: 2 };
beforeEach(() => {
  query.mockReset().mockReturnValue({ currentData: counts });
  retry.mockClear();
  folders.mockReset().mockReturnValue({ currentData: [{ id: 'foo', name: 'Folder A' }] });
  suites.mockReset().mockReturnValue({ currentData: [{ id: 'bar', name: 'Suite A' }] });
  authors.mockReset().mockReturnValue({ currentData: { authors: [] } });
});

it.each([
  [75, 25, '75%', '25%'],
  [3, 2, '60%', '40%'],
  [1, 2, '33.3%', '66.7%'],
  [0, 2, '0%', '100%'],
  [2, 0, '100%', '0%'],
] as const)('shows exact counts for %i and %i', (automated, manual, a, m) => {
  query.mockReturnValue({ currentData: { total: automated + manual, automated, manual } });
  render(view());
  expect(screen.getByText(a)).toBeInTheDocument();
  const items = within(screen.getByRole('status')).getAllByRole('listitem');
  expect(items[0]).toHaveTextContent(`Automated${automated} (${a})`);
  expect(items[1]).toHaveTextContent(`Manual${manual} (${m})`);
});

it('combines selectors, preserves focus during refresh and clears on project switch', () => {
  const { rerender } = render(view());
  fireEvent.change(screen.getByLabelText('Folder'), { target: { value: 'foo' } });
  fireEvent.click(screen.getByText('Tags'));
  const suite = screen.getByLabelText('Suite');
  suite.focus();
  fireEvent.change(suite, { target: { value: 'bar' } });
  expect(query).toHaveBeenLastCalledWith(
    { projectId: 'one', folderId: 'foo', suiteId: 'bar', tagIds: 'a,z' },
    { refetchOnMountOrArgChange: true, skip: false },
  );
  query.mockReturnValue({ isFetching: true, currentData: counts });
  rerender(view());
  expect(suite).toHaveFocus();
  expect(screen.queryByText('60%')).toBeNull();
  query.mockReturnValue({ data: counts, currentData: { total: 0, automated: 0, manual: 0 } });
  rerender(view());
  expect(screen.getByText('No scenarios found')).toBeVisible();
  fireEvent.click(screen.getByText('Clear selection'));
  expect(suite).toHaveValue('');
  fireEvent.change(suite, { target: { value: 'bar' } });
  rerender(view('two'));
  expect(query).toHaveBeenLastCalledWith({ projectId: 'two' }, expect.anything());
});

it('scopes author counts by every other filter and excludes the author selection', async () => {
  const { rerender } = render(view());
  fireEvent.change(screen.getByLabelText('Folder'), { target: { value: 'foo' } });
  fireEvent.change(screen.getByLabelText('Suite'), { target: { value: 'bar' } });
  fireEvent.click(screen.getByText('Tags'));
  fireEvent.click(screen.getByRole('button', { name: 'Priority' }));
  fireEvent.click(await screen.findByRole('checkbox', { name: 'High' }));
  fireEvent.click(screen.getByRole('button', { name: 'Done' }));
  const scoped = { projectId: 'one', folderId: 'foo', suiteId: 'bar', priority: 'high', tagIds: 'a,z' };
  expect(authors).toHaveBeenLastCalledWith(scoped, { skip: false });
  const currentData = { authors: [{ id: 'a1', name: 'Alice', email: 'alice@example.com', scenarioCount: 3 }] };
  authors.mockReturnValue({ currentData });
  rerender(view());
  fireEvent.click(screen.getByRole('button', { name: 'Author' }));
  const alice = await screen.findByRole('checkbox', { name: 'Alice' });
  expect(screen.getByText('3')).toBeVisible();
  fireEvent.click(alice);
  expect(authors).toHaveBeenLastCalledWith(scoped, { skip: false });
  expect(query).toHaveBeenLastCalledWith({ ...scoped, createdByIds: 'a1' }, expect.anything());
  authors.mockReturnValue({ currentData, isFetching: true });
  rerender(view());
  expect(screen.queryByText('3')).toBeNull();
});

it('distinguishes identical suite names while keeping unique names short', () => {
  suites.mockReturnValue({
    currentData: [
      { id: '11111111-aaa', name: 'Smoke' },
      { id: '22222222-bbb', name: 'Smoke' },
      { id: 'bar', name: 'Login' },
    ],
  });
  render(view());
  expect(screen.getByRole('option', { name: 'Smoke · suite 11111111' })).toHaveValue('11111111-aaa');
  expect(screen.getByRole('option', { name: 'Smoke · suite 22222222' })).toHaveValue('22222222-bbb');
  expect(screen.getByRole('option', { name: 'Login' })).toHaveValue('bar');
});

it.each(['Folder', 'Suite'])('marks a removed %s and lets the user clear only that filter', (label) => {
  const { rerender } = render(view());
  fireEvent.change(screen.getByLabelText('Folder'), { target: { value: 'foo' } });
  fireEvent.change(screen.getByLabelText('Suite'), { target: { value: 'bar' } });
  const field = screen.getByLabelText(label);
  const directory = label === 'Folder' ? folders : suites;
  directory.mockReturnValue({ currentData: [] });
  rerender(view());
  expect(field).toHaveDisplayValue(`Unavailable ${label.toLowerCase()}`);
  expect(screen.getByRole('alert')).toHaveTextContent('Change or clear');
  expect(screen.queryByText('60%')).toBeNull();
  expect(query).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ skip: true }));
  expect(authors).toHaveBeenLastCalledWith(expect.anything(), { skip: true });
  fireEvent.change(field, { target: { value: '' } });
  const remaining = label === 'Folder' ? { suiteId: 'bar' } : { folderId: 'foo' };
  expect(query).toHaveBeenLastCalledWith({ projectId: 'one', ...remaining }, expect.objectContaining({ skip: false }));
  expect(screen.getByText('60%')).toBeVisible();
});

it('hides prior results on error and retries the active scope', () => {
  const { rerender } = render(view());
  fireEvent.change(screen.getByLabelText('Folder'), { target: { value: 'foo' } });
  query.mockReturnValue({ isError: true, currentData: counts, refetch: retry });
  rerender(view());
  expect(screen.queryByText('60%')).toBeNull();
  expect(screen.getByLabelText('Folder')).toHaveValue('foo');
  fireEvent.click(screen.getByText('Retry'));
  expect(retry).toHaveBeenCalledOnce();
  query.mockReturnValue({ error: { status: 403 }, currentData: counts, isError: true });
  rerender(view());
  expect(screen.queryByLabelText('Folder')).toBeNull();
  expect(screen.queryByText('60%')).toBeNull();
});
