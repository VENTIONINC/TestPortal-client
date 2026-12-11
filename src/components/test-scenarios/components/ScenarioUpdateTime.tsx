// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { format, isValid, parseISO } from 'date-fns';

export const ScenarioUpdateTime = ({ value }: { value?: string | null }) => {
  if (!value) return <>Unknown</>;
  const date = parseISO(value);
  if (!isValid(date)) return <>Unknown</>;

  return <time dateTime={value}>{format(date, 'd MMM yyyy, HH:mm')}</time>;
};
