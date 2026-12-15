// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

interface FolderCountRow {
  id: string;
  parentId: string | null;
  scenarioCount?: number;
}

/** Roll up direct scenario counts from folder rows in parent-before-child order. */
export const getFolderSubtreeCounts = (folders: readonly FolderCountRow[]): Map<string, number> => {
  const counts = new Map(folders.map((folder) => [folder.id, folder.scenarioCount ?? 0]));

  for (const { id, parentId } of [...folders].reverse()) {
    if (parentId) {
      counts.set(parentId, (counts.get(parentId) ?? 0) + (counts.get(id) ?? 0));
    }
  }

  return counts;
};
