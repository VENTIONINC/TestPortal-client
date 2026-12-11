// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import type { DragEvent, Ref } from 'react';
import { Box, Button, HStack, IconButton, Input, Menu, Text, VStack } from '@chakra-ui/react';
import { FiLayers, FiList, FiMoreHorizontal, FiPlus } from 'react-icons/fi';

import { CatalogFolderTree, type CatalogFolderTreeProps } from './CatalogFolderTree';
import type { CatalogEditorForm, CatalogFolderRow, CatalogSuite, TestScenarioCatalogViewProps } from './types';
import { CATALOG_SCOPE, UNFILED_DESTINATION } from './utils';

const UnfiledFolderIcon = () => (
  <svg
    aria-hidden="true"
    width="22"
    height="22"
    style={{ display: 'block', flexShrink: 0 }}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path
      d="M2.5 6.5a2 2 0 0 1 2-2h4.8l2.6 2.6h7.6a2 2 0 0 1 2 2v8.4a2 2 0 0 1-2 2H4.5a2 2 0 0 1-2-2z"
      strokeDasharray="2 2"
    />
  </svg>
);

interface CatalogSidebarProps extends Omit<
  CatalogFolderTreeProps,
  'parentIds' | 'selectedId' | 'renderDraft' | 'onSelectFolder'
> {
  onSetAllCollapsed: (collapsed: boolean) => void;
  organizationTab?: TestScenarioCatalogViewProps['organizationTab'];
  scope: TestScenarioCatalogViewProps['scope'];
  suites: CatalogSuite[];
  organizationLoading: boolean;
  organizationError?: unknown;
  projectScenarioCount: number;
  unfiledScenarioCount: number;
  selectedFolder?: CatalogFolderRow;
  changeScope: TestScenarioCatalogViewProps['onScopeChange'];
  startInlineFolder: (parentId: string | null) => void;
  folderInputRef: Ref<HTMLInputElement>;
  inlineFolderName: string;
  inlineFolderError: string | null;
  setInlineFolderName: (name: string) => void;
  onCancelFolderDraft: () => void;
  submitInlineFolder: () => Promise<void>;
  showSuiteDraft: boolean;
  onCreateSuite: () => void;
  onSuiteDragOver: (event: DragEvent<HTMLElement>, suiteId: string) => void;
  handleSuiteDrop: (event: DragEvent<HTMLElement>, suiteId: string) => void;
  editor: CatalogEditorForm;
}

