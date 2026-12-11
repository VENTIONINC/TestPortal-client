// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import {
  useLayoutEffect,
  useRef,
  useState,
  type DragEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Box, HStack, IconButton, Text } from '@chakra-ui/react';
import { FiChevronDown, FiChevronRight, FiFolder } from 'react-icons/fi';

import { Tooltip } from '@/components/ui/tooltip';

import type { CatalogFolderRow } from './types';

export interface CatalogFolderTreeProps {
  folderRows: CatalogFolderRow[];
  parentIds: ReadonlySet<string>;
  collapsedIds: ReadonlySet<string>;
  selectedId?: string;
  onToggleFolder: (id: string) => void;
  onSelectFolder: (id: string) => void;
  folderScenarioCounts: Map<string, number>;
  isDraggingScenario: boolean;
  dragOverFolderId: string | null;
  handleScenarioDragOver: (event: DragEvent<HTMLElement>, destinationId: string) => void;
  handleScenarioDrop: (event: DragEvent<HTMLElement>, destinationId: string | null) => void;
  onDragLeave: (id: string) => void;
  inlineFolderParentId: string | null | undefined;
  renderDraft: () => ReactNode;
}

export const CatalogFolderTree = ({
  folderRows,
  parentIds,
  collapsedIds,
  selectedId,
  onToggleFolder,
  onSelectFolder,
  folderScenarioCounts,
  isDraggingScenario,
  dragOverFolderId,
  handleScenarioDragOver,
  handleScenarioDrop,
  onDragLeave,
  inlineFolderParentId,
  renderDraft,
}: CatalogFolderTreeProps) => {
  const elements = useRef(new Map<string, HTMLDivElement>());
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const hiddenBy = new Map<string, string>();
  const siblingCount = new Map<string | null, number>();
  const positionById = new Map<string, number>();
  const visible = folderRows.filter(({ id, parentId }) => {
    const position = (siblingCount.get(parentId) ?? 0) + 1;
    siblingCount.set(parentId, position);
    positionById.set(id, position);
    if (!parentId) return true;
    const ancestor = hiddenBy.get(parentId) ?? (collapsedIds.has(parentId) ? parentId : undefined);
    if (!ancestor) return true;
    hiddenBy.set(id, ancestor);
    return false;
  });
  const markedId = selectedId && hiddenBy.get(selectedId);
  const focusAncestor = focusedId && hiddenBy.get(focusedId);
  const preferredId = focusAncestor || focusedId || markedId || selectedId;
  const tabStop = visible.some(({ id }) => id === preferredId) ? preferredId : visible[0]?.id;

  useLayoutEffect(() => {
    // When the focused DOM node is removed, browsers return focus to the body.
    if (focusAncestor && document.activeElement === document.body) {
      elements.current.get(focusAncestor)?.focus();
    }
  }, [focusAncestor]);

  const handleTreeBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setFocusedId(null);
  };

  const handleFolderFocus = (event: FocusEvent<HTMLDivElement>, id: string) => {
    if (event.currentTarget === event.target) setFocusedId(id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, row: CatalogFolderRow, index: number) => {
    if (event.currentTarget !== event.target) return;
    let destination: string | null | undefined;
    switch (event.key) {
      case 'ArrowDown':
        destination = visible[index + 1]?.id;
        break;
      case 'ArrowUp':
        destination = visible[index - 1]?.id;
        break;
      case 'ArrowRight':
        if (parentIds.has(row.id)) {
          if (collapsedIds.has(row.id)) onToggleFolder(row.id);
          else destination = visible[index + 1]?.id;
        }
        break;
      case 'ArrowLeft':
        if (parentIds.has(row.id) && !collapsedIds.has(row.id)) onToggleFolder(row.id);
        else destination = row.parentId;
        break;
      case 'Enter':
      case ' ':
        onSelectFolder(row.id);
        break;
      default:
        return;
    }
    event.preventDefault();
    if (destination) elements.current.get(destination)?.focus();
  };

  const handleFolderDragLeave = (event: DragEvent<HTMLDivElement>, id: string) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onDragLeave(id);
  };

  const handleToggleClick = (event: MouseEvent<HTMLButtonElement>, id: string) => {
    event.stopPropagation();
    onToggleFolder(id);
  };

  return (
    <Box role="tree" aria-label="Folders" onBlur={handleTreeBlur}>
      {visible.map((row, index) => {
        const { id, name, depth, description } = row;
        const selected = id === selectedId;
        const expanded = parentIds.has(id) ? !collapsedIds.has(id) : undefined;
        const marked = id === markedId;
        const dropTarget = dragOverFolderId === id;
        const count = folderScenarioCounts.get(id) ?? row.scenarioCount;
        return (
          <Box key={id} ps={depth * 4}>
            <Tooltip
              content={marked ? `${description ?? ''}\nContains selected folder`.trim() : description}
              disabled={isDraggingScenario || !description?.trim()}
              openDelay={500}
              closeDelay={100}
              interactive
              closeOnScroll={false}
              lazyMount
              unmountOnExit
              positioning={{ placement: 'bottom-start', gutter: 4 }}
              contentProps={{
                ...(isDraggingScenario && { hidden: true }),
                bg: 'gray.800',
                color: 'white',
                maxW: '240px',
                maxH: 'var(--available-height)',
                overflowY: 'auto',
                whiteSpace: 'pre-wrap',
                animation: 'none',
              }}
            >
              <HStack
                ref={(element) => {
                  if (element) elements.current.set(id, element);
                  else elements.current.delete(id);
                }}
                role="treeitem"
                tabIndex={id === tabStop ? 0 : -1}
                aria-label={`${name} ${count}`}
                aria-level={depth + 1}
                aria-posinset={positionById.get(id)}
                aria-setsize={siblingCount.get(row.parentId)}
                aria-selected={selected}
                aria-expanded={expanded}
                aria-description={marked ? 'Contains selected folder' : undefined}
                minH="9"
                gap={1}
                px={2}
                ps={0}
                borderRadius="sm"
                cursor="pointer"
                borderStartWidth="3px"
                borderStartColor={selected || dropTarget ? 'blue.500' : 'transparent'}
                bg={selected || dropTarget ? 'blue.subtle' : undefined}
                color={selected || dropTarget ? 'blue.fg' : undefined}
                _hover={{ bg: selected || dropTarget ? 'blue.subtle' : 'bg.subtle' }}
                outline={dropTarget ? '2px dashed' : undefined}
                outlineColor="blue.500"
                outlineOffset="-2px"
                _focusVisible={{ outline: '2px solid', outlineColor: 'blue.500' }}
                onFocus={(event) => handleFolderFocus(event, id)}
                onClick={() => onSelectFolder(id)}
                onKeyDown={(event) => handleKeyDown(event, row, index)}
                onDragOver={(event) => handleScenarioDragOver(event, id)}
                onDragLeave={(event) => handleFolderDragLeave(event, id)}
                onDrop={(event) => handleScenarioDrop(event, id)}
              >
                {expanded !== undefined ? (
                  <IconButton
                    size="2xs"
                    minW="4"
                    w="4"
                    h="4"
                    variant="ghost"
                    tabIndex={-1}
                    aria-label={`${expanded ? 'Collapse' : 'Expand'} ${name}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={(event) => handleToggleClick(event, id)}
                  >
                    {expanded ? <FiChevronDown /> : <FiChevronRight />}
                  </IconButton>
                ) : (
                  <Box w="4" flexShrink={0} />
                )}
                <FiFolder aria-hidden="true" size={16} style={{ display: 'block', flexShrink: 0 }} />
                <Text flex="1" textAlign="left" lineClamp={1} fontSize="sm" fontWeight="medium">
                  {name}
                </Text>
                {marked && (
                  <Box
                    aria-hidden="true"
                    title="Contains selected folder"
                    boxSize="2"
                    flexShrink={0}
                    bg="blue.500"
                    borderRadius="full"
                  />
                )}
                <Text color="text.muted" fontSize="xs">
                  {count}
                </Text>
              </HStack>
            </Tooltip>
            {inlineFolderParentId === id && expanded !== false && <Box ps={4}>{renderDraft()}</Box>}
          </Box>
        );
      })}
    </Box>
  );
};
