// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useCallback, useMemo } from 'react';
import { Box, Button, ButtonGroup, Card, HStack, IconButton, Text } from '@chakra-ui/react';
import { Chart, useChart } from '@chakra-ui/charts';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FiBarChart2, FiLayers } from 'react-icons/fi';

import type { CategoriesChartDatum, CategorySeries, MetricsBarChartProps } from '@/types';
import { computeYAxisTicks } from '@/utils/chartAxis';

type TooltipProps = {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: CategoriesChartDatum }>;
  label?: string | number;
  series: CategorySeries[];
  bg: string;
  border: string;
  text: string;
};

type MultipleBarShapeProps = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  payload?: CategoriesChartDatum;
};

export const MetricsBarChart = ({
  embedded = false,
  title = '',
  data,
  series,
  view,
  onViewChange,
  valueMode = 'count',
  onValueModeChange,
  height = 320,
  yDomain,
  stackedBarSize = 52,
  multipleBarSize = 10,
  showLegend = true,
  showToggle = true,
  showValueToggle = false,
}: MetricsBarChartProps) => {
  const tooltipBg = 'bg.panel';
  const tooltipBorder = 'border.subtle';
  const tooltipText = 'text.main';
  const cursorFill = 'rgba(0,0,0,0.05)'; // Keep as is if no theme token for cursor

  const normalizedData: CategoriesChartDatum[] = useMemo(() => {
    return data.map((row) => {
      if (valueMode !== 'percent') {
        return row;
      }

      const total = series.reduce((sum, item) => sum + (Number(row[item.name]) || 0), 0);
      const nextRow = { ...row } as CategoriesChartDatum;

      series.forEach((item) => {
        const rawValue = Number(row[item.name]) || 0;
        nextRow[item.name] = total > 0 ? Number(((rawValue / total) * 100).toFixed(1)) : 0;
      });

      return nextRow;
    });
  }, [data, valueMode, series]);

  const chartSeries = useMemo(() => series.map((item) => ({ name: item.name, color: item.color })), [series]);

  const chart = useChart({
    data: normalizedData,
    series: chartSeries,
  });

  const yAxis = useMemo(() => {
    const rawMax = valueMode === 'percent' ? 100 : (yDomain?.[1] ?? 50);
    return computeYAxisTicks(rawMax);
  }, [valueMode, yDomain]);

  const valueSuffix = useMemo(() => (valueMode === 'percent' ? '%' : ''), [valueMode]);

  const renderTooltip = useCallback(
    ({ active, payload, label, series, bg, border, text }: TooltipProps) => {
      if (!active || !payload?.length) {
        return null;
      }

      const row = payload[0].payload;
      if (!row) {
        return null;
      }

      return (
        <Box bg={bg} borderWidth="1px" borderColor={border} borderRadius="md" px={3} py={2} color={text}>
          <Text fontSize="sm" fontWeight="semibold" mb={1}>
            {label}
          </Text>
          <HStack
            gap={embedded ? 1 : 3}
            flexWrap="wrap"
            flexDirection={embedded ? 'column' : 'row'}
            align={embedded ? 'stretch' : 'center'}
          >
            {series.map((item) => (
              <HStack key={item.name} gap={2} align="center" whiteSpace="nowrap">
                <Box w="8px" h="8px" borderRadius="sm" bg={item.color} />
                <Text fontSize={embedded ? 'sm' : 'md'} flex={embedded ? 1 : undefined}>
                  {item.label}
                </Text>
                <Text fontSize="sm" fontWeight="semibold">
                  {row[item.name] ?? 0}
                  {valueSuffix}
                </Text>
              </HStack>
            ))}
          </HStack>
        </Box>
      );
    },
    [valueSuffix, embedded],
  );

  const tooltipContent = useCallback(
    ({ active, payload, label }: Pick<TooltipProps, 'active' | 'payload' | 'label'>) =>
      renderTooltip({
        active,
        payload,
        label,
        series,
        bg: tooltipBg,
        border: tooltipBorder,
        text: tooltipText,
      }),
    [renderTooltip, series, tooltipBg, tooltipBorder, tooltipText],
  );

  const tooltipCursor = useMemo(() => ({ fill: cursorFill }), [cursorFill]);
  const tooltipWrapperStyle = useMemo(() => ({ zIndex: 10, width: embedded ? 'max-content' : undefined }), [embedded]);
  const xAxisPadding = useMemo(() => ({ left: 20, right: 20 }), []);
  const chartMargin = useMemo(() => ({ top: 10, right: 10, left: 0, bottom: 0 }), []);
  const multipleBarGap = 8;

  const renderMultipleBarShape = useCallback(
    (
      { x = 0, y = 0, width = 0, height = 0, fill, payload }: MultipleBarShapeProps,
      item: CategorySeries,
      itemIndex: number,
    ) => {
      const activeSeries = series.filter((candidate) => Number(payload?.[candidate.name]) > 0);
      const activeIndex = activeSeries.findIndex((candidate) => candidate.name === item.name);

      if (activeIndex < 0 || height <= 0) {
        return <></>;
      }

      // Recharts allocates a slot even for a zero value. Use the original
      // slots to find the tick, then center the nonzero bars around that tick.
      const slotGap = embedded ? 0 : multipleBarGap;
      const slotWidth = embedded ? width : multipleBarSize;
      const center =
        x - itemIndex * (width + slotGap) + (series.length * slotWidth + (series.length - 1) * slotGap) / 2;
      const barWidth = embedded ? Math.min(24, width * 0.8) : multipleBarSize;
      const gap = embedded ? Math.min(5, width * 0.2) : multipleBarGap;
      const offset = (activeIndex - (activeSeries.length - 1) / 2) * (barWidth + gap);

      return <rect x={center + offset - barWidth / 2} y={y} width={barWidth} height={height} fill={fill} />;
    },
    [embedded, multipleBarSize, multipleBarGap, series],
  );

  const legend = showLegend && (
    <HStack
      gap={embedded ? 3 : 5}
      wrap={embedded ? 'wrap' : undefined}
      justify={embedded ? 'flex-start' : 'flex-end'}
      fontSize="sm"
      color="fg.muted"
    >
      {series.map((item) => (
        <HStack key={item.name} align="center" whiteSpace="nowrap" flexShrink={0}>
          <Box w="10px" h="10px" borderRadius="xs" bg={item.color} />
          <Text fontSize="3xs">{item.label}</Text>
        </HStack>
      ))}
    </HStack>
  );

  return (
    <Card.Root variant={embedded ? 'subtle' : undefined} bg={embedded ? 'transparent' : undefined}>
      <Card.Body p={embedded ? 0 : undefined}>
        <Box bg={embedded ? 'transparent' : 'bg.cardSecondary'} borderRadius="lg" p={embedded ? 0 : '20px'}>
          <HStack
            justify="space-between"
            align="center"
            mb={embedded ? 2 : 4}
            gap={4}
            flexWrap={embedded ? 'wrap-reverse' : 'wrap'}
          >
            {embedded ? legend : <Text fontWeight="semibold">{title}</Text>}
            <HStack gap={4} flexWrap="wrap" justify="flex-end" ms={embedded ? 'auto' : undefined}>
              <HStack gap={2} wrap="wrap">
                {showValueToggle && (
                  <ButtonGroup size="sm" attached variant="outline">
                    <Button
                      variant={valueMode === 'count' ? 'solid' : 'ghost'}
                      aria-label="Count view"
                      aria-pressed={valueMode === 'count'}
                      onClick={() => onValueModeChange?.('count')}
                      w="32px"
                      minW="32px"
                      p={0}
                    >
                      N
                    </Button>
                    <Button
                      variant={valueMode === 'percent' ? 'solid' : 'ghost'}
                      aria-label="Percent view"
                      aria-pressed={valueMode === 'percent'}
                      onClick={() => onValueModeChange?.('percent')}
                      w="32px"
                      minW="32px"
                      p={0}
                    >
                      %
                    </Button>
                  </ButtonGroup>
                )}
                {showToggle && (
                  <HStack gap={2} p={1} borderRadius="md" bg="bg.subtle">
                    <IconButton
                      size="sm"
                      variant={view === 'stacked' ? 'solid' : 'ghost'}
                      aria-label="Stacked view"
                      aria-pressed={view === 'stacked'}
                      onClick={() => onViewChange?.('stacked')}
                    >
                      <FiLayers />
                    </IconButton>
                    <IconButton
                      size="sm"
                      variant={view === 'multiple' ? 'solid' : 'ghost'}
                      aria-label="Multiple view"
                      aria-pressed={view === 'multiple'}
                      onClick={() => onViewChange?.('multiple')}
                    >
                      <FiBarChart2 />
                    </IconButton>
                  </HStack>
                )}
              </HStack>
            </HStack>
          </HStack>
          {!embedded && (
            <Box display="flex" justifyContent="end">
              {legend}
            </Box>
          )}
          <Box
            h={embedded ? `calc(${height}px + var(--dashboard-plot-extra, 0px))` : `${height}px`}
            w={embedded ? 'full' : 'calc(100% + 40px)'}
            mx={embedded ? 0 : '-36px'}
            minW={0}
            position="relative"
          >
            <Box position="absolute" inset={0}>
              <ResponsiveContainer width="100%" height="100%">
                <Chart.Root chart={chart} fontSize="3xs">
                  <BarChart
                    data={chart.data}
                    margin={chartMargin}
                    barGap={view === 'stacked' || embedded ? 0 : multipleBarGap}
                    barCategoryGap={embedded ? '10%' : 20}
                  >
                    <CartesianGrid
                      stroke={chart.color('border.main')}
                      strokeDasharray="3 3"
                      strokeOpacity={0.6}
                      vertical={false}
                      horizontal
                    />
                    <XAxis
                      dataKey={chart.key('date')}
                      axisLine={false}
                      tickLine={false}
                      stroke={chart.color('fg.muted')}
                      fontSize={12}
                      padding={xAxisPadding}
                      minTickGap={embedded ? 12 : undefined}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      stroke={chart.color('fg.muted')}
                      fontSize={12}
                      domain={yAxis.domain}
                      ticks={yAxis.ticks}
                      interval={0}
                      allowDecimals={false}
                    />
                    <Tooltip cursor={tooltipCursor} wrapperStyle={tooltipWrapperStyle} content={tooltipContent} />
                    {series.map((item, itemIndex) => (
                      <Bar
                        key={item.name}
                        dataKey={chart.key(item.name)}
                        fill={chart.color(item.color)}
                        stackId={view === 'stacked' ? 'issues' : undefined}
                        maxBarSize={embedded && view === 'stacked' ? stackedBarSize : undefined}
                        barSize={embedded ? undefined : view === 'stacked' ? stackedBarSize : multipleBarSize}
                        shape={
                          view === 'multiple'
                            ? (props: unknown) =>
                                renderMultipleBarShape(props as MultipleBarShapeProps, item, itemIndex)
                            : undefined
                        }
                      />
                    ))}
                  </BarChart>
                </Chart.Root>
              </ResponsiveContainer>
            </Box>
          </Box>
        </Box>
      </Card.Body>
    </Card.Root>
  );
};
