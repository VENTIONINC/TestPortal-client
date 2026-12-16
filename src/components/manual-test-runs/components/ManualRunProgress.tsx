// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { Box, Flex } from '@chakra-ui/react';

import type { ManualTestRunScenarioResult } from '@/redux/apis/generatedApi';

import { MANUAL_RUN_RESULT } from '../constants';
import { RESULTS, resultColors } from './manualRunResults';

interface ManualRunProgressProps {
  counts: Record<ManualTestRunScenarioResult, number>;
  label: string;
}

export const ManualRunProgress = ({ counts, label }: ManualRunProgressProps) => (
  <Flex role="img" aria-label={label} h="1.5" borderRadius="full" overflow="hidden" bg="bg.subtle">
    {[...RESULTS, MANUAL_RUN_RESULT.UNTESTED].map(
      (result) => counts[result] > 0 && <Box key={result} flex={counts[result]} bg={resultColors[result].fill} />,
    )}
  </Flex>
);
