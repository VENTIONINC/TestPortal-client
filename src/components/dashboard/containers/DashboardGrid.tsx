// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import './DashboardGrid.css';

import { ReactNode, useCallback, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import GridLayout from 'react-grid-layout/legacy';
import type { Layout } from 'react-grid-layout/legacy';
import { Box, Button, Flex, Icon, IconButton, Text } from '@chakra-ui/react';
import { useChart } from '@chakra-ui/charts';
import { PiDotsNineBold } from 'react-icons/pi';
import { FaCircleCheck, FaRegCircleXmark } from 'react-icons/fa6';
import { LuCircleHelp, LuClock3, LuRotateCcw, LuSkipForward } from 'react-icons/lu';

import { type DashboardResponse } from '@/redux/apis/generatedApi';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip } from '@/components/ui';
import { aggregateDashboardStatusMetrics } from '@/components/dashboard/utils/statusMetrics';
import { FailureBreakdownChart } from '@/components/dashboard/components/DashboardChart/components';
import { HistoryRegressionRunChart } from '@/components/dashboard/components/DashboardChart/components';

import { AutomationCoverageWidget, type CoverageFilters } from '../components/AutomationCoverageWidget';
import { useChartControls } from '../components/DashboardChart/useChartControls';
import { NoTestRuns } from '../components/ProductQualityWidget';
import { TestDescriptionSummary, TestStat } from '../types';
import { Stats } from '../components/TestDescription/components/stats';
import { DonutChart } from '../components/TestDescription/components/donutChart';
import { PassRateChart } from '../components/DashboardChart/components/PassRateChart';
import { ProductQualityWidget } from '../components';
import {
  columns,
  displayLayout,
  pairedPlotHeight,
  gridSize,
  hasCustomLayout,
  gap,
  rowHeight,
  parseLayouts,
  resolveDrop,
  rowsForHeight,
  samePlacement,
  savePlacement,
} from '../utils/layout';
import { useGridWidth } from './useGridWidth';

const STORAGE_KEY = 'dashboard_grid_layout_v5';

const loadLayouts = () => {
  try {
    return parseLayouts(localStorage.getItem(STORAGE_KEY));
  } catch {
    return {};
  }
};

interface DashboardGridProps {
  projectId: string;
  executionError?: boolean;
  summary?: TestDescriptionSummary;
  history?: DashboardResponse['history'];
  isLoading?: boolean;
  period?: string;
}

export const WIDGET_DESCRIPTIONS = {
  automationCoverage:
    'Percentage of test scenarios marked as automated among those created in the selected period (UTC) and matching the scenario filters.',
  statistics: 'Summary counts for the selected period and execution: total test runs, passed tests, and failed tests.',
  productQuality:
    'Product quality score derived from issue distribution across categories, weighted by category importance. The score is calculated only when at least 80% of issues are categorized. Category weights are configured in the project settings.',
  testRuns: 'Passed vs failed test results in the selected period, shown as a proportional donut chart.',
  passRate: 'Trend of passed and failed tests over time. Switch between absolute counts and percentage view.',
  issuesCategories:
    'Failed tests grouped by issue category (bug, environment, script, performance, other) across the selected period.',
  historyRegressionRuns: 'Regression run outcomes over time: passed, failed, and skipped tests per time bucket.',
} as const;

interface GridCardProps {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
  onMeasure: (id: string, rows: number) => void;
  figure: boolean;
  extraHeight: number;
}
const GridCard = ({ id, title, description, children, onMeasure, figure, extraHeight }: GridCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const heading = 'dashboard-' + id;
  const inset = figure && id !== 'donut' ? 0 : extraHeight / 2;
  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    // Measure natural content, never the height assigned by the grid.
    const observer = new ResizeObserver(([entry]) =>
      onMeasure(id, rowsForHeight(entry.contentRect.height + 2 - extraHeight)),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [id, onMeasure, extraHeight]);
  return (
    <Box
      h="100%"
      borderRadius="xl"
      border="1px solid"
      borderColor="border.muted"
      bg="bg"
      transition="box-shadow 0.2s"
      _hover={{ boxShadow: 'sm', borderColor: 'border.main' }}
    >
      <Box ref={ref} css={{ '--dashboard-plot-extra': extraHeight + 'px' }}>
        <Flex px={4} pt={4} pb={2} align="center" justify="space-between" gap={2} flexShrink={0}>
          <Flex className="drag-handle" cursor="grab" align="center" userSelect="none" minW={0} flex="1">
            <Icon as={PiDotsNineBold} color="fg.muted" mr={2} boxSize="18px" flexShrink={0} />
            <Text as="h2" id={heading} fontSize="md" color="fg" fontWeight="semibold" letterSpacing="tight">
              {title}
            </Text>
          </Flex>
          <Tooltip
            open={helpOpen}
            onOpenChange={({ open }) => setHelpOpen(open)}
            closeOnClick={false}
            content={description}
            contentProps={{ maxW: '300px' }}
            positioning={{ placement: 'top' }}
          >
            <IconButton
              aria-label="About this widget"
              onClick={() => setHelpOpen(true)}
              onBlur={() => setHelpOpen(false)}
              variant="ghost"
              size="xs"
              color="fg.muted"
              cursor="help"
              flexShrink={0}
              minW="auto"
              h="auto"
              p={1}
              _hover={{ color: 'fg', bg: 'bg.subtle' }}
            >
              <Icon as={LuCircleHelp} boxSize="16px" />
            </IconButton>
          </Tooltip>
        </Flex>
        <Box as={figure ? 'figure' : 'div'} aria-labelledby={figure ? heading : undefined} px={4} pb={4}>
          <div style={{ paddingBlock: inset }}>{children}</div>
        </Box>
      </Box>
    </Box>
  );
};

