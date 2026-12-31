// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import type { ManualTestRunScenarioRead, ScenarioTagSummary } from '@/redux/apis/generatedApi';

import { MANUAL_RUN_RESULT, UNASSIGNED_FILTER_VALUE } from '../../../constants';
import { RESULTS, resultLabels } from '../../manualRunResults';

type Scenario = Pick<
  ManualTestRunScenarioRead,
  'title' | 'sourceScenarioKey' | 'result' | 'folderPath' | 'assigneeId' | 'assignee' | 'tags'
>;

export interface RunFilters {
  status: string[];
  folder: string[];
  assignee: string[];
  tags: string[];
}

export const emptyFilters: RunFilters = { status: [], folder: [], assignee: [], tags: [] };

const folderOf = (row: Scenario) => row.folderPath ?? 'Unfiled';
const ownerOf = (row: Scenario) => row.assigneeId ?? UNASSIGNED_FILTER_VALUE;
const statuses = [MANUAL_RUN_RESULT.UNTESTED, ...RESULTS];

export function runOptions(rows: Scenario[]) {
  const folders = new Map<string, string>();
  const assignees = new Map<string, string>();
  const tags = new Map<string, ScenarioTagSummary>();
  for (const row of rows) {
    folders.set(folderOf(row), folderOf(row));
    assignees.set(ownerOf(row), row.assigneeId ? row.assignee?.name || row.assigneeId : 'Unassigned');
    for (const tag of row.tags ?? []) tags.set(tag.id, tag);
  }
  return { folders, assignees, tags };
}

export function validFilters(filters: RunFilters, options: ReturnType<typeof runOptions>): RunFilters {
  const folder = filters.folder.filter((id) => options.folders.has(id));
  const assignee = filters.assignee.filter((id) => options.assignees.has(id));
  const tags = filters.tags.filter((id) => options.tags.has(id));
  if (
    folder.length === filters.folder.length &&
    assignee.length === filters.assignee.length &&
    tags.length === filters.tags.length
  )
    return filters;
  return { status: filters.status, folder, assignee, tags };
}

export function filterRun<T extends Scenario>(
  rows: T[],
  options: ReturnType<typeof runOptions>,
  filters: RunFilters,
  search: string,
) {
  const needle = search.trim().toLocaleLowerCase();
  const status = new Set(filters.status);
  const folders = new Set(filters.folder);
  const owners = new Set(filters.assignee);
  const tags = new Set(filters.tags);
  const statusCounts = new Map<string, number>();
  const folderCounts = new Map<string, number>();
  const ownerCounts = new Map<string, number>();
  const tagCounts: Record<string, number> = Object.fromEntries([...options.tags.keys()].map((id) => [id, 0]));
  const count = (counts: Map<string, number>, id: string) => counts.set(id, (counts.get(id) ?? 0) + 1);

  const filteredScenarios = rows.filter((row) => {
    if (needle && !`${row.title} ${row.sourceScenarioKey}`.toLocaleLowerCase().includes(needle)) return false;
    const owner = ownerOf(row);
    const folder = folderOf(row);
    const tagIds = new Set((row.tags ?? []).map((tag) => tag.id));
    const matchesStatus = !status.size || status.has(row.result);
    const matchesFolder = !folders.size || folders.has(folder);
    const matchesOwner = !owners.size || owners.has(owner);
    const matchesTag = !tags.size || [...tagIds].some((id) => tags.has(id));

    // Each count ignores its own dropdown, even when several choices are checked.
    if (matchesFolder && matchesOwner && matchesTag) count(statusCounts, row.result);
    if (matchesStatus && matchesOwner && matchesTag) count(folderCounts, folder);
    if (matchesStatus && matchesFolder && matchesTag) count(ownerCounts, owner);
    if (matchesStatus && matchesFolder && matchesOwner) {
      for (const id of tagIds) tagCounts[id]++;
    }
    return matchesStatus && matchesFolder && matchesOwner && matchesTag;
  });

  const withCounts = (labels: Map<string, string>, counts: Map<string, number>) =>
    Array.from(labels, ([value, label]) => ({ value, label, count: counts.get(value) ?? 0 }));
  return {
    filteredScenarios,
    statusOptions: statuses.map((value) => ({
      value,
      label: resultLabels[value],
      count: statusCounts.get(value) ?? 0,
    })),
    folderOptions: withCounts(options.folders, folderCounts),
    assigneeOptions: withCounts(options.assignees, ownerCounts),
    tagOptions: [...options.tags.values()],
    tagCounts,
  };
}
