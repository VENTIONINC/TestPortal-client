// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useMemo, useSyncExternalStore } from 'react';

type ScopeId = string | null | undefined;

const parseCollapsedIds = (raw: string | null): Set<string> => {
  try {
    const ids: unknown = raw === null ? null : JSON.parse(raw);
    if (Array.isArray(ids) && ids.every((id) => typeof id === 'string' && id.trim().length > 0)) {
      return new Set(ids);
    }
  } catch {
    // Malformed preferences start expanded.
  }
  return new Set();
};

const createPreference = (userId: ScopeId, projectId: ScopeId) => {
  const key =
    userId && projectId
      ? `testportal:scenario-folders:collapsed:v1:${encodeURIComponent(userId)}:${encodeURIComponent(projectId)}`
      : null;
  let collapsedIds: ReadonlySet<string> = new Set();
  let lastStored: string | null = null;
  const refreshFromStorage = () => {
    if (!key) return;
    try {
      const raw = localStorage.getItem(key);
      if (raw !== lastStored) {
        collapsedIds = parseCollapsedIds(raw);
        lastStored = raw;
      }
    } catch {
      // Keep using the in-memory preference while storage is unavailable.
    }
  };
  refreshFromStorage();
  const listeners = new Set<() => void>();

  return {
    getSnapshot: () => collapsedIds,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setCollapsedIds(update: (previous: ReadonlySet<string>) => Set<string>) {
      refreshFromStorage();
      collapsedIds = update(collapsedIds);
      if (key) {
        try {
          const raw = JSON.stringify([...collapsedIds]);
          localStorage.setItem(key, raw);
          lastStored = raw;
        } catch {
          // Keep this scope's in-memory preference if the write fails.
        }
      }
      listeners.forEach((listener) => listener());
    },
  };
};

export const useFolderExpansion = (userId: ScopeId, projectId: ScopeId) => {
  const preference = useMemo(() => createPreference(userId, projectId), [userId, projectId]);
  const collapsedIds = useSyncExternalStore(preference.subscribe, preference.getSnapshot, preference.getSnapshot);

  return { collapsedIds, setCollapsedIds: preference.setCollapsedIds };
};
