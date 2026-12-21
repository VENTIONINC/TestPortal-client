// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useManualRunScenarioFilters } from '@/components/manual-test-runs/components/ManualTestRunWorkspace/hooks/useManualRunScenarioFilters';
import { removeDeletedFilters } from '@/components/test-scenarios/tags/tagUtils';
import type { ManualTestRunScenarioRead } from '@/redux/apis/generatedApi';

const tag = { id: 'm', name: 'M1', description: '' };
const row = {
  id: '1',
  title: 'Guest',
  sourceScenarioKey: 'KEY',
  result: 'passed',
  folderPath: 'A',
  assigneeId: 'u',
  tags: [tag],
} as ManualTestRunScenarioRead;
const second = { ...row, id: '2', folderPath: 'B', assigneeId: null, tags: [] };
const initial = {
  project: 'p',
  id: 'a',
  rows: [row, second] as ManualTestRunScenarioRead[] | undefined,
  refreshing: false,
};
function mount() {
  return renderHook(({ project, id, rows, refreshing }) => useManualRunScenarioFilters(project, id, rows, refreshing), {
    initialProps: initial,
  });
}

describe('manual run visits', () => {
  it('starts fresh per project or mount and forgets deleted runs', () => {
    const { result, rerender, unmount } = mount();
    act(() => result.current.setStatusFilter(['failed']));
    rerender({ ...initial, id: 'b' });
    expect(result.current.hasFilters).toBe(false);
    act(() => result.current.setStatusFilter(['passed']));
    act(() => result.current.forgetRun());
    rerender(initial);
    expect(result.current.statusFilter).toEqual(['failed']);
    rerender({ ...initial, id: 'b' });
    expect(result.current.hasFilters).toBe(false);
    rerender({ ...initial, project: 'q' });
    rerender(initial);
    expect(result.current.hasFilters).toBe(false);
    act(() => result.current.setStatusFilter(['passed']));
    unmount();
    expect(mount().result.current.hasFilters).toBe(false);
  });
  it('resets just the current run while retaining its search', () => {
    const { result, rerender } = mount();
    act(() => result.current.setStatusFilter(['failed']));
    rerender({ ...initial, id: 'b' });
    act(() => {
      result.current.setTagFilter(['m']);
      result.current.setScenarioSearch('guest');
    });
    act(() => result.current.resetFilters());
    expect(result.current.hasFilters).toBe(false);
    expect(result.current.scenarioSearch).toBe('guest');
    rerender(initial);
    expect(result.current.statusFilter).toEqual(['failed']);
    expect(result.current.scenarioSearch).toBe('');
    rerender({ ...initial, id: 'b' });
    expect(result.current.hasFilters).toBe(false);
  });

  it('keeps choices through unknown data and zero matches, prunes only obsolete keys on refresh', () => {
    const { result, rerender } = mount();
    act(() => {
      result.current.setStatusFilter(['skipped']);
      result.current.setFolderFilter(['A', 'B']);
      result.current.setAssigneeFilter(['u']);
      result.current.setTagFilter(['m']);
    });
    expect(result.current.filteredScenarios).toHaveLength(0);
    rerender({ ...initial, rows: undefined });
    rerender({ ...initial, rows: [second], refreshing: true });
    rerender(initial);
    expect(result.current.tagFilter).toEqual(['m']);
    expect(result.current.assigneeFilter).toEqual(['u']);
    expect(result.current.folderFilter).toEqual(['A', 'B']);
    rerender({ ...initial, rows: [second] });
    expect(result.current.folderFilter).toEqual(['B']);
    expect(result.current.assigneeFilter).toEqual([]);
    expect(result.current.tagFilter).toEqual([]);
    expect(result.current.statusFilter).toEqual(['skipped']);
    rerender(initial);
    expect(result.current.tagFilter).toEqual([]);
  });
});

it('restores a deletion to affected runs only after delayed detail refresh, preserving unrelated choices', () => {
  const { result, rerender } = mount();
  const m2 = { ...tag, id: 'm2', name: 'M2' };
  const both = { ...initial, rows: [{ ...row, tags: [tag, m2] }] };
  rerender(both);
  act(() => result.current.setTagFilter(['m', 'm2']));
  rerender({ ...initial, id: 'b' });
  act(() => result.current.setTagFilter(['m']));
  act(() => {
    removeDeletedFilters('q', ['m']);
  });
  expect(result.current.tagFilter).toEqual(['m']);
  let undo!: () => void;
  act(() => {
    undo = removeDeletedFilters('p', ['m']);
  });
  expect(result.current.tagFilter).toEqual([]);
  rerender(both);
  expect(result.current.tagFilter).toEqual(['m2']);
  rerender({ ...initial, rows: [{ ...row, tags: [m2] }] });
  act(undo);
  expect(result.current.tagFilter).toEqual(['m2']);
  rerender({ ...both, refreshing: true });
  rerender(both);
  expect(result.current.tagFilter).toEqual(['m2', 'm']);
  rerender({ ...initial, id: 'b', rows: [{ ...row, tags: [{ ...tag, name: 'Updated' }] }] });
  expect(result.current.tagOptions[0].name).toBe('Updated');
  expect(result.current.tagFilter).toEqual(['m']);
  act(() => {
    undo = removeDeletedFilters('p', ['m']);
  });
  rerender({ ...initial, project: 'q' });
  act(undo);
  expect(result.current.hasFilters).toBe(false);
});
