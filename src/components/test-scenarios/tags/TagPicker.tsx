// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { IconButton } from '@chakra-ui/react';
import { FiPlus } from 'react-icons/fi';

import { TagDisclosure } from './TagDisclosure';
import { TagPanel, type TagPanelProps } from './TagPanel';

interface PickerProps {
  projectId: string;
  selectedIds: string[];
  onToggle: TagPanelProps['onToggle'];
  onCreate: NonNullable<TagPanelProps['onCreate']>;
  disabled?: boolean;
}

export function TagPicker({ projectId, selectedIds, onToggle, onCreate, disabled }: PickerProps) {
  return (
    <TagDisclosure
      projectId={projectId}
      mode="inline"
      trigger={(ref, open, toggle) => (
        <IconButton
          type="button"
          ref={ref}
          variant="outline"
          size="xs"
          borderStyle="dashed"
          borderRadius="full"
          aria-label="Add tags"
          aria-expanded={open}
          disabled={disabled}
          onClick={toggle}
        >
          <FiPlus />
        </IconButton>
      )}
      panel={(props) => (
        <TagPanel
          {...props}
          projectId={projectId}
          state={(id) => selectedIds.includes(id)}
          onToggle={onToggle}
          onCreate={onCreate}
          blocked={disabled}
        />
      )}
    />
  );
}
