// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useState } from 'react';

import {
  usePatchApiV2ProjectsByProjectIdScenarioTagsAndTagIdMutation,
  usePostApiV2ProjectsByProjectIdScenarioTagsMutation,
  type ManagedScenarioTag,
} from '@/redux/apis/generatedApi';
import { tagNameLengthError } from '@/components/test-scenarios/tags/tagUtils';

import type { TagRequest } from './useTagRequest';

export type TagEditorDraft = { tag?: ManagedScenarioTag; name: string; description: string };

export function useTagEditor(projectId: string, tags: ManagedScenarioTag[], refetch: () => void, request: TagRequest) {
  const [create] = usePostApiV2ProjectsByProjectIdScenarioTagsMutation();
  const [edit] = usePatchApiV2ProjectsByProjectIdScenarioTagsAndTagIdMutation();
  const [editor, setEditor] = useState<TagEditorDraft>();
  const duplicate =
    editor &&
    tags.find((tag) => tag.id !== editor.tag?.id && tag.name.toLowerCase() === editor.name.trim().toLowerCase());
  const nameError =
    (editor && tagNameLengthError(editor.name)) ??
    (duplicate && `A tag named "${duplicate.name}" already exists. Tag names are not case-sensitive.`);
  function startEditor(tag?: ManagedScenarioTag) {
    setEditor({ tag, name: tag?.name ?? '', description: tag?.description ?? '' });
  }
  async function save() {
    if (!editor || !editor.name.trim() || nameError) return;
    const body = { name: editor.name.trim(), description: editor.description.trim() };
    await request(async () => {
      try {
        if (editor.tag) await edit({ projectId, tagId: editor.tag.id, body }).unwrap();
        else await create({ projectId, body }).unwrap();
      } catch (cause) {
        void refetch();
        throw cause;
      }
      setEditor(undefined);
    });
  }
  return { editor, setEditor, nameError, startEditor, save };
}
