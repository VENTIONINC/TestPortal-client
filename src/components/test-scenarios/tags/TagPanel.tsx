// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { Box, Button, HStack, Input, Stack, Text } from '@chakra-ui/react';
import { FiPlus, FiSearch } from 'react-icons/fi';

import { useGetApiV2ProjectsByProjectIdScenarioTagsQuery, type ScenarioTagSummary } from '@/redux/apis/generatedApi';
import { toaster } from '@/components/ui/toaster';

import { matchingTags, tagError, tagNameLengthError } from './tagUtils';

export interface TagPanelProps {
  projectId: string;
  counts?: Record<string, number>;
  runTags?: ScenarioTagSummary[];
  state: (id: string) => boolean | 'indeterminate';
  onToggle: (tag: ScenarioTagSummary, present: boolean) => void | Promise<void>;
  onCreate?: (name: string) => void | Promise<void>;
  selectionSize?: number;
  onClear?: () => void;
  onClose: () => void;
  onManage: () => void;
  input: RefObject<HTMLInputElement | null>;
  blocked?: boolean;
}

export function TagPanel({
  projectId,
  state,
  counts,
  runTags,
  selectionSize,
  onToggle,
  onCreate,
  onClear,
  onClose,
  onManage,
  input,
  blocked,
}: TagPanelProps) {
  const mounted = useRef(false);
  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const {
    currentData: projectTags = [],
    isLoading,
    isError,
    refetch,
  } = useGetApiV2ProjectsByProjectIdScenarioTagsQuery({ projectId }, { skip: runTags !== undefined });
  const tags = runTags ?? projectTags;
  const [search, setSearch] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const options = matchingTags(tags, search);
  const newName = search.trim();
  const nameError = onCreate && !options.length ? tagNameLengthError(newName) : undefined;
  const canCreate = !isLoading && !isError && !!onCreate && !!newName && !options.length && !nameError;
  const placeholder = onCreate ? 'Find or create a tag' : 'Type to find a tag';
  async function choose(tag?: ScenarioTagSummary) {
    if (lock.current || blocked || (!tag && !canCreate)) return;
    lock.current = true;
    setPending(true);
    setError('');
    try {
      if (tag) await onToggle(tag, state(tag.id) !== true);
      else {
        await onCreate?.(newName);
        setSearch('');
      }
    } catch (cause) {
      const message = tagError(cause);
      if (mounted.current) setError(message);
      else toaster.create({ type: 'error', title: 'Could not update tags', description: message });
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  useEffect(() => {
    input.current?.focus();
  }, [input]);

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void choose(options[0]);
    }
  }

  function handlePanelKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  }
  return (
    <Stack gap={2} onKeyDown={handlePanelKeyDown}>
      {selectionSize !== undefined && (
        <Text fontSize="sm" fontWeight="medium">
          Tag {selectionSize} selected {selectionSize === 1 ? 'scenario' : 'scenarios'}
        </Text>
      )}
      <Box
        position="relative"
        borderBottomWidth={onClear ? '1px' : undefined}
        borderColor="border.main"
        css={runTags ? { '&:focus-within svg': { color: 'text.active' } } : undefined}
      >
        {onClear && (
          <Box
            position="absolute"
            insetStart={0}
            top="50%"
            transform="translateY(-50%)"
            zIndex={1}
            color="text.muted"
            pointerEvents="none"
          >
            <FiSearch aria-hidden="true" size={13} />
          </Box>
        )}
        <Input
          ps={onClear ? 7 : undefined}
          border={onClear ? 0 : undefined}
          focusRing={onClear ? 'none' : undefined}
          ref={input}
          size="sm"
          placeholder={placeholder}
          aria-label={onCreate ? placeholder : 'Search tags'}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={handleSearchKeyDown}
        />
      </Box>
      {!runTags && isLoading && <Text fontSize="sm">Loading tags…</Text>}
      {!runTags && isError && (
        <HStack>
          <Text role="alert" fontSize="sm">
            Tags could not be loaded.
          </Text>
          <Button size="xs" onClick={() => void refetch()}>
            Retry
          </Button>
        </HStack>
      )}
      <Stack maxH={runTags ? '288px' : '250px'} overflowY="auto" gap={0}>
        {options.map((tag) => {
          const tagState = state(tag.id);
          const isChecked = tagState === true;
          const isIndeterminate = tagState === 'indeterminate';
          return (
            <HStack
              as="label"
              key={tag.id}
              px={1}
              py={1}
              minH={runTags ? '44px' : undefined}
              flexShrink={runTags ? 0 : undefined}
              cursor="pointer"
              gap={runTags ? '10px' : 2}
              _hover={{ bg: 'bg.subtle' }}
            >
              <input
                type="checkbox"
                aria-label={tag.name}
                aria-checked={isIndeterminate ? 'mixed' : isChecked}
                ref={(element) => {
                  if (element) element.indeterminate = isIndeterminate;
                }}
                checked={isChecked}
                disabled={pending || blocked}
                onChange={() => void choose(tag)}
              />
              <Box flex={1} minW={0} overflowWrap="anywhere">
                <Text fontSize="sm" fontWeight="medium">
                  {tag.name}
                </Text>
                {tag.description && (
                  <Text fontSize="xs" color="text.secondary">
                    {tag.description}
                  </Text>
                )}
              </Box>
              {counts && (
                <Text fontSize="xs" color="text.secondary">
                  {counts[tag.id] ?? 0}
                </Text>
              )}
            </HStack>
          );
        })}
        {canCreate && (
          <Button
            size="sm"
            h="auto"
            py={2}
            variant="ghost"
            whiteSpace="normal"
            disabled={pending || blocked}
            onClick={() => void choose()}
          >
            <FiPlus />
            Create tag “{newName}” and add {selectionSize === undefined ? 'it' : `to ${selectionSize}`}
          </Button>
        )}
        {(runTags || (!isLoading && !isError)) && !options.length && !canCreate && !nameError && (
          <Text fontSize="sm" p={1} color="text.secondary">
            {runTags
              ? runTags.length
                ? `No matches for “${search}”`
                : 'No scenario in this run has a tag'
              : 'No matching tags'}
          </Text>
        )}
      </Stack>
      {(nameError || error) && (
        <Text role="alert" fontSize="sm" color="fg.error">
          {nameError || error}
        </Text>
      )}
      <HStack
        borderTopWidth="1px"
        borderColor="border.main"
        pt={2}
        gap={1}
        css={
          runTags
            ? {
                '& button': { height: '32px', fontSize: '13px', borderRadius: '6px' },
                '& button:not(:last-child)': { color: 'text.active', fontWeight: 'normal' },
              }
            : undefined
        }
      >
        {onClear && (
          <Button variant="ghost" size="xs" fontSize="sm" onClick={onClear}>
            Clear
          </Button>
        )}
        <Button variant="ghost" size="xs" fontSize="sm" disabled={pending} onClick={onManage}>
          Manage tags
        </Button>
        <Button ml="auto" variant="primary" size="sm" fontSize="sm" onClick={onClose}>
          Done
        </Button>
      </HStack>
    </Stack>
  );
}
