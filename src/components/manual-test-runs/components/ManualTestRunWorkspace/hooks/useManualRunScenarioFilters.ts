// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { subscribeToTagDeletion } from '@/components/test-scenarios/tags/tagUtils';
import type { ManualTestRunRead, ManualTestRunScenarioRead } from '@/redux/apis/generatedApi';

import { emptyFilters, filterRun, runOptions, validFilters, type RunFilters } from './manualRunFilters';

const noRows: ManualTestRunScenarioRead[] = [];

type SavedRun = { filters: RunFilters; undoStartedAt?: number };

function useRunFilterMemory(projectId: string) {
  const [byRun, setByRun] = useState(new Map<string, SavedRun>());
  const latest = useRef(byRun);
  useLayoutEffect(() => {
    latest.current = byRun;
  }, [byRun]);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeToTagDeletion((project, deleted) => {
      if (project !== projectId) return;
      const removed = new Map<string, string[]>();
      const next = new Map(latest.current);
      for (const [runId, entry] of next) {
        const { filters } = entry;
        const ids = filters.tags.filter((id) => deleted.includes(id));
        if (!ids.length) continue;
        removed.set(runId, ids);
        const tags = filters.tags.filter((id) => !deleted.includes(id));
        next.set(runId, { ...entry, filters: { ...filters, tags } });
      }
      if (!removed.size) return;
      setByRun(next);
      return (undoStartedAt) => {
        if (!active) return;
        setByRun((current) => {
          const restored = new Map(current);
          for (const [runId, ids] of removed) {
            const filters = current.get(runId)?.filters;
            if (!filters) continue;
            const tags = [...new Set([...filters.tags, ...ids])];
            restored.set(runId, { filters: { ...filters, tags }, undoStartedAt });
          }
          return restored;
        });
      };
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [projectId]);
  return { byRun, setByRun };
}

export const useManualRunScenarioFilters = (
  projectId: string,
  selectedRunId: string | undefined,
  scenarios: ManualTestRunScenarioRead[] | undefined,
  refreshing = false,
  detailStartedAt = 0,
) => {
  const { byRun, setByRun } = useRunFilterMemory(projectId);
  const [scenarioSearch, setScenarioSearch] = useState('');
  const [scenarioPage, setScenarioPage] = useState(1);
  const [scenarioPageSize, setScenarioPageSize] = useState(25);
  const [selectedScenarioIds, setSelectedScenarioIds] = useState<string[]>([]);

  const rows = scenarios ?? noRows;
  const options = useMemo(() => runOptions(rows), [rows]);
  const entry = selectedRunId ? byRun.get(selectedRunId) : undefined;
  const saved = entry?.filters ?? emptyFilters;
  const filters = useMemo(() => validFilters(saved, options), [saved, options]);
  const results = useMemo(
    () => filterRun(rows, options, filters, scenarioSearch),
    [rows, options, filters, scenarioSearch],
  );

  const [visit, setVisit] = useState({ projectId, selectedRunId, saved, scenarioSearch });
  const projectChanged = visit.projectId !== projectId;
  const switched = projectChanged || visit.selectedRunId !== selectedRunId;
  if (switched || saved !== visit.saved || scenarioSearch !== visit.scenarioSearch) {
    setVisit({ projectId, selectedRunId, saved, scenarioSearch });
    if (projectChanged) {
      setByRun(new Map());
      setScenarioPageSize(25);
    }
    if (switched) setScenarioSearch('');
    setScenarioPage(1);
    setSelectedScenarioIds([]);
  }

  // A deletion response may arrive after Undo, before its invalidation starts the next request.
  const canReconcile = !refreshing && detailStartedAt >= (entry?.undoStartedAt ?? 0);
  const needsUpdate = filters !== saved || entry?.undoStartedAt !== undefined;
  if (!projectChanged && selectedRunId && scenarios && canReconcile && needsUpdate) {
    setByRun(new Map(byRun).set(selectedRunId, { filters }));
  }

  const update = (patch: Partial<RunFilters>) => {
    if (!selectedRunId) return;
    setByRun((current) => {
      const previous = current.get(selectedRunId);
      return new Map(current).set(selectedRunId, {
        filters: { ...(previous?.filters ?? emptyFilters), ...patch },
        undoStartedAt: patch.tags ? undefined : previous?.undoStartedAt,
      });
    });
  };

  // The next assignment can finish before the detail query sees this one.
  const reconcileAssignees = (updated: ManualTestRunRead) => {
    if (updated.projectId !== projectId || updated.id !== selectedRunId) return;
    setByRun((current) => {
      const entry = current.get(updated.id);
      if (!entry?.filters.assignee.length) return current;
      const { assignees } = runOptions(updated.scenarios);
      const assignee = entry.filters.assignee.filter((id) => assignees.has(id));
      if (assignee.length === entry.filters.assignee.length) return current;
      return new Map(current).set(updated.id, { ...entry, filters: { ...entry.filters, assignee } });
    });
  };

  const forgetRun = () => {
    if (!selectedRunId) return;
    setByRun((current) => {
      const next = new Map(current);
      next.delete(selectedRunId);
      return next;
    });
  };

  const { filteredScenarios } = results;
  const scenarioPageCount = Math.max(1, Math.ceil(filteredScenarios.length / scenarioPageSize));
  // Bulk actions must follow the displayed rows even while a write-triggered refresh is pending.
  useLayoutEffect(() => {
    if (!scenarios) return;
    setScenarioPage((page) => Math.min(page, scenarioPageCount));
    const matchingIds = new Set(filteredScenarios.map(({ id }) => id));
    setSelectedScenarioIds((ids) =>
      ids.every((id) => matchingIds.has(id)) ? ids : ids.filter((id) => matchingIds.has(id)),
    );
  }, [filteredScenarios, scenarioPageCount, scenarios]);
  const visibleScenarios = filteredScenarios.slice(
    (scenarioPage - 1) * scenarioPageSize,
    scenarioPage * scenarioPageSize,
  );

  return {
    ...results,
    scenarioSearch,
    setScenarioSearch,
    statusFilter: filters.status,
    setStatusFilter: (status: string[]) => update({ status }),
    folderFilter: filters.folder,
    setFolderFilter: (folder: string[]) => update({ folder }),
    assigneeFilter: filters.assignee,
    setAssigneeFilter: (assignee: string[]) => update({ assignee }),
    reconcileAssignees,
    tagFilter: filters.tags,
    setTagFilter: (tags: string[]) => update({ tags }),
    hasFilters: Object.values(filters).some((values) => values.length > 0),
    resetFilters: () => update(emptyFilters),
    forgetRun,
    scenarioPage,
    setScenarioPage,
    scenarioPageSize,
    setScenarioPageSize,
    selectedScenarioIds,
    setSelectedScenarioIds,
    scenarioPageCount,
    visibleScenarios,
  };
};
