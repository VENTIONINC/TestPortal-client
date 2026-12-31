// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useState } from 'react';

import { removeDeletedFilters } from '@/components/test-scenarios/tags/tagUtils';
import { createUuid } from '@/utils/createUuid';
import {
  usePostApiV2ProjectsByProjectIdScenarioTagsDeletionPreviewMutation,
  usePostApiV2ProjectsByProjectIdScenarioTagsDeletionMutation,
  usePostApiV2ProjectsByProjectIdScenarioTagsDeletionUndoMutation,
  type ManagedScenarioTag,
  type PostApiV2ProjectsByProjectIdScenarioTagsDeletionPreviewApiResponse as Impact,
} from '@/redux/apis/generatedApi';

import type { TagRequest } from './useTagRequest';

type Confirmation = { tags: ManagedScenarioTag[]; operationId: string; impact?: Impact };
type Undo = {
  operationId: string;
  count: number;
  search: string;
  checked: string[];
  restoreFilters: ReturnType<typeof removeDeletedFilters>;
};

interface Props {
  projectId: string;
  checked: string[];
  search: string;
  setChecked: (ids: string[]) => void;
  setSearch: (search: string) => void;
  refetch: () => void;
  request: TagRequest;
}

export function useTagDeletion({ projectId, checked, search, setChecked, setSearch, refetch, request }: Props) {
  const [preview] = usePostApiV2ProjectsByProjectIdScenarioTagsDeletionPreviewMutation();
  const [remove] = usePostApiV2ProjectsByProjectIdScenarioTagsDeletionMutation();
  const [restore] = usePostApiV2ProjectsByProjectIdScenarioTagsDeletionUndoMutation();
  const [confirmation, setConfirmation] = useState<Confirmation>();
  const [undo, setUndo] = useState<Undo>();
  async function loadPreview(next: Confirmation) {
    setConfirmation({ ...next, impact: undefined });
    const impact = await preview({ projectId, body: { tagIds: next.tags.map((tag) => tag.id) } }).unwrap();
    setConfirmation({ ...next, impact });
  }
  function startDeletion(targets: ManagedScenarioTag[]) {
    setUndo(undefined);
    void request(() => loadPreview({ tags: targets, operationId: createUuid() }));
  }
  async function confirmDeletion() {
    if (!confirmation?.impact) return;
    const { tags: targets, operationId, impact } = confirmation;
    const tagIds = targets.map((tag) => tag.id);
    await request(async () => {
      try {
        await remove({ projectId, body: { tagIds, operationId, revision: impact.revision } }).unwrap();
      } catch (cause) {
        if (cause && typeof cause === 'object' && 'status' in cause && cause.status === 409) {
          await loadPreview(confirmation);
          void refetch();
        }
        throw cause;
      }
      const restoreFilters = removeDeletedFilters(projectId, tagIds);
      setUndo({ count: targets.length, operationId, checked, search, restoreFilters });
      setChecked(checked.filter((id) => !tagIds.includes(id)));
      setConfirmation(undefined);
    });
  }
  function undoDeletion() {
    if (!undo) return;
    void request(async () => {
      // Invalidation can start the next detail request before unwrap resolves.
      const undoStartedAt = Date.now();
      await restore({ projectId, body: { operationId: undo.operationId } }).unwrap();
      undo.restoreFilters(undoStartedAt);
      setChecked(undo.checked);
      setSearch(undo.search);
      setUndo(undefined);
    });
  }
  function retryPreview() {
    if (confirmation) void request(() => loadPreview(confirmation));
  }
  return {
    confirmation,
    undo,
    startDeletion,
    confirmDeletion,
    undoDeletion,
    retryPreview,
    cancelDeletion: () => setConfirmation(undefined),
    dismissUndo: () => setUndo(undefined),
  };
}
