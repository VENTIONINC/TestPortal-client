// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { HStack, SimpleGrid, Flex, Box, Text, Card, Icon } from '@chakra-ui/react';

import { TestStat } from '../../../types';

export const Stats = ({ stats, columns }: { stats: TestStat[]; columns?: number | Record<string, number> }) => (
  <SimpleGrid columns={columns || { base: 1 }} gap={2}>
    {stats.map((stat) => (
      <Card.Root key={stat.label}>
        <Card.Body p="10px 12px">
          <Flex align="center" justify="space-between" gap={2} wrap="wrap">
            <HStack flex="1" minW="90px">
              <Icon as={stat.icon} boxSize="22px" flexShrink={0} color={stat.color} />
              <Text fontSize="md" color="fg.muted">
                {stat.label}
              </Text>
            </HStack>
            <Box ml="auto">
              <Text
                fontSize="2xl"
                whiteSpace="nowrap"
                fontVariantNumeric="tabular-nums"
                fontWeight={500}
                lineHeight="1"
                color={stat.color}
              >
                {stat.value}
              </Text>
            </Box>
          </Flex>
        </Card.Body>
      </Card.Root>
    ))}
  </SimpleGrid>
);
