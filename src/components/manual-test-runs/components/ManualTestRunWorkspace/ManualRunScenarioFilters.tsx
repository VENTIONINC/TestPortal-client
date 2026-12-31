// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import type { ChangeEvent } from 'react';
import { Box, Button, HStack, IconButton, Input } from '@chakra-ui/react';
import { FiRotateCcw, FiSearch, FiX } from 'react-icons/fi';

import { TagFilter } from '@/components/test-scenarios/tags';

import { SearchableFilter } from '../SearchableFilter';
import type { useManualRunScenarioFilters } from './hooks/useManualRunScenarioFilters';

interface ManualRunScenarioFiltersProps {
  projectId: string;
  filters: Pick<
    ReturnType<typeof useManualRunScenarioFilters>,
    | 'scenarioSearch'
    | 'setScenarioSearch'
    | 'statusFilter'
    | 'setStatusFilter'
    | 'folderFilter'
    | 'setFolderFilter'
    | 'assigneeFilter'
    | 'setAssigneeFilter'
    | 'tagFilter'
    | 'setTagFilter'
    | 'tagCounts'
    | 'statusOptions'
    | 'folderOptions'
    | 'assigneeOptions'
    | 'tagOptions'
    | 'hasFilters'
    | 'resetFilters'
  >;
}

export const ManualRunScenarioFilters = ({ projectId, filters }: ManualRunScenarioFiltersProps) => {
  const {
    scenarioSearch,
    setScenarioSearch,
    statusFilter,
    setStatusFilter,
    folderFilter,
    setFolderFilter,
    assigneeFilter,
    setAssigneeFilter,
    statusOptions,
    folderOptions,
    assigneeOptions,
  } = filters;
  const showClearSearch = Boolean(scenarioSearch);
  const searchEndPadding = showClearSearch ? 9 : 3;
  const searchBorderColor = scenarioSearch.trim() ? 'border.active' : undefined;
  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => setScenarioSearch(event.target.value);
  const clearSearch = () => setScenarioSearch('');

  return (
    <HStack
      role="group"
      aria-label="Scenario filters"
      gap="8px"
      wrap="nowrap"
      containerType="inline-size"
      overflowX="auto"
      p="2px"
      mx="-2px"
      css={{
        '& [data-run-filter]': {
          bg: 'bg.card',
          color: 'text.main',
          borderColor: 'border.main',
          borderRadius: '8px',
          fontSize: '13px',
          lineHeight: '22px',
          fontWeight: 'normal',
          h: '36px',
          px: '12px',
          gap: '6px',
          minW: 'max-content',
          flexShrink: 0,
          '& > span': { maxW: 'clamp(110px, 16cqi, 170px)' },
          '& > svg': { flexShrink: 0, width: '14px', height: '14px' },
          '&[aria-expanded=true]': { borderColor: 'border.active' },
          '&[data-active]': { bg: 'bg.active', borderColor: 'border.active', color: 'text.main', fontWeight: 'medium' },
          '&:hover': { bg: 'bg.hover' },
        },
      }}
    >
      <Box position="relative" flex="1 1 320px" minW="96px" maxW="320px">
        <Box
          position="absolute"
          left={3}
          top="50%"
          transform="translateY(-50%)"
          zIndex={1}
          color="text.muted"
          pointerEvents="none"
        >
          <FiSearch aria-hidden="true" size={14} />
        </Box>
        <Input
          pl={9}
          pe={searchEndPadding}
          size="sm"
          h="36px"
          fontSize="13px"
          borderRadius="8px"
          bg="bg.card"
          borderColor={searchBorderColor}
          aria-label="Search scenarios in run"
          placeholder="Search by title or key"
          value={scenarioSearch}
          onChange={handleSearchChange}
        />
        {showClearSearch && (
          <IconButton
            position="absolute"
            insetEnd={1}
            top="50%"
            transform="translateY(-50%)"
            size="xs"
            variant="ghost"
            aria-label="Clear scenario search"
            onClick={clearSearch}
          >
            <FiX />
          </IconButton>
        )}
      </Box>
      <SearchableFilter label="Status" value={statusFilter} onChange={setStatusFilter} options={statusOptions} />
      <SearchableFilter label="Folder" value={folderFilter} onChange={setFolderFilter} options={folderOptions} />
      <SearchableFilter
        label="Assignee"
        value={assigneeFilter}
        onChange={setAssigneeFilter}
        options={assigneeOptions}
      />
      <TagFilter
        runTags={filters.tagOptions}
        projectId={projectId}
        selectedIds={filters.tagFilter}
        onChange={filters.setTagFilter}
        counts={filters.tagCounts}
      />
      {filters.hasFilters && (
        <Button
          type="button"
          variant="ghost"
          h="36px"
          px="8px"
          gap="6px"
          borderRadius="8px"
          fontSize="14px"
          fontWeight="normal"
          color="text.blackAndWhite"
          _icon={{ boxSize: '14px' }}
          flexShrink={0}
          onClick={filters.resetFilters}
        >
          <FiRotateCcw aria-hidden="true" />
          Reset filters
        </Button>
      )}
    </HStack>
  );
};
