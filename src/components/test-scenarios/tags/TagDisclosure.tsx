// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useRef, useState, type ReactElement, type RefObject } from 'react';
import { Box, Popover, Portal } from '@chakra-ui/react';

import { useManageTagsDialog } from '../components/catalog/dialogs/manage-tags/hooks/useManageTagsDialog';
import type { TagPanelProps } from './TagPanel';

export function TagDisclosure({
  projectId,
  openManager,
  trigger,
  mode,
  panel,
}: {
  projectId: string;
  openManager?: (onReturn: () => void) => void;
  trigger: (ref: RefObject<HTMLButtonElement | null>, open: boolean, toggle: () => void) => ReactElement;
  mode: 'inline' | 'filter' | 'bulk' | 'run';
  panel: (props: Pick<TagPanelProps, 'input' | 'onClose' | 'onManage'>) => ReactElement;
}) {
  const openManageTags = useManageTagsDialog(projectId);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }
  function handleManageTags() {
    setOpen(false);
    const onReturn = () => {
      if (triggerRef.current?.isConnected) setOpen(true);
    };
    (openManager ?? openManageTags)(onReturn);
  }
  const content =
    open &&
    panel({
      input,
      onClose: close,
      onManage: handleManageTags,
    });
  if (mode === 'inline')
    return (
      <>
        {trigger(triggerRef, open, () => setOpen(!open))}
        {open && (
          <Box
            flexBasis="100%"
            w="full"
            borderWidth="1px"
            borderColor="border.main"
            borderRadius="md"
            p={2}
            bg="bg.card"
          >
            {content}
          </Box>
        )}
      </>
    );
  return (
    <Popover.Root
      open={open}
      onOpenChange={({ open: next }) => setOpen(next)}
      initialFocusEl={() => input.current}
      positioning={
        mode === 'run'
          ? { placement: 'bottom-start', gutter: 6 }
          : { placement: mode === 'bulk' ? 'top-start' : 'bottom-end' }
      }
    >
      <Popover.Trigger asChild>{trigger(triggerRef, open, () => {})}</Popover.Trigger>
      {open && (
        <Portal>
          <Popover.Positioner>
            <Popover.Content
              w={mode === 'run' ? '320px' : '300px'}
              {...(mode === 'run' && {
                borderWidth: '1px',
                borderColor: 'border.main',
                borderRadius: '10px',
                shadow: '0 8px 24px rgba(0,0,0,0.12)',
              })}
              maxW="calc(100vw - 24px)"
              p={3}
              pt={mode === 'filter' || mode === 'run' ? 0 : 3}
              bg="bg.card"
              color="text.primary"
            >
              {content}
            </Popover.Content>
          </Popover.Positioner>
        </Portal>
      )}
    </Popover.Root>
  );
}
