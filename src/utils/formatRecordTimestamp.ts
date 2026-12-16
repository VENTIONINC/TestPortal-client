// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { format, isValid, parseISO } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';

export const formatRecordTimestamp = (value?: string | Date | null): string | undefined => {
  if (!value) return undefined;
  const date = typeof value === 'string' ? parseISO(value) : value;
  return isValid(date) ? format(date, 'd MMM yyyy, HH:mm', { locale: enUS }) : undefined;
};
