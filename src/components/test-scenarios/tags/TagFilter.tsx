// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useRef, useState } from 'react';
import { Button, Text } from '@chakra-ui/react';
import { FiChevronDown } from 'react-icons/fi';

import { useGetApiV2ProjectsByProjectIdScenarioTagsQuery } from '@/redux/apis/generatedApi';

import { TagDisclosure } from './TagDisclosure';
import { TagPanel } from './TagPanel';
import { subscribeToTagDeletion, toggleTag } from './tagUtils';

interface FilterProps {
  projectId: string;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  counts?: Record<string, number>;
  refetchOnOpen?: boolean;
}

export function TagFilter({ projectId, selectedIds, onChange, counts, refetchOnOpen }: FilterProps) {
  const [restoredAt, setRestoredAt] = useState(0);
  const hasSelection = selectedIds.length > 0;
  const { currentData, isError, isFetching, startedTimeStamp } = useGetApiV2ProjectsByProjectIdScenarioTagsQuery(
    { projectId },
    { skip: !hasSelection },
  );
  useEffect(() => {
    // Undo restores IDs immediately. The cached directory may still describe the deletion.
    if (!currentData || isError || isFetching || (startedTimeStamp ?? 0) < restoredAt) return;
    const available = new Set(currentData.map(({ id }) => id));
    const remaining = selectedIds.filter((id) => available.has(id));
    if (remaining.length !== selectedIds.length) onChange(remaining);
  }, [currentData, isError, isFetching, startedTimeStamp, restoredAt, selectedIds, onChange]);
  const current = useRef({ selectedIds, onChange });
  useEffect(() => {
    current.current = { selectedIds, onChange };
  }, [selectedIds, onChange]);
  useEffect(() => {
    let mounted = true;
    const unsubscribe = subscribeToTagDeletion((project, deleted) => {
      if (project !== projectId) return;
      const { selectedIds: before, onChange: update } = current.current;
      if (!before.some((id) => deleted.includes(id))) return;
      update(before.filter((id) => !deleted.includes(id)));
      return () => {
        if (mounted) {
          setRestoredAt(Date.now());
          current.current.onChange(before);
        }
      };
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [projectId]);
  const selectionLabel =
    selectedIds.length === 1 ? (currentData?.find(({ id }) => id === selectedIds[0])?.name ?? '1') : selectedIds.length;
  return (
    <TagDisclosure
      projectId={projectId}
      mode="filter"
      trigger={(ref) => (
        <Button
          ref={ref}
          variant="outline"
          fontSize="sm"
          maxW="100%"
          bg="bg.card"
          borderColor={hasSelection ? 'border.active' : undefined}
        >
          <Text as="span" minW={0} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
            {hasSelection ? `Tags: ${selectionLabel}` : 'Tags'}
          </Text>
          <FiChevronDown />
        </Button>
      )}
      panel={(props) => (
        <TagPanel
          {...props}
          projectId={projectId}
          refetchOnOpen={refetchOnOpen}
          state={(id) => selectedIds.includes(id)}
          counts={counts}
          onToggle={(tag) => onChange(toggleTag(selectedIds, tag.id))}
          onClear={() => onChange([])}
        />
      )}
    />
  );
}