export const CatalogSidebar = ({
  organizationTab,
  scope,
  folderRows,
  collapsedIds,
  onToggleFolder,
  onSetAllCollapsed,
  suites,
  organizationLoading,
  organizationError,
  projectScenarioCount,
  unfiledScenarioCount,
  selectedFolder,
  folderScenarioCounts,
  isDraggingScenario,
  dragOverFolderId,
  changeScope,
  startInlineFolder,
  folderInputRef,
  inlineFolderParentId,
  inlineFolderName,
  inlineFolderError,
  setInlineFolderName,
  onCancelFolderDraft,
  submitInlineFolder,
  showSuiteDraft,
  onCreateSuite,
  handleScenarioDragOver,
  handleScenarioDrop,
  onDragLeave,
  onSuiteDragOver,
  handleSuiteDrop,
  editor,
}: CatalogSidebarProps) => {
  const parentIds = new Set(folderRows.flatMap((folder) => (folder.parentId ? [folder.parentId] : [])));
  const parents = [...parentIds];
  const canCollapse = parents.some((id) => !collapsedIds.has(id));
  const canExpand = parents.some((id) => collapsedIds.has(id));
  const handleFolderDraftKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') onCancelFolderDraft();
    if (event.key === 'Enter') {
      event.preventDefault();
      void submitInlineFolder();
    }
  };

  const renderDraft = () => (
    <Box py={1}>
      <Input
        ref={folderInputRef}
        size="sm"
        aria-label="New folder name"
        placeholder={inlineFolderParentId === null ? 'Folder name, Enter to create' : 'Subfolder name'}
        border="1px solid"
        borderColor="blue.500"
        _focusVisible={{ borderColor: 'blue.500', outline: 'none', boxShadow: 'none' }}
        value={inlineFolderName}
        disabled={editor.isSubmitting}
        onChange={(event) => setInlineFolderName(event.currentTarget.value)}
        onKeyDown={handleFolderDraftKeyDown}
      />
      {inlineFolderError && (
        <Text role="alert" color="fg.error" fontSize="xs">
          {inlineFolderError}
        </Text>
      )}
    </Box>
  );

  const handleUnfiledDragLeave = (event: React.DragEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onDragLeave(UNFILED_DESTINATION);
  };

  const handleSuiteDraftKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') editor.onCancel();
    if (event.key === 'Enter' && !editor.name.trim()) {
      event.preventDefault();
      editor.onCancel();
    }
  };

  return (
    <VStack
      align="stretch"
      gap={4}
      pe={{ base: 0, lg: 4 }}
      borderEndWidth={{ base: 0, lg: '1px' }}
      borderColor={isDraggingScenario ? 'blue.200' : 'border.main'}
      bg={isDraggingScenario ? 'blue.50' : 'bg.card'}
      outline={isDraggingScenario ? '1px solid' : undefined}
      outlineColor="blue.200"
      outlineOffset="4px"
      borderRadius={isDraggingScenario ? 'sm' : undefined}
      aria-label="Scenario organization"
    >
      {organizationTab !== 'suites' && (
        <VStack align="stretch" gap={1}>
          <Button
            size="sm"
            p={1}
            justifyContent="flex-start"
            variant={scope.kind === CATALOG_SCOPE.all ? 'subtle' : 'ghost'}
            colorPalette={scope.kind === CATALOG_SCOPE.all ? 'blue' : undefined}
            borderStartWidth="3px"
            borderStartColor={scope.kind === CATALOG_SCOPE.all ? 'blue.500' : 'transparent'}
            aria-current={scope.kind === CATALOG_SCOPE.all ? 'page' : undefined}
            onClick={() => changeScope({ kind: 'all' })}
          >
            <FiLayers />
            All scenarios
            <Text ml="auto" color="text.muted" fontSize="xs">
              {projectScenarioCount}
            </Text>
          </Button>
        </VStack>
      )}
      {organizationTab !== 'suites' && (
        <Box>
          <HStack justify="space-between" px={2} mb={1}>
            <Text
              fontSize="xs"
              fontWeight="bold"
              letterSpacing="wider"
              color="text.secondary"
              textTransform="uppercase"
            >
              Folders
            </Text>
            <HStack gap={0}>
              <Menu.Root
                positioning={{ placement: 'bottom-end' }}
                onSelect={({ value }) => onSetAllCollapsed(value === 'collapse')}
              >
                <Menu.Trigger asChild>
                  <IconButton size="xs" variant="ghost" color="text.secondary" aria-label="Folders menu">
                    <FiMoreHorizontal />
                  </IconButton>
                </Menu.Trigger>
                <Menu.Positioner>
                  <Menu.Content>
                    <Menu.Item value="collapse" disabled={!canCollapse}>
                      Collapse all
                    </Menu.Item>
                    <Menu.Item value="expand" disabled={!canExpand}>
                      Expand all
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Menu.Root>
              <IconButton
                size="xs"
                variant="ghost"
                color="text.secondary"
                aria-label={selectedFolder ? 'Create subfolder' : 'Create folder'}
                title={selectedFolder ? 'Create inside selected folder' : 'Create folder'}
                disabled={Boolean(selectedFolder && selectedFolder.depth >= 2)}
                onClick={() => startInlineFolder(selectedFolder?.id ?? null)}
              >
                <FiPlus />
              </IconButton>
            </HStack>
          </HStack>
          {organizationLoading ? (
            <Text px={2} color="text.muted" fontSize="sm">
              Loading folders…
            </Text>
          ) : organizationError ? (
            <Text px={2} color="fg.error" fontSize="sm" role="alert">
              Folders could not be loaded.
            </Text>
          ) : folderRows.length === 0 && inlineFolderParentId !== null ? (
            <Text px={2} color="text.muted" fontSize="sm">
              No folders yet
            </Text>
          ) : (
            <VStack align="stretch" gap={0}>
              {inlineFolderParentId === null && renderDraft()}
              {folderRows.length > 0 && (
                <CatalogFolderTree
                  folderRows={folderRows}
                  collapsedIds={collapsedIds}
                  parentIds={parentIds}
                  selectedId={selectedFolder?.id}
                  onToggleFolder={onToggleFolder}
                  onSelectFolder={(id) => changeScope({ kind: 'folder', id })}
                  folderScenarioCounts={folderScenarioCounts}
                  isDraggingScenario={isDraggingScenario}
                  dragOverFolderId={dragOverFolderId}
                  handleScenarioDragOver={handleScenarioDragOver}
                  handleScenarioDrop={handleScenarioDrop}
                  onDragLeave={onDragLeave}
                  inlineFolderParentId={inlineFolderParentId}
                  renderDraft={renderDraft}
                />
              )}
            </VStack>
          )}
        </Box>
      )}
      {organizationTab !== 'suites' && (
        <Button
          size="sm"
          minH="24px"
          px={1.5}
          gap={3}
          variant="ghost"
          alignItems="center"
          justifyContent="flex-start"
          aria-current={scope.kind === 'unfiled' ? 'page' : undefined}
          onClick={() => changeScope({ kind: 'unfiled' })}
          bg={scope.kind === 'unfiled' || dragOverFolderId === UNFILED_DESTINATION ? 'blue.subtle' : undefined}
          outline={dragOverFolderId === UNFILED_DESTINATION ? '2px dashed' : undefined}
          outlineColor="blue.500"
          outlineOffset="-2px"
          color={scope.kind === 'unfiled' ? 'blue.fg' : 'text.main'}
          _hover={{ bg: 'bg.subtle' }}
          onDragOver={(event) => handleScenarioDragOver(event, UNFILED_DESTINATION)}
          onDragLeave={handleUnfiledDragLeave}
          onDrop={(event) => handleScenarioDrop(event, null)}
        >
          <UnfiledFolderIcon />
          <Text display="flex" alignItems="center" fontStyle="italic">
            No folder
          </Text>
          <Text ml="auto" color="text.muted" fontSize="xs">
            {unfiledScenarioCount}
          </Text>
        </Button>
      )}
      {organizationTab !== 'scenarios' && (
        <Box>
          <HStack justify="space-between" px={2} mb={1}>
            <Text
              fontSize="xs"
              fontWeight="bold"
              letterSpacing="wider"
              color="text.secondary"
              textTransform="uppercase"
            >
              Suites
            </Text>
            <IconButton size="xs" variant="ghost" aria-label="Create suite" onClick={() => onCreateSuite()}>
              <FiPlus />
            </IconButton>
          </HStack>
          {showSuiteDraft && (
            <form onSubmit={(event) => void editor.onSubmit(event)}>
              <Box py={1}>
                <Input
                  aria-label="Suite name"
                  autoFocus
                  size="sm"
                  maxLength={120}
                  value={editor.name}
                  placeholder="Suite name, Enter to create"
                  border="1px solid"
                  borderColor="blue.500"
                  _focusVisible={{ borderColor: 'blue.500', outline: 'none', boxShadow: 'none' }}
                  disabled={editor.isSubmitting}
                  onChange={(event) => editor.onNameChange(event.currentTarget.value)}
                  onKeyDown={handleSuiteDraftKeyDown}
                />
                {editor.error && (
                  <Text role="alert" color="fg.error" fontSize="xs">
                    {editor.error}
                  </Text>
                )}
              </Box>
            </form>
          )}
          {organizationLoading ? (
            <Text px={2} color="text.muted" fontSize="sm">
              Loading suites…
            </Text>
          ) : organizationError ? (
            <Text px={2} color="fg.error" fontSize="sm" role="alert">
              Suites could not be loaded.
            </Text>
          ) : suites.length === 0 && !showSuiteDraft ? (
            <VStack align="stretch" px={2} py={2} gap={2}>
              <Text color="text.secondary" fontSize="sm">
                No suites yet
              </Text>
            </VStack>
          ) : (
            <VStack align="stretch" gap={0}>
              {suites.map((suite) => {
                const selected = scope.kind === CATALOG_SCOPE.suite && scope.id === suite.id;
                return (
                  <Button
                    key={suite.id}
                    size="sm"
                    variant={selected ? 'subtle' : 'ghost'}
                    colorPalette={selected ? 'blue' : undefined}
                    borderStartWidth="3px"
                    borderStartColor={selected ? 'blue.500' : 'transparent'}
                    justifyContent="flex-start"
                    aria-current={selected ? 'page' : undefined}
                    onClick={() => changeScope({ kind: 'suite', id: suite.id })}
                    onDragOver={(event) => onSuiteDragOver(event, suite.id)}
                    onDragLeave={() => onDragLeave(suite.id)}
                    onDrop={(event) => handleSuiteDrop(event, suite.id)}
                    outline={dragOverFolderId === suite.id ? '2px dashed' : undefined}
                    outlineColor="blue.500"
                  >
                    <FiList aria-hidden="true" />
                    <Text flex="1" textAlign="left" lineClamp={1}>
                      {suite.name}
                    </Text>
                    <Text color="text.muted" fontSize="xs">
                      {suite.members?.length ?? 0}
                    </Text>
                  </Button>
                );
              })}
            </VStack>
          )}
        </Box>
      )}
    </VStack>
  );
};
