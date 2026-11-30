// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Box, Button, HStack, IconButton, Input, InputGroup, Stack, Text } from '@chakra-ui/react';
import { FiPlus, FiSearch, FiX } from 'react-icons/fi';

import { matchingTags, toggleTag } from '@/components/test-scenarios/tags/tagUtils';
import { Dialog, DialogBody, DialogFooter } from '@/components/ui/dialog';
import { useGetApiV2ProjectsByProjectIdScenarioTagsQuery, type ManagedScenarioTag } from '@/redux/apis/generatedApi';

import { useTagDeletion } from './hooks/useTagDeletion';
import { useTagEditor } from './hooks/useTagEditor';
import { useTagRequest } from './hooks/useTagRequest';
import { TagEditorForm } from './TagEditorForm';
import { TagsTable } from './TagsTable';

interface Props {
  projectId: string;
  closeDialog: () => void;
  onReturn?: () => void;
}

function getDeletionImpactMessage(affectedCount: number, tagCount: number) {
  if (affectedCount === 0) return tagCount === 1 ? 'No scenario uses it.' : 'No scenarios use these tags.';
  const subject = affectedCount === 1 ? 'scenario' : 'scenarios';
  const target = tagCount === 1 ? 'this tag' : 'one or more of these tags';
  return `${affectedCount} ${subject} will lose ${target}.`;
}

