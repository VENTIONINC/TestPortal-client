// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { Box, Card, HStack, Text, VStack } from '@chakra-ui/react';
import { Chart } from '@chakra-ui/charts';
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from 'recharts';

import { DashboardStatusMetrics } from '@/components/dashboard/utils/statusMetrics';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius}
      outerRadius={outerRadius + Math.min(7, outerRadius * 0.08)}
      startAngle={startAngle}
      endAngle={endAngle}
      fill={fill}
    />
  );
};

interface DonutChartProps {
  title: string;
  embedded?: boolean;
  metrics: DashboardStatusMetrics;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  donutChart: any;
}

export const DonutChart = ({ title, metrics, donutChart, embedded }: DonutChartProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const activeIndex = donutChart.data.findIndex((item: any) => item.name === 'passed');

  // Fit the count inside the ring as both its diameter and the digit count change.
  const countFontSize = `min(1.5rem, 19cqi, ${80 / String(metrics.total).length}cqi)`;
  const legend = [
    { label: 'passed', value: metrics.passed, color: embedded ? 'dashboard.green' : 'green.400' },
    { label: 'failed', value: metrics.failed, color: 'dashboard.red' },
    { label: 'skipped', value: metrics.skipped, color: embedded ? 'dashboard.gray' : 'gray.400' },
    { label: 'timed out', value: metrics.timedOut, color: embedded ? 'dashboard.yellow' : 'yellow.400' },
  ];
  return (
    <Card.Root borderRadius="lg" bg={embedded ? 'transparent' : undefined} borderWidth={embedded ? 0 : undefined}>
      <Card.Body p={embedded ? 0 : undefined}>
        <VStack gap={4} align="center">
          {!embedded && (
            <Text fontWeight="semibold" mt="2px" mb={5}>
              {title}
            </Text>
          )}
          <Box
            position="relative"
            maxW="full"
            w={embedded ? '210px' : '190px'}
            aspectRatio={1}
            css={{ containerType: 'inline-size' }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <Chart.Root chart={donutChart}>
                <PieChart>
                  <Pie
                    data={donutChart.data}
                    dataKey="value"
                    isAnimationActive={embedded ? false : undefined}
                    innerRadius="70%"
                    outerRadius="92%"
                    startAngle={90}
                    endAngle={-270}
                    // @ts-expect-error activeIndex is a valid Recharts Pie prop at runtime
                    activeIndex={activeIndex}
                    activeShape={renderActiveShape}
                    stroke="none"
                  >
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {donutChart.series.map((item: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={donutChart.color(item.color)} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip cursor={false} content={<Chart.Tooltip hideLabel />} wrapperStyle={{ zIndex: 10 }} />
                </PieChart>
              </Chart.Root>
            </ResponsiveContainer>
            <Box
              position="absolute"
              inset={0}
              display="flex"
              alignItems="center"
              justifyContent="center"
              pointerEvents="none"
            >
              <VStack gap={0} lineHeight="1.15">
                <Text fontSize="xs" color="fg.muted">
                  Total
                </Text>
                <Text fontSize={countFontSize} fontWeight="bold">
                  {metrics.total}
                </Text>
              </VStack>
            </Box>
          </Box>
          <HStack
            gap={embedded ? 3 : 6}
            fontSize="sm"
            color="fg.muted"
            mt={embedded ? 1 : 4}
            wrap="wrap"
            justify="center"
          >
            {legend.map(({ label, value, color }) => (
              <HStack key={label} whiteSpace="nowrap" flexShrink={0}>
                <Box w="2" h="2" bg={color} borderRadius="xs" />
                <Text>
                  {label}{' '}
                  <Text as="span" fontWeight={embedded ? 'semibold' : undefined} color={embedded ? 'fg' : undefined}>
                    {value}
                  </Text>
                </Text>
              </HStack>
            ))}
          </HStack>
        </VStack>
      </Card.Body>
    </Card.Root>
  );
};
