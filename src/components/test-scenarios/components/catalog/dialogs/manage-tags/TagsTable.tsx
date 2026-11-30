// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { Box, HStack, IconButton, Table, Text } from '@chakra-ui/react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

import type { ManagedScenarioTag } from '@/redux/apis/generatedApi';

interface Props {
  matches: ManagedScenarioTag[];
  checkedIds: ReadonlySet<string>;
  matchingChecked: number;
  allMatchesChecked: boolean;
  emptyMessage?: string;
  selectMatches: () => void;
  handleToggleTag: (id: string) => void;
  startEditor: (tag: ManagedScenarioTag) => void;
  startDeletion: (tags: ManagedScenarioTag[]) => void;
}

export function TagsTable({
  matches,
  checkedIds,
  matchingChecked,
  allMatchesChecked,
  emptyMessage,
  selectMatches,
  handleToggleTag,
  startEditor,
  startDeletion,
}: Props) {
  return (
    <Box
      borderWidth="1px"
      borderColor="border.main"
      borderRadius="xl"
      overflow="auto"
      h="min(402px, calc(100dvh - 248px))"
      minH="140px"
    >
      <Table.Root
        aria-label="Project tags"
        size="sm"
        stickyHeader
        tableLayout="fixed"
        minW="620px"
        css={{
          '& th, & td': { px: 2, py: 1 },
          '& th': { fontSize: 'xs', color: 'text.secondary', bg: 'bg.subtle' },
          '& input[type=checkbox]': { width: '16px', height: '16px', verticalAlign: 'middle' },
        }}
      >
        <Table.Header>
          <Table.Row h="40px">
            <Table.ColumnHeader w="48px" textAlign="center">
              <input
                type="checkbox"
                aria-label="Select matching tags"
                checked={allMatchesChecked}
                ref={(element) => {
                  if (element) element.indeterminate = matchingChecked > 0 && !allMatchesChecked;
                }}
                disabled={!matches.length}
                onChange={selectMatches}
              />
            </Table.ColumnHeader>
            <Table.ColumnHeader w="21%">Name</Table.ColumnHeader>
            <Table.ColumnHeader>Description</Table.ColumnHeader>
            <Table.ColumnHeader textAlign="right" w="100px">
              Used in
            </Table.ColumnHeader>
            <Table.ColumnHeader w="84px" aria-label="Actions" />
          </Table.Row>
        </Table.Header>
        <Table.Body color="text.secondary">
          {matches.map((tag) => (
            <Table.Row key={tag.id} h="49px">
              <Table.Cell textAlign="center">
                <input
                  type="checkbox"
                  aria-label={`Select ${tag.name}`}
                  checked={checkedIds.has(tag.id)}
                  onChange={() => handleToggleTag(tag.id)}
                />
              </Table.Cell>
              <Table.Cell>
                <Text
                  as="span"
                  display="inline-block"
                  maxW="full"
                  overflowWrap="anywhere"
                  bg={{ base: '#EEEEEE', _dark: 'bg.subtle' }}
                  borderRadius="full"
                  px={2}
                  fontSize="xs"
                  fontWeight="medium"
                >
                  {tag.name}
                </Text>
              </Table.Cell>
              <Table.Cell overflowWrap="anywhere">{tag.description || 'No description'}</Table.Cell>
              <Table.Cell textAlign="right" whiteSpace="nowrap">
                {tag.usageCount} {tag.usageCount === 1 ? 'scenario' : 'scenarios'}
              </Table.Cell>
              <Table.Cell>
                <HStack gap={1} css={{ '& button': { color: 'inherit' }, '& button svg': { boxSize: '14px' } }}>
                  <IconButton
                    aria-label={`Edit ${tag.name}`}
                    variant="ghost"
                    size="xs"
                    onClick={() => startEditor(tag)}
                  >
                    <FiEdit2 />
                  </IconButton>
                  <IconButton
                    aria-label={`Delete ${tag.name}`}
                    variant="ghost"
                    size="xs"
                    onClick={() => startDeletion([tag])}
                  >
                    <FiTrash2 />
                  </IconButton>
                </HStack>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
      {emptyMessage && (
        <Text p={3} color="text.secondary" fontSize="sm">
          {emptyMessage}
        </Text>
      )}
    </Box>
  );
}
