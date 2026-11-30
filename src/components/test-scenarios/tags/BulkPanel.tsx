// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useState } from 'react';
import { Button, HStack, Text } from '@chakra-ui/react';

import {
  usePostApiV2ProjectsByProjectIdScenarioTagsSelectionCountsMutation,
  usePutApiV2ProjectsByProjectIdScenarioTagsAssignmentMutation,
} from '@/redux/apis/generatedApi';

import { TagPanel, type TagPanelProps } from './TagPanel';
import { tagError } from './tagUtils';

export interface BulkSelectionProps {
  projectId: string;
  scenarioIds: string[];
  onApplied: () => void | Promise<void>;
}

export function BulkPanel({
  projectId,
  scenarioIds,
  onApplied,
  ...panel
}: BulkSelectionProps & Pick<TagPanelProps, 'input' | 'onClose' | 'onManage'>) {
  const [fetchCounts] = usePostApiV2ProjectsByProjectIdScenarioTagsSelectionCountsMutation();
  const [assign] = usePutApiV2ProjectsByProjectIdScenarioTagsAssignmentMutation();
  const [selection, setSelection] = useState<{ ids: string[]; counts: Record<string, number> }>();
  const counts = selection?.ids === scenarioIds ? selection.counts : undefined;
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    setSelection(undefined);
    setError('');
    const result = fetchCounts({ projectId, body: { scenarioIds } });
    result
      .unwrap()
      .then((next) => {
        if (active) setSelection({ ids: scenarioIds, counts: next });
      })
      .catch((cause) => {
        if (active) setError(tagError(cause));
      });
    return () => {
      active = false;
    };
  }, [projectId, scenarioIds, refresh, fetchCounts]);
  async function apply(body: { tagId: string; present: boolean } | { name: string; present: true }) {
    const tag = await assign({ projectId, body: { ...body, scenarioIds } }).unwrap();
    setSelection((current) =>
      current?.ids === scenarioIds
        ? { ids: scenarioIds, counts: { ...current.counts, [tag.id]: body.present ? scenarioIds.length : 0 } }
        : current,
    );
    await onApplied();
  }
  function getTagState(id: string) {
    const count = counts?.[id] ?? 0;
    if (!count) return false;
    return count === scenarioIds.length ? true : 'indeterminate';
  }

  return (
    <>
      {error && (
        <HStack>
          <Text role="alert" fontSize="sm">
            {error}
          </Text>
          <Button size="xs" onClick={() => setRefresh((value) => value + 1)}>
            Retry
          </Button>
        </HStack>
      )}
      {!counts && !error && (
        <Text fontSize="xs" color="text.secondary">
          Loading selection…
        </Text>
      )}
      <TagPanel
        {...panel}
        projectId={projectId}
        selectionSize={scenarioIds.length}
        blocked={!counts}
        state={getTagState}
        onToggle={(tag, present) => apply({ tagId: tag.id, present })}
        onCreate={(name) => apply({ name, present: true })}
      />
    </>
  );
}
