// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useLayoutEffect, useRef, useState } from 'react';

import type { CatalogFolderRow, TestScenarioCatalogViewProps } from '../../catalog/types';
import { getActionErrorMessage } from '../../catalog/utils';

interface FolderDraft {
  parentId: string | null;
  name: string;
  revealedIds: string[];
  error?: string;
  submitting?: boolean;
}

interface Options {
  scopeKey: string;
  rows: CatalogFolderRow[];
  create: TestScenarioCatalogViewProps['onCreateFolder'];
  onCreated: (id: string, openPath: string[]) => void;
}

export const useCatalogFolderDraft = ({ scopeKey, rows, create, onCreated }: Options) => {
  const [draft, setDraft] = useState<FolderDraft>();
  const inputRef = useRef<HTMLInputElement>(null);
  const focusRequested = useRef(false);
  const request = useRef<symbol | undefined>(undefined);

  useLayoutEffect(() => {
    setDraft(undefined);
    return () => {
      request.current = undefined;
      focusRequested.current = false;
    };
  }, [scopeKey]);

  useLayoutEffect(() => {
    if (focusRequested.current && inputRef.current) {
      focusRequested.current = false;
      inputRef.current.focus();
    }
  });

  const parentPath = (parentId: string | null) => {
    const path: string[] = [];
    let ancestor: string | null | undefined = parentId;
    while (ancestor) {
      path.push(ancestor);
      ancestor = rows.find((row) => row.id === ancestor)?.parentId;
    }
    return path;
  };

  const cancel = () => {
    request.current = undefined;
    focusRequested.current = false;
    setDraft(undefined);
  };
  const start = (parentId: string | null) => {
    const parent = rows.find((row) => row.id === parentId);
    if (parent && parent.depth >= 2) return;
    if (request.current) return;
    focusRequested.current = true;
    setDraft({ parentId, name: draft?.parentId === parentId ? draft.name : '', revealedIds: parentPath(parentId) });
  };
  const submit = async () => {
    if (!draft || request.current) return;
    const name = draft.name.trim();
    if (!name) return cancel();

    const pending = Symbol();
    request.current = pending;
    setDraft({ ...draft, error: undefined, submitting: true });
    try {
      const created = await create(name, draft.parentId);
      if (request.current !== pending) return;
      if (created && typeof created === 'object' && 'id' in created && typeof created.id === 'string') {
        onCreated(created.id, parentPath(draft.parentId));
      }
      cancel();
    } catch (error) {
      if (request.current !== pending) return;
      request.current = undefined;
      setDraft((current) => current && { ...current, error: getActionErrorMessage(error), submitting: false });
    }
  };

  return {
    draft,
    inputRef,
    releaseReveal: (id?: string) => {
      setDraft(
        (current) =>
          current && { ...current, revealedIds: id ? current.revealedIds.filter((ancestor) => ancestor !== id) : [] },
      );
    },
    start,
    cancel,
    submit,
    setName: (name: string) => setDraft((current) => current && { ...current, name }),
  };
};