const StatsWidget = ({
  summary,
  history,
}: {
  summary?: TestDescriptionSummary;
  history?: DashboardResponse['history'];
}) => {
  const metrics = aggregateDashboardStatusMetrics(history, summary);

  const stats: TestStat[] = [
    { label: 'Test runs', value: metrics.total, status: 'runs', icon: PiDotsNineBold, color: 'dashboard.base' },
    { label: 'Test passed', value: metrics.passed, status: 'passed', icon: FaCircleCheck, color: 'dashboard.green' },
    { label: 'Test failed', value: metrics.failed, status: 'failed', icon: FaRegCircleXmark, color: 'dashboard.red' },
    { label: 'Test skipped', value: metrics.skipped, status: 'skipped', icon: LuSkipForward, color: 'dashboard.gray' },
    { label: 'Timed out', value: metrics.timedOut, status: 'timedOut', icon: LuClock3, color: 'dashboard.yellow' },
  ];
  return <Stats stats={stats} columns={1} />;
};

const DonutChartWidget = ({
  summary,
  history,
}: {
  summary?: TestDescriptionSummary;
  history?: DashboardResponse['history'];
}) => {
  const metrics = aggregateDashboardStatusMetrics(history, summary);
  const donutData = [
    { name: 'passed', value: metrics.passed, color: 'dashboard.green' },
    { name: 'failed', value: metrics.failed, color: 'dashboard.red' },
    { name: 'skipped', value: metrics.skipped, color: 'dashboard.gray' },
    { name: 'timed out', value: metrics.timedOut, color: 'dashboard.yellow' },
  ];
  const donutChart = useChart({
    data: donutData,
    series: donutData.map((item) => ({ name: item.name as keyof typeof item, color: item.color })),
  });
  return <DonutChart embedded title="Test runs" metrics={metrics} donutChart={donutChart} />;
};

