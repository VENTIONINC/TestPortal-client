// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';

import {
  emptyFilters,
  filterRun,
  runOptions,
  validFilters,
} from '@/components/manual-test-runs/components/ManualTestRunWorkspace/hooks/manualRunFilters';

const m1 = { id: 'm', name: 'M1', description: 'Release' };
const ac = { id: 'ac', name: 'AC-21', description: '' };
const row = {
  title: 'Guest checkout',
  sourceScenarioKey: 'CHK-001',
  result: 'passed' as const,
  folderPath: 'Checkout / Payments',
  assigneeId: 'a',
  assignee: { id: 'a', name: 'Anna', email: 'a@example.org' },
  tags: [m1],
};
const other = {
  ...row,
  title: 'Account',
  sourceScenarioKey: 'ACC-002',
  result: 'failed' as const,
  folderPath: null,
  assigneeId: null,
  assignee: null,
  tags: [ac],
};

describe('manual run scenario filters', () => {
  it('uses only exact represented paths and people, and always offers five statuses', () => {
    const rows = Array(30).fill(row);
    const result = filterRun(rows, runOptions(rows), emptyFilters, '');
    expect(result.statusOptions.map((o) => o.label)).toEqual(['Untested', 'Passed', 'Failed', 'Blocked', 'Skipped']);
    expect(result.folderOptions).toEqual([{ value: row.folderPath, label: row.folderPath, count: 30 }]);
    expect(result.assigneeOptions).toEqual([{ value: 'a', label: 'Anna', count: 30 }]);
    const both = [...rows, other];
    const page = filterRun(both, runOptions(both), emptyFilters, '');
    expect(page.folderOptions.map((o) => o.label)).toEqual([row.folderPath, 'Unfiled']);
    expect(page.assigneeOptions.map((o) => o.label)).toEqual(['Anna', 'Unassigned']);
  });

  it('deduplicates summaries, includes a tag from a later page and never borrows tags from other runs', () => {
    expect([...runOptions([row]).tags.values()]).toEqual([m1]);
    expect([...runOptions([...Array(30).fill(row), other]).tags.values()]).toEqual([m1, ac]);
    expect(runOptions([{ ...row, tags: [] }]).tags.size).toBe(0);
  });

  it('applies OR within and AND across fields, counting once per scenario before its own field', () => {
    const rows = [{ ...row, tags: [m1, m1, ac] }, other, { ...row, folderPath: 'Checkout', tags: [ac] }];
    const options = runOptions(rows);
    const criteria = { status: ['passed'], folder: [row.folderPath], assignee: ['a'], tags: ['m', 'ac'] };
    const matches = filterRun(rows, options, criteria, '');
    expect(matches.filteredScenarios).toEqual([rows[0]]);
    expect(matches.tagCounts).toEqual({ m: 1, ac: 1 });
    expect(matches.folderOptions.map((o) => o.count)).toEqual([1, 0, 1]);
    const passed = filterRun(rows, options, { ...emptyFilters, status: ['passed'] }, '');
    expect(passed.statusOptions.map((o) => o.count)).toEqual([0, 2, 1, 0, 0]);
    expect(passed.assigneeOptions.map((o) => o.count)).toEqual([2, 0]);
    const byTag = filterRun(rows, options, { ...emptyFilters, tags: ['m'] }, '');
    expect(byTag.tagCounts).toEqual({ m: 1, ac: 3 });
    expect(byTag.statusOptions.map((o) => o.count)).toEqual([0, 1, 0, 0, 0]);
    expect(filterRun(rows, options, { ...emptyFilters, folder: ['Checkout'] }, '').filteredScenarios).toEqual([
      rows[2],
    ]);
  });

  it('keeps represented zeroes and searches partial titles and captured keys', () => {
    const rows = [row, other];
    for (const text of [' GUE ', 'k-00']) {
      const match = filterRun(rows, runOptions(rows), emptyFilters, text);
      expect(match.filteredScenarios).toEqual([row]);
      expect(match.tagCounts).toEqual({ m: 1, ac: 0 });
    }
    const selected = { ...emptyFilters, tags: ['ac'] };
    expect(validFilters(selected, runOptions(rows))).toBe(selected);
    expect(filterRun(rows, runOptions(rows), selected, 'guest').filteredScenarios).toEqual([]);
  });
});
