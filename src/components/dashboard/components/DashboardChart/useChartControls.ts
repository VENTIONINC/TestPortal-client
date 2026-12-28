// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useState } from 'react';

import type { BarChartValueMode, BarChartView, MetricsBarChartProps } from '@/types/charts';

export type ChartControls = Required<
  Pick<MetricsBarChartProps, 'view' | 'onViewChange' | 'valueMode' | 'onValueModeChange'>
>;

export function useChartControls(controls?: ChartControls): ChartControls {
  const [view, onViewChange] = useState<BarChartView>('multiple');
  const [valueMode, onValueModeChange] = useState<BarChartValueMode>('count');

  return controls ?? { view, onViewChange, valueMode, onValueModeChange };
}
