// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import * as tags from '@/components/test-scenarios/tags';
import * as extended from '@/redux/apis/extendedApi';
import * as generated from '@/redux/apis/generatedApi';
import { store } from '@/redux/store';
import {
  AutomationCoverageWidget,
  type CoverageFilters,
} from '@/components/dashboard/components/AutomationCoverageWidget';

vi.hoisted(() => vi.stubEnv('VITE_API_URL', 'http://localhost'));
afterAll(() => vi.unstubAllEnvs());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  store.dispatch(generated.generatedApi.util.resetApiState());
});

function Widget({ projectId, period }: { projectId: string; period: string }) {
  const [filters, setFilters] = useState<CoverageFilters>({});
  return <AutomationCoverageWidget projectId={projectId} period={period} filters={filters} setFilters={setFilters} />;
}
const view = (id = 'one', period = '1') => (
  <Provider store={store}>
    <ChakraProvider>
      <Widget key={id} projectId={id} period={period} />
    </ChakraProvider>
  </Provider>
);
const counts = { total: 5, automated: 3, manual: 2 };

describe('coverage with the API cache', () => {
  let total: number;
  let tagName: string;
  let denied: string | undefined;
  beforeEach(() => {
    total = 5;
    tagName = 'Smoke';
    denied = undefined;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (request) => {
      const { pathname } = new URL((request as Request).url);
      const endpoint = pathname.split('/').at(-1);
      if (endpoint === denied) return Response.json({ error: 'Access denied' }, { status: 403 });
      switch (endpoint) {
        case 'automation-coverage':
          return Response.json({ total, automated: 3, manual: total - 3 });
        case 'authors':
          return Response.json({
            authors: [{ id: 'alice', name: 'Alice', email: 'alice@example.com', scenarioCount: total }],
          });
        case 'test-scenario-folders':
          return Response.json([{ id: 'foo', name: 'Folder A' }]);
        case 'options':
          return Response.json([{ id: 'bar', name: 'Suite A' }]);
        case 'scenario-tags':
          return Response.json([{ id: 'tag', name: tagName, description: '' }]);
        default:
          throw new Error(`Unexpected request to ${pathname}`);
      }
    });
  });

  it('changes the creation period for coverage and author counts without clearing the suite', async () => {
    total = 6;
    const { rerender } = render(view('one', '30'));
    await screen.findByRole('option', { name: 'Suite A' });
    fireEvent.change(screen.getByLabelText('Suite'), { target: { value: 'bar' } });
    expect(await screen.findByText('50%')).toBeVisible();

    total = 3;
    rerender(view('one', '7'));
    expect(await screen.findByText('100%')).toBeVisible();
    expect(screen.getByLabelText('Suite')).toHaveValue('bar');
    fireEvent.click(screen.getByText('Clear selection'));
    await screen.findByText('100%');

    const requests = vi.mocked(fetch).mock.calls.map(([request]) => new URL((request as Request).url));
    for (const endpoint of ['automation-coverage', 'authors']) {
      const scopes = requests
        .filter(({ pathname }) => pathname.endsWith('/' + endpoint))
        .map(({ searchParams }) => Object.fromEntries(searchParams));
      expect(scopes).toContainEqual({ projectId: 'one', period: '30', suiteId: 'bar' });
      expect(scopes).toContainEqual({ projectId: 'one', period: '7', suiteId: 'bar' });
      expect(scopes.at(-1)).toEqual({ projectId: 'one', period: '7' });
    }
  });

  it('refreshes author counts when returning with cached results', async () => {
    const first = render(view());
    fireEvent.click(await screen.findByRole('button', { name: 'Author' }));
    await waitFor(() => expect(screen.getByText('5')).toBeVisible());
    first.unmount();
    total = 8;
    render(view());
    expect(await screen.findByText('37.5%')).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Author' }));
    await waitFor(() => expect(screen.getByText('8')).toBeVisible());
  });

  it('fetches tags lazily and refreshes the cached directory on reopening the filter', async () => {
    render(view());
    await screen.findByText('60%');
    const tagRequests = () =>
      vi.mocked(fetch).mock.calls.filter(([request]) => (request as Request).url.endsWith('/scenario-tags'));
    expect(tagRequests()).toHaveLength(0);

    fireEvent.click(screen.getByRole('button', { name: 'Tags' }));
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Smoke' }));
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    expect(tagRequests()).toHaveLength(1);

    tagName = 'Regression';
    fireEvent.click(screen.getByRole('button', { name: 'Tags: Smoke' }));
    expect(await screen.findByRole('checkbox', { name: 'Regression' })).toBeChecked();
    expect(screen.getByRole('button', { name: 'Tags: Regression' })).toBeVisible();
    expect(tagRequests()).toHaveLength(2);
  });

  it('hides cached data on a forbidden tag lookup and recovers without the previous selection', async () => {
    render(view());
    await screen.findByRole('option', { name: 'Suite A' });
    fireEvent.change(screen.getByLabelText('Suite'), { target: { value: 'bar' } });
    expect(await screen.findByText('60%')).toBeVisible();
    denied = 'scenario-tags';
    fireEvent.click(screen.getByRole('button', { name: 'Tags' }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Project access unavailable'));
    expect(screen.queryByRole('group', { name: 'Scenario filters' })).toBeNull();
    expect(screen.queryByText('60%')).toBeNull();
    const retry = screen.getByRole('button', { name: 'Retry' });
    await waitFor(() => expect(retry).toBeEnabled());
    denied = undefined;
    fireEvent.click(retry);
    expect(await screen.findByLabelText('Suite')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Clear selection' })).toHaveAttribute('aria-disabled', 'true');
    expect(await screen.findByText('60%')).toBeVisible();
  });
});

describe('AutomationCoverageWidget', () => {
  const query = vi.fn();
  const retry = vi.fn();
  const folders = vi.fn();
  const suites = vi.fn();
  const authors = vi.fn();

  beforeEach(() => {
    vi.spyOn(extended, 'useGetApiV2TestScenariosAutomationCoverageQuery').mockImplementation(query);
    vi.spyOn(extended, 'useGetApiV2TestScenarioFoldersQuery').mockImplementation(folders);
    vi.spyOn(extended, 'useGetApiV2TestSuitesOptionsQuery').mockImplementation(suites);
    vi.spyOn(generated, 'useGetApiV2TestScenariosAuthorsQuery').mockImplementation(authors);
    vi.spyOn(tags, 'TagFilter').mockImplementation(({ onChange }) => (
      <button onClick={() => onChange(['z', 'a', 'z'])}>Tags</button>
    ));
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
      { projectId: 'one', period: '1', folderId: 'foo', suiteId: 'bar', tagIds: 'a,z' },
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
    expect(query).toHaveBeenLastCalledWith({ projectId: 'two', period: '1' }, expect.anything());
  });

  it('scopes author counts by every other filter and excludes the author selection', async () => {
    const { rerender } = render(view());
    fireEvent.change(screen.getByLabelText('Folder'), { target: { value: 'foo' } });
    fireEvent.change(screen.getByLabelText('Suite'), { target: { value: 'bar' } });
    fireEvent.click(screen.getByText('Tags'));
    fireEvent.click(screen.getByRole('button', { name: 'Priority' }));
    fireEvent.click(await screen.findByRole('checkbox', { name: 'High' }));
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    const scoped = { projectId: 'one', period: '1', folderId: 'foo', suiteId: 'bar', priority: 'high', tagIds: 'a,z' };
    expect(authors).toHaveBeenLastCalledWith(scoped, { skip: false, refetchOnMountOrArgChange: true });
    const currentData = { authors: [{ id: 'a1', name: 'Alice', email: 'alice@example.com', scenarioCount: 3 }] };
    authors.mockReturnValue({ currentData });
    rerender(view());
    fireEvent.click(screen.getByRole('button', { name: 'Author' }));
    const alice = await screen.findByRole('checkbox', { name: 'Alice' });
    expect(screen.getByText('3')).toBeVisible();
    fireEvent.click(alice);
    expect(authors).toHaveBeenLastCalledWith(scoped, { skip: false, refetchOnMountOrArgChange: true });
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
    expect(authors).toHaveBeenLastCalledWith(expect.anything(), expect.objectContaining({ skip: true }));
    fireEvent.change(field, { target: { value: '' } });
    const remaining = label === 'Folder' ? { suiteId: 'bar' } : { folderId: 'foo' };
    expect(query).toHaveBeenLastCalledWith(
      { projectId: 'one', period: '1', ...remaining },
      expect.objectContaining({ skip: false }),
    );
    expect(screen.getByText('60%')).toBeVisible();
  });

  it.each([
    ['folders', folders, 403],
    ['suites', suites, 401],
    ['authors', authors, 403],
    ['coverage', query, 403],
  ] as const)('hides cached figures and filter options on access loss from %s', (_, request, status) => {
    const { rerender } = render(view());
    fireEvent.change(screen.getByLabelText('Suite'), { target: { value: 'bar' } });
    request.mockReturnValue({ ...request.mock.results.at(-1)?.value, error: { status }, isError: true });
    rerender(view());
    expect(screen.queryByLabelText('Folder')).toBeNull();
    expect(screen.queryByText('60%')).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent('Project access unavailable');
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
});
