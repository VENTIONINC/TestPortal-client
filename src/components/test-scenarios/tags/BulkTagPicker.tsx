// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { Button } from '@chakra-ui/react';
import { FiTag } from 'react-icons/fi';

import { BulkPanel, type BulkSelectionProps } from './BulkPanel';
import { TagDisclosure } from './TagDisclosure';

interface BulkProps extends BulkSelectionProps {
  openManager?: (onReturn: () => void) => void;
  disabled?: boolean;
}

export function BulkTagPicker({ projectId, scenarioIds, onApplied, disabled, openManager }: BulkProps) {
  return (
    <TagDisclosure
      projectId={projectId}
      openManager={openManager}
      mode="bulk"
      trigger={(ref) => (
        <Button
          ref={ref}
          variant="ghost"
          size="sm"
          color="inherit"
          disabled={disabled || !scenarioIds.length}
          _hover={{ bg: 'whiteAlpha.200', _dark: { bg: 'blackAlpha.200' } }}
          _expanded={{ bg: 'whiteAlpha.200', _dark: { bg: 'blackAlpha.200' } }}
        >
          <FiTag />
          Tag
        </Button>
      )}
      panel={(props) => <BulkPanel {...props} projectId={projectId} scenarioIds={scenarioIds} onApplied={onApplied} />}
    />
  );
}
