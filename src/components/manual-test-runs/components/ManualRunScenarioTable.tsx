// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useRef, type Dispatch, type KeyboardEvent, type SetStateAction } from 'react';
import { Box, Button, HStack, Table, Text, VStack } from '@chakra-ui/react';
import { Link } from 'react-router';
import { FiCheck, FiSkipForward, FiSlash, FiX } from 'react-icons/fi';

import { TagChips } from '@/components/test-scenarios/tags';
import type { ManualTestRunScenarioRead, ManualTestRunScenarioResult } from '@/redux/apis/generatedApi';

import { MANUAL_RUN_RESULT } from '../constants';
import { AssigneePicker } from './AssigneePicker';
import { RESULTS, resultColors, resultExplanations, resultLabels } from './manualRunResults';

const resultIcons = {
  passed: FiCheck,
  failed: FiX,
  blocked: FiSlash,
  skipped: FiSkipForward,
} as const;

const INSTRUCTION_FIELDS = [
  ['Details', 'details'],
  ['Preconditions', 'preconditions'],
  ['Test data', 'testData'],
] as const;

interface ManualRunScenarioTableProps {
  runId: string;
  completed: boolean;
  writesBlocked: boolean;
  empty: boolean;
  onResetFilters?: () => void;
  visibleScenarios: ManualTestRunScenarioRead[];
  selectedScenarioIds: string[];
  setSelectedScenarioIds: Dispatch<SetStateAction<string[]>>;
  expandedScenarioId: string | undefined;
  setExpandedScenarioId: Dispatch<SetStateAction<string | undefined>>;
  users: Array<{ id: string; name: string }>;
  onLoadUsers: () => void;
  onUpdateAssignee: (scenarioId: string, assigneeId: string | null) => void;
  onUpdateResult: (scenario: ManualTestRunScenarioRead, result: ManualTestRunScenarioResult) => void;
  onScenarioKeyDown: (scenario: ManualTestRunScenarioRead, event: KeyboardEvent) => void;
  onReorder: (sourceId: string, targetId: string) => void;
}