export const DashboardGrid = ({
  projectId,
  summary,
  history,
  period,
  isLoading,
  executionError,
}: DashboardGridProps) => {
  const [filters, setFilters] = useState<CoverageFilters>({});
  const [filterProject, setFilterProject] = useState(projectId);
  // Reset before children render so old IDs are never queried in the new project.
  if (filterProject !== projectId) {
    setFilterProject(projectId);
    setFilters({});
  }
  // Keep view preferences while a loading or empty state replaces the charts.
  const passRateControls = useChartControls();
  const issuesControls = useChartControls();
  const regressionControls = useChartControls();
  const [layouts, setLayouts] = useState(loadLayouts);
  const canReset = useMemo(() => hasCustomLayout(layouts), [layouts]);
  const [gridRevision, resetGrid] = useReducer((revision: number) => revision + 1, 0);
  const [rows, setRows] = useState<Record<string, number>>({});
  const onMeasure = useCallback((id: string, h: number) => {
    setRows((prev) => (prev[id] === h ? prev : { ...prev, [id]: h }));
  }, []);
  const { ref, width } = useGridWidth();
  const size = gridSize(width);
  const empty = !isLoading && aggregateDashboardStatusMetrics(history, summary).total === 0;
  const compact = empty || !!isLoading;
  const layout = useMemo(() => displayLayout(size, layouts, rows, compact), [size, layouts, rows, compact]);
  const save = (next: Layout, heightChangedId?: string) => {
    const updated = savePlacement(layouts, size, next, heightChangedId);
    // The grid keeps its internal positions when normalization yields unchanged props.
    if (samePlacement(layout, displayLayout(size, updated, rows, compact))) resetGrid();
    setLayouts(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };
  const widgets: Record<string, [string, string, ReactNode]> = {
    automationCoverage: [
      'Automation coverage',
      WIDGET_DESCRIPTIONS.automationCoverage,
      projectId && (
        <AutomationCoverageWidget
          key={projectId}
          projectId={projectId}
          period={period ?? '1'}
          filters={filters}
          setFilters={setFilters}
        />
      ),
    ],
    stats: ['Statistics', WIDGET_DESCRIPTIONS.statistics, <StatsWidget summary={summary} history={history} />],
    quality: ['Product quality', WIDGET_DESCRIPTIONS.productQuality, <ProductQualityWidget period={period} />],
    donut: ['Test runs', WIDGET_DESCRIPTIONS.testRuns, <DonutChartWidget summary={summary} history={history} />],
    passRate: [
      'Pass rate',
      WIDGET_DESCRIPTIONS.passRate,
      <PassRateChart
        embedded
        controls={passRateControls}
        data={history}
        height={pairedPlotHeight(layout, 'passRate')}
      />,
    ],
    issues: [
      'Failure Breakdown',
      WIDGET_DESCRIPTIONS.issuesCategories,
      <FailureBreakdownChart
        embedded
        controls={issuesControls}
        data={history}
        height={pairedPlotHeight(layout, 'issues')}
      />,
    ],
    regression: [
      'History regression runs',
      WIDGET_DESCRIPTIONS.historyRegressionRuns,
      <HistoryRegressionRunChart
        embedded
        controls={regressionControls}
        data={history}
        height={pairedPlotHeight(layout, 'regression')}
      />,
    ],
  };

  const handleReset = useCallback(() => {
    setLayouts({});
    resetGrid();
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    // The grid and toolbar provide 16px inside this 8px margin, matching the 24px page gutters.
    <Box ref={ref} position="relative" flex="1" minW={0} mx={2}>
      <Flex justify="flex-end" pt={4} px={4}>
        <Tooltip content="Restore the default widget layout" positioning={{ placement: 'bottom-end' }} openDelay={350}>
          {/* Keep the tooltip reachable by keyboard even on the default layout. */}
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-disabled={!canReset}
            onClick={canReset ? handleReset : undefined}
            bg={{ base: 'white', _dark: 'gray.800' }}
            color={{ base: 'gray.700', _dark: 'gray.200' }}
            borderColor={{ base: 'gray.300', _dark: 'gray.600' }}
            borderRadius="6px"
            gap="6px"
            fontWeight="medium"
            fontSize="sm"
            _hover={{
              bg: { base: 'gray.50', _dark: 'gray.700' },
              color: { base: 'gray.900', _dark: 'white' },
              borderColor: { base: 'gray.400', _dark: 'gray.500' },
            }}
            _disabled={{ opacity: 0.6, cursor: 'not-allowed' }}
            _focusVisible={{
              outline: '2px solid',
              outlineColor: { base: 'blue.600', _dark: 'blue.400' },
              outlineOffset: '2px',
            }}
          >
            <Icon as={LuRotateCcw} boxSize="16px" />
            Reset Layout
          </Button>
        </Tooltip>
      </Flex>
      {width > 0 && (
        <GridLayout
          key={gridRevision}
          width={width}
          layout={layout}
          cols={columns[size]}
          rowHeight={rowHeight}
          draggableHandle=".drag-handle"
          margin={[gap, gap]}
          compactType="vertical"
          onDragStop={(next, old, item) => {
            if (old && item && !samePlacement(layout, next)) save(resolveDrop(size, layout, next, old));
          }}
          onResizeStop={(next, old, item) => {
            if (item && old && (item.w !== old.w || item.h !== old.h)) {
              save(next, item.h !== old.h ? item.i : undefined);
            }
          }}
        >
          {layout.map(({ i, h, minH }) => {
            const [title, description, content] = widgets[i];
            return (
              <div key={i} data-widget={i}>
                <GridCard
                  extraHeight={(h - (minH ?? h)) * (rowHeight + gap)}
                  id={i}
                  title={title}
                  description={description}
                  onMeasure={onMeasure}
                  figure={i !== 'automationCoverage' && !compact && i !== 'quality' && i !== 'stats'}
                >
                  {i === 'automationCoverage' ? (
                    content
                  ) : executionError ? (
                    <Text color="fg.muted">Execution data unavailable</Text>
                  ) : isLoading ? (
                    <Skeleton aria-label="Loading dashboard" h="64px" />
                  ) : empty && i !== 'stats' ? (
                    <NoTestRuns />
                  ) : (
                    content
                  )}
                </GridCard>
              </div>
            );
          })}
        </GridLayout>
      )}
    </Box>
  );
};
