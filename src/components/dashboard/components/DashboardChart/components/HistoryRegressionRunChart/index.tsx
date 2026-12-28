// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useMemo } from 'react';

import { mapDashboardStatusChartData } from '@/components/dashboard/utils/statusMetrics';
import { formatChartLabel } from '@/utils/dateUtils';
import { MetricsBarChart } from '@/components/ui/components/Charts/MetricsBarChart';
import { CategorySeries, CategoriesChartDatum } from '@/types/charts';
import { type DashboardResponse } from '@/redux/apis/generatedApi';

import { type ChartControls, useChartControls } from '../../useChartControls';

export const HistoryRegressionRunChart = ({
  data,
  embedded,
  height,
  controls,
}: {
  controls?: ChartControls;
  height?: number;
  embedded?: boolean;
  data?: DashboardResponse['history'];
}) => {
  const chartControls = useChartControls(controls);
  const series: CategorySeries[] = [
    { name: 'passed', label: 'passed', color: 'dashboard.green' },
    { name: 'failed', label: 'failed', color: 'dashboard.red' },
    { name: 'skipped', label: 'skipped', color: 'dashboard.gray' },
    { name: 'timedOut', label: 'timed out', color: 'dashboard.yellow' },
  ];

  const { chartData: mapToDataToChart, maxValue } = useMemo(() => {
    const mapped = mapDashboardStatusChartData(data);

    return {
      chartData: mapped.chartData.map(({ date, passed, failed, skipped, timedOut }) => ({
        date: formatChartLabel(date),
        passed,
        failed,
        skipped,
        timedOut,
      })) as CategoriesChartDatum[],
      maxValue: mapped.maxValue,
    };
  }, [data]);

  return (
    <MetricsBarChart
      embedded={embedded}
      height={height}
      title="History of regression run (API+UI)"
      data={mapToDataToChart}
      series={series}
      {...chartControls}
      showValueToggle={true}
      stackedBarSize={52}
      multipleBarSize={10}
      yDomain={[0, maxValue]}
    />
  );
};