export const ManualRunScenarioTable = ({
  runId,
  completed,
  writesBlocked,
  empty,
  onResetFilters,
  visibleScenarios,
  selectedScenarioIds,
  setSelectedScenarioIds,
  expandedScenarioId,
  setExpandedScenarioId,
  users,
  onLoadUsers,
  onUpdateAssignee,
  onUpdateResult,
  onScenarioKeyDown,
  onReorder,
}: ManualRunScenarioTableProps) => {
  const draggedScenarioId = useRef<string | undefined>(undefined);

  const handleDragStart = (scenarioId: string, event: React.DragEvent<HTMLTableRowElement>) => {
    draggedScenarioId.current = scenarioId;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', scenarioId);
  };

  const handleDragOver = (event: React.DragEvent<HTMLTableRowElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (scenarioId: string, event: React.DragEvent<HTMLTableRowElement>) => {
    event.preventDefault();
    if (draggedScenarioId.current) onReorder(draggedScenarioId.current, scenarioId);
    draggedScenarioId.current = undefined;
  };

  const handleDragEnd = () => {
    draggedScenarioId.current = undefined;
  };

  const handleToggleInstructions = (scenarioId: string) => {
    setExpandedScenarioId((current) => (current === scenarioId ? undefined : scenarioId));
  };

  const handleScenarioSelectionChange = (scenarioId: string, checked: boolean) => {
    setSelectedScenarioIds((current) =>
      checked ? [...current, scenarioId] : current.filter((id) => id !== scenarioId),
    );
  };

  return (
    <Box overflowX="auto" borderWidth="1px" borderColor="border" borderRadius="md">
      <Table.Root size="sm" variant="line" tableLayout="fixed" minW="950px" w="full">
        <colgroup>
          <col style={{ width: '28px' }} />
          <col style={{ width: '40px' }} />
          <col style={{ width: '152px' }} />
          <col style={{ width: '80px' }} />
          <col />
          <col style={{ width: '160px' }} />
          <col style={{ width: '140px' }} />
          <col style={{ width: '150px' }} />
        </colgroup>
        <Table.Header>
          <Table.Row bg="bg.subtle">
            <Table.ColumnHeader aria-label="Reorder" w="28px"></Table.ColumnHeader>
            <Table.ColumnHeader textAlign="center" verticalAlign="middle">
              <input
                aria-label="Select visible scenarios"
                type="checkbox"
                style={{ width: '16px', height: '16px', display: 'block', margin: 'auto' }}
                disabled={completed || empty}
                checked={
                  visibleScenarios.length > 0 && visibleScenarios.every((item) => selectedScenarioIds.includes(item.id))
                }
                onChange={(event) =>
                  setSelectedScenarioIds((current) =>
                    event.target.checked
                      ? [...new Set([...current, ...visibleScenarios.map((item) => item.id)])]
                      : current.filter((id) => !visibleScenarios.some((item) => item.id === id)),
                  )
                }
              />
            </Table.ColumnHeader>
            <Table.ColumnHeader>Status</Table.ColumnHeader>
            <Table.ColumnHeader>Key</Table.ColumnHeader>
            <Table.ColumnHeader>Title</Table.ColumnHeader>
            <Table.ColumnHeader>Folder</Table.ColumnHeader>
            <Table.ColumnHeader>Tags</Table.ColumnHeader>
            <Table.ColumnHeader>Assignee</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {empty && (
            <Table.Row>
              <Table.Cell colSpan={8} textAlign="center" py="48px" px="16px">
                <Text role="status" fontSize="14px" color="text.secondary">
                  No scenarios match these filters
                </Text>
                {onResetFilters && (
                  <Button
                    type="button"
                    variant="plain"
                    color="text.blackAndWhite"
                    fontSize="16px"
                    fontWeight="normal"
                    h="auto"
                    p={0}
                    mt={3}
                    _hover={{ textDecoration: 'underline' }}
                    onClick={onResetFilters}
                  >
                    Reset filters
                  </Button>
                )}
              </Table.Cell>
            </Table.Row>
          )}
          {visibleScenarios.map((scenario) => {
            const isRowSelected = selectedScenarioIds.includes(scenario.id);
            return (
              <Table.Row
                id={`manual-run-scenario-${scenario.id}`}
                key={scenario.id}
                tabIndex={0}
                draggable={!completed && !writesBlocked}
                onDragStart={(event) => handleDragStart(scenario.id, event)}
                onDragOver={handleDragOver}
                onDrop={(event) => handleDrop(scenario.id, event)}
                onDragEnd={handleDragEnd}
                onKeyDown={(event) => onScenarioKeyDown(scenario, event)}
                className="group"
                color="text.main"
                bg={isRowSelected ? 'bg.active' : resultColors[scenario.result].row}
                _hover={
                  scenario.result === MANUAL_RUN_RESULT.UNTESTED && !isRowSelected ? { bg: 'bg.hover' } : undefined
                }
                _focusVisible={{ outline: '2px solid', outlineColor: 'text.main', outlineOffset: '-2px' }}
              >
                <Table.Cell
                  color="text.secondary"
                  _groupHover={{ color: 'text.main' }}
                  cursor={completed ? 'default' : 'grab'}
                  aria-label={`Drag ${scenario.title} to reorder`}
                  title="Drag to reorder"
                >
                  ⠿
                </Table.Cell>
                <Table.Cell textAlign="center" verticalAlign="middle">
                  <input
                    aria-label={`Select ${scenario.title}`}
                    type="checkbox"
                    style={{ width: '16px', height: '16px', display: 'block', margin: 'auto' }}
                    disabled={completed}
                    checked={isRowSelected}
                    onChange={(event) => handleScenarioSelectionChange(scenario.id, event.currentTarget.checked)}
                  />
                </Table.Cell>
                <Table.Cell>
                  <HStack gap={1}>
                    {RESULTS.map((result) => {
                      const ResultIcon = resultIcons[result];
                      const isSelected = scenario.result === result;
                      const { fill, icon } = resultColors[result];

                      return (
                        <Button
                          key={result}
                          size="xs"
                          minW="30px"
                          w="30px"
                          h="30px"
                          p={0}
                          display="inline-flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize="18px"
                          lineHeight="1"
                          variant={isSelected ? 'solid' : 'outline'}
                          bg={isSelected ? fill : 'bg.panel'}
                          color={isSelected ? icon : 'text.main'}
                          borderColor={isSelected ? fill : 'border.main'}
                          _hover={{
                            bg: isSelected ? fill : 'bg.hover',
                            '&:not(:focus-visible)': { outline: '1px solid', outlineColor: 'text.main' },
                          }}
                          _focusVisible={{
                            outline: '2px solid',
                            outlineColor: 'text.main',
                            outlineOffset: '2px',
                            boxShadow: '0 0 0 2px {colors.bg.panel}',
                          }}
                          _disabled={{ opacity: 1, cursor: 'not-allowed' }}
                          aria-label={`${scenario.title}: mark ${resultLabels[result]}`}
                          aria-pressed={isSelected}
                          title={`${resultLabels[result]} (${result[0].toUpperCase()}). ${resultExplanations[result]} ${isSelected ? 'Select again to reset this scenario to Untested.' : `Select to mark this scenario ${resultLabels[result]}.`}`}
                          disabled={completed || writesBlocked}
                          onClick={() => onUpdateResult(scenario, result)}
                        >
                          <ResultIcon size={18} strokeWidth={2.5} aria-hidden="true" />
                        </Button>
                      );
                    })}
                  </HStack>
                </Table.Cell>
                <Table.Cell>{scenario.sourceScenarioKey}</Table.Cell>
                <Table.Cell>
                  <VStack align="start" gap={0} minW={0}>
                    <HStack gap={1} align="center" maxW="full" minW={0}>
                      <Box
                        asChild
                        fontWeight="medium"
                        minW={0}
                        overflow="hidden"
                        textOverflow="ellipsis"
                        whiteSpace="nowrap"
                        title={scenario.title}
                      >
                        <Link
                          to={`/manual-test-runs/${encodeURIComponent(runId)}/scenarios/${encodeURIComponent(scenario.id)}`}
                          aria-label={`Open ${scenario.title}`}
                        >
                          {scenario.title}
                        </Link>
                      </Box>
                      <Button
                        size="xs"
                        variant="ghost"
                        minW="5"
                        h="5"
                        p={0}
                        flexShrink={0}
                        aria-label={`Instructions for ${scenario.title}`}
                        aria-expanded={expandedScenarioId === scenario.id}
                        onClick={() => handleToggleInstructions(scenario.id)}
                      >
                        ⓘ
                      </Button>
                    </HStack>
                    {expandedScenarioId === scenario.id && (
                      <Box py={2} whiteSpace="pre-wrap">
                        {INSTRUCTION_FIELDS.map(([label, field]) => {
                          const value = scenario[field];
                          return (
                            value && (
                              <Box key={field} mb={2}>
                                <Text fontWeight="semibold">{label}</Text>
                                <Text>{value}</Text>
                              </Box>
                            )
                          );
                        })}
                        <Text fontWeight="semibold">Steps</Text>
                        {scenario.steps.length ? (
                          [...scenario.steps]
                            .sort((a, b) => a.position - b.position)
                            .map((step, index) => (
                              <Box key={step.id} mt={2}>
                                <Text>
                                  {index + 1}. {step.action}
                                </Text>
                                <Text color="text.secondary" _groupHover={{ color: 'text.main' }}>
                                  Expected: {step.expectedResult || 'Not specified'}
                                </Text>
                              </Box>
                            ))
                        ) : (
                          <Text color="text.secondary" _groupHover={{ color: 'text.main' }}>
                            No steps captured.
                          </Text>
                        )}
                      </Box>
                    )}
                  </VStack>
                </Table.Cell>
                <Table.Cell fontSize="13px" overflowWrap="anywhere">
                  {scenario.folderPath ?? 'Unfiled'}
                </Table.Cell>
                <Table.Cell>
                  <TagChips tags={scenario.tags ?? []} limit={2} />
                </Table.Cell>
                <Table.Cell>
                  <AssigneePicker
                    scenario={scenario}
                    users={users}
                    disabled={completed || writesBlocked}
                    onOpen={onLoadUsers}
                    onChange={(assigneeId) => onUpdateAssignee(scenario.id, assigneeId)}
                  />
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    </Box>
  );
};
