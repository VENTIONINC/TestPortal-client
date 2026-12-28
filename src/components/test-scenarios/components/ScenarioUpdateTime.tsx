// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { formatRecordTimestamp } from '@/utils/formatRecordTimestamp';

export const ScenarioUpdateTime = ({ value }: { value?: string | null }) => {
  const label = formatRecordTimestamp(value);
  return value && label ? <time dateTime={value}>{label}</time> : <>Unknown</>;
};
