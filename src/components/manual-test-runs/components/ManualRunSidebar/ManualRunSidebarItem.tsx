// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { Box, Button, HStack, Text, VStack } from '@chakra-ui/react';

import { formatRecordTimestamp } from '@/utils/formatRecordTimestamp';
import type { ManualTestRunSummary } from '@/redux/apis/generatedApi';

import { MANUAL_RUN_STATUS } from '../../constants';
import { ManualRunProgress } from '../ManualRunProgress';
import { resultColors } from '../manualRunResults';

interface ManualRunSidebarItemProps {
  item: ManualTestRunSummary;
  selected: boolean;
  onSelectRun: (runId: string) => void;
}

export const ManualRunSidebarItem = ({ item, selected, onSelectRun }: ManualRunSidebarItemProps) => {
  const timestamp = formatRecordTimestamp(item.completedAt ?? item.startedAt);
  const markedCount = item.scenarioCount - item.untestedCount;
  const cardProps = {
    'aria-current': selected,
    className: 'group',
    color: 'text.main',
    bg: selected ? 'bg.active' : 'transparent',
    _hover: { bg: selected ? 'bg.active' : 'bg.activeSecondary', color: 'text.main' },
    _focusVisible: { outline: '2px solid', outlineColor: 'text.main', outlineOffset: '1px' },
  } as const;

  if (item.status === MANUAL_RUN_STATUS.COMPLETED) {
    const resultLabel =
      item.failedCount > 0
        ? 'Failed'
        : item.blockedCount > 0 || item.skippedCount > 0
          ? 'Blocked or skipped'
          : 'Passed';
    const resultColor =
      resultLabel === 'Failed'
        ? resultColors.failed.fill
        : resultLabel === 'Blocked or skipped'
          ? resultColors.blocked.fill
          : resultColors.passed.fill;
    return (
      <Button
        variant="ghost"
        {...cardProps}
        h="auto"
        minH="0"
        w="full"
        whiteSpace="normal"
        px={2}
        py={2}
        justifyContent="flex-start"
        textAlign="left"
        onClick={() => onSelectRun(item.id)}
      >
        <HStack align="start" w="full" gap={2}>
          <Box
            boxSize="7px"
            borderRadius="full"
            bg={resultColor}
            flexShrink={0}
            mt="7px"
            role="img"
            aria-label={resultLabel}
          />
          <VStack align="stretch" gap={0} minW={0} flex="1">
            <Text fontSize="sm" fontWeight="medium" truncate title={item.title}>
              {item.title}
            </Text>
            <Text fontSize="xs" color="text.secondary" _groupHover={{ color: 'text.main' }}>
              {timestamp && `${timestamp} · `}
              {item.passedCount}/{item.scenarioCount} passed
            </Text>
          </VStack>
        </HStack>
      </Button>
    );
  }
  return (
    <Button
      variant="ghost"
      {...cardProps}
      textAlign="left"
      justifyContent="flex-start"
      h="auto"
      minH="60px"
      px={2}
      py={2}
      whiteSpace="normal"
      onClick={() => onSelectRun(item.id)}
    >
      <VStack align="stretch" gap={1} w="100%">
        <Text fontSize="sm" fontWeight="medium" lineClamp={1} title={item.title}>
          {item.title}
        </Text>
        <Text fontSize="xs" color="text.secondary" _groupHover={{ color: 'text.main' }}>
          {timestamp && `${timestamp} · `}
          {markedCount}/{item.scenarioCount} marked
        </Text>
        <ManualRunProgress
          label={`${markedCount} of ${item.scenarioCount} marked`}
          counts={{
            passed: item.passedCount,
            failed: item.failedCount,
            blocked: item.blockedCount,
            skipped: item.skippedCount,
            untested: item.untestedCount,
          }}
        />
      </VStack>
    </Button>
  );
};