export function ManageTagsDialog({ projectId, closeDialog, onReturn }: Props) {
  const {
    currentData: tags = [],
    isLoading,
    isError,
    refetch,
  } = useGetApiV2ProjectsByProjectIdScenarioTagsQuery({ projectId });
  const [search, setSearch] = useState('');
  const [checked, setChecked] = useState<string[]>([]);
  const { request, error, clearError, busy, isBusy } = useTagRequest();
  const {
    editor,
    setEditor,
    startEditor: openEditor,
    duplicateMessage,
    save,
  } = useTagEditor(projectId, tags, refetch, request);
  const {
    confirmation,
    undo,
    startDeletion,
    confirmDeletion,
    undoDeletion,
    retryPreview,
    cancelDeletion,
    dismissUndo,
  } = useTagDeletion({ projectId, checked, search, setChecked, setSearch, refetch, request });
  const searchInput = useRef<HTMLInputElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const matches = matchingTags(tags, search);
  const checkedIds = new Set(checked);
  const selected = tags.filter((tag) => checkedIds.has(tag.id));
  const matchingChecked = matches.filter((tag) => checkedIds.has(tag.id)).length;
  const allMatchesChecked = matches.length > 0 && matchingChecked === matches.length;
  const screen = editor ? 'editor' : confirmation ? 'confirmation' : 'list';
  useEffect(() => {
    if (screen === 'editor') nameInput.current?.focus();
    if (screen === 'confirmation') cancelButton.current?.focus();
    if (screen === 'list') searchInput.current?.focus();
  }, [screen]);

  function act() {
    dismissUndo();
    clearError();
  }
  function handleDialogClose() {
    if (isBusy()) return;
    if (screen !== 'list') {
      cancel();
      return;
    }
    closeDialog();
    onReturn?.();
  }
  function cancel() {
    setEditor(undefined);
    cancelDeletion();
    act();
  }
  function selectMatches() {
    act();
    const matched = new Set(matches.map((tag) => tag.id));
    setChecked(allMatchesChecked ? checked.filter((id) => !matched.has(id)) : [...new Set([...checked, ...matched])]);
  }
  function startEditor(tag?: ManagedScenarioTag) {
    act();
    openEditor(tag);
  }
  function handleListClickCapture(event: MouseEvent) {
    if (undo && !(event.target as Element).closest('[data-tag-undo]')) dismissUndo();
  }
  function handleToggleTag(id: string) {
    act();
    setChecked((current) => toggleTag(current, id));
  }
  const tagNamesLabel = confirmation?.tags
    .map((tag) => `“${tags.find((current) => current.id === tag.id)?.name ?? tag.name}”`)
    .join(', ');
  const count = confirmation?.tags.length ?? 0;
  const isNewTag = !!editor && !editor.tag;
  const title = editor
    ? editor.tag
      ? 'Edit tag'
      : 'New tag'
    : confirmation
      ? count === 1
        ? 'Delete tag'
        : `Delete ${count} tags`
      : 'Tags';
  return (
    <Dialog
      title={title}
      onClose={handleDialogClose}
      initialFocusEl={() => searchInput.current}
      size="md"
      contentProps={
        screen === 'list' || isNewTag
          ? {
              w: 'calc(100vw - 24px)',
              maxW: isNewTag ? '480px' : '880px',
              maxH: 'calc(100dvh - 24px)',
              bg: 'bg.panel',
              borderRadius: '16px',
            }
          : { maxW: 'min(560px, calc(100vw - 24px))' }
      }
      headerProps={
        screen === 'list' ? { px: 6, py: 6, borderBottomWidth: '1px' } : isNewTag ? { px: 6, pt: 6, pb: 4 } : undefined
      }
      closeTriggerProps={screen === 'list' ? { top: 5, insetEnd: 6 } : isNewTag ? { display: 'none' } : undefined}
    >
      <DialogBody {...(screen === 'list' ? { px: 6, py: 4 } : isNewTag ? { px: 6, pt: 0, pb: 6 } : { pb: 5 })}>
        {screen === 'list' && (
          <Box asChild minW={0}>
            <fieldset disabled={busy}>
              <Stack gap={4} onClickCapture={handleListClickCapture}>
                <HStack justify="space-between">
                  <InputGroup maxW="440px" minW={0} startElement={<FiSearch />}>
                    <Input
                      ref={searchInput}
                      aria-label="Search tags"
                      placeholder="Search by name or description"
                      borderRadius="lg"
                      value={search}
                      onChange={(event) => {
                        act();
                        setSearch(event.target.value);
                      }}
                    />
                  </InputGroup>
                  <Button variant="primary" borderRadius="lg" onClick={() => startEditor()}>
                    <FiPlus />
                    New tag
                  </Button>
                </HStack>
                {selected.length > 0 && (
                  <HStack p={2} bg="bg.subtle" borderRadius="md" wrap="wrap">
                    <Text fontSize="sm">{selected.length} selected</Text>
                    {!allMatchesChecked && matches.length > 0 && (
                      <Button variant="ghost" size="xs" onClick={selectMatches}>
                        Select all {matches.length}
                      </Button>
                    )}
                    <Button variant="ghost" size="xs" onClick={() => startDeletion(selected)}>
                      Delete selected
                    </Button>
                    <IconButton
                      ml="auto"
                      variant="ghost"
                      size="xs"
                      aria-label="Clear tag selection"
                      onClick={() => {
                        act();
                        setChecked([]);
                      }}
                    >
                      <FiX />
                    </IconButton>
                  </HStack>
                )}
                {isLoading && <Text>Loading tags…</Text>}
                {isError && (
                  <HStack>
                    <Text role="alert">Tags could not be loaded.</Text>
                    <Button
                      size="xs"
                      onClick={() => {
                        act();
                        void refetch();
                      }}
                    >
                      Retry
                    </Button>
                  </HStack>
                )}
                <TagsTable
                  matches={matches}
                  checkedIds={checkedIds}
                  matchingChecked={matchingChecked}
                  allMatchesChecked={allMatchesChecked}
                  emptyMessage={
                    !isLoading && !isError && !matches.length ? (search ? 'No matching tags' : 'No tags') : undefined
                  }
                  selectMatches={selectMatches}
                  handleToggleTag={handleToggleTag}
                  startEditor={startEditor}
                  startDeletion={startDeletion}
                />
                {undo && (
                  <HStack bg="bg.subtle" borderRadius="md" px={3} py={1} justify="space-between">
                    <Text role="status" fontSize="sm">
                      {undo.count === 1 ? 'Tag deleted' : `${undo.count} tags deleted`}
                    </Text>
                    <Button data-tag-undo size="sm" variant="ghost" disabled={busy} onClick={undoDeletion}>
                      Undo
                    </Button>
                  </HStack>
                )}
              </Stack>
            </fieldset>
          </Box>
        )}
        {editor && (
          <TagEditorForm
            editor={editor}
            nameInput={nameInput}
            busy={busy}
            duplicateMessage={duplicateMessage}
            onNameChange={(name) => {
              clearError();
              setEditor({ ...editor, name });
            }}
            onDescriptionChange={(description) => setEditor({ ...editor, description })}
            onCancel={cancel}
            onSave={save}
          />
        )}
        {confirmation && (
          <Stack gap={3}>
            <Text overflowWrap="anywhere">Delete {tagNamesLabel}?</Text>
            {confirmation.impact ? (
              <Text>
                {getDeletionImpactMessage(confirmation.impact.affectedCount, count)} The scenarios themselves will be
                kept.
              </Text>
            ) : busy ? (
              <Text>Checking affected scenarios…</Text>
            ) : (
              <Button size="sm" onClick={retryPreview}>
                Retry preview
              </Button>
            )}
            <HStack justify="flex-end">
              <Button ref={cancelButton} size="sm" variant="outline" disabled={busy} onClick={cancel}>
                Cancel
              </Button>
              <Button
                size="sm"
                colorPalette="red"
                disabled={busy || !confirmation.impact}
                onClick={() => void confirmDeletion()}
              >
                {title}
              </Button>
            </HStack>
          </Stack>
        )}
        {error && error !== duplicateMessage && (
          <Text mt={2} role="alert" fontSize="sm" color="fg.error">
            {error}
          </Text>
        )}
      </DialogBody>
      {screen === 'list' && (
        <DialogFooter borderTopWidth="1px" px={6} py={5} justifyContent="space-between">
          <Text fontSize="sm" color="text.secondary">
            {search.trim() ? `${matches.length} of ` : ''}
            {tags.length} {tags.length === 1 ? 'tag' : 'tags'}
          </Text>
          <Button variant="outline" borderRadius="lg" disabled={busy} onClick={handleDialogClose}>
            Done
          </Button>
        </DialogFooter>
      )}
    </Dialog>
  );
}
