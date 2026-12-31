// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useRef, useState } from 'react';
import { Button, Text } from '@chakra-ui/react';
import { FiChevronDown } from 'react-icons/fi';

import { type ScenarioTagSummary, useGetApiV2ProjectsByProjectIdScenarioTagsQuery } from '@/redux/apis/generatedApi';

import { TagDisclosure } from './TagDisclosure';
import { TagPanel } from './TagPanel';
import { subscribeToTagDeletion, toggleTag } from './tagUtils';

interface FilterProps {
  projectId: string;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  counts: Record<string, number>;
  runTags?: ScenarioTagSummary[];
}

export function TagFilter({ projectId, selectedIds, onChange, counts, runTags }: FilterProps) {
  const inRun = runTags !== undefined;
  const [restoredAt, setRestoredAt] = useState(0);
  const hasSelection = selectedIds.length > 0;
  const { currentData, isError, isFetching, startedTimeStamp } = useGetApiV2ProjectsByProjectIdScenarioTagsQuery(
    { projectId },
    { skip: inRun || !hasSelection },
  );
  useEffect(() => {
    // Undo restores IDs immediately. The cached directory may still describe the deletion.
    if (inRun || !currentData || isError || isFetching || (startedTimeStamp ?? 0) < restoredAt) return;
    const available = new Set(currentData.map(({ id }) => id));
    const remaining = selectedIds.filter((id) => available.has(id));
    if (remaining.length !== selectedIds.length) onChange(remaining);
  }, [inRun, currentData, isError, isFetching, startedTimeStamp, restoredAt, selectedIds, onChange]);
  const current = useRef({ selectedIds, onChange });
  useEffect(() => {
    current.current = { selectedIds, onChange };
  }, [selectedIds, onChange]);
  useEffect(() => {
    if (inRun) return;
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
  }, [inRun, projectId]);
  const selectionLabel =
    selectedIds.length === 1
      ? ((runTags ?? currentData)?.find(({ id }) => id === selectedIds[0])?.name ?? '1')
      : selectedIds.length;
  const title = hasSelection ? `Tags: ${selectionLabel}` : 'Tags';
  return (
    <TagDisclosure
      projectId={projectId}
      mode={inRun ? 'run' : 'filter'}
      trigger={(ref) => (
        <Button
          ref={ref}
          data-run-filter={inRun ? '' : undefined}
          data-active={inRun && hasSelection ? '' : undefined}
          title={inRun ? title : undefined}
          variant="outline"
          fontSize="sm"
          bg="bg.card"
          borderColor={hasSelection ? 'border.active' : undefined}
        >
          {inRun ? (
            <Text as="span" truncate>
              {title}
            </Text>
          ) : (
            title
          )}
          <FiChevronDown aria-hidden="true" />
        </Button>
      )}
      panel={(props) => (
        <TagPanel
          {...props}
          runTags={runTags}
          projectId={projectId}
          state={(id) => selectedIds.includes(id)}
          counts={counts}
          onToggle={(tag) => onChange(toggleTag(selectedIds, tag.id))}
          onClear={() => onChange([])}
        />
      )}
    />
  );
}
