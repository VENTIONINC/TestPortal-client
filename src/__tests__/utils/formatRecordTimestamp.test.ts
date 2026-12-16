// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';

import { formatRecordTimestamp } from '@/utils/formatRecordTimestamp';

describe('formatRecordTimestamp', () => {
  it('keeps the original precision and displays local minutes without rounding', () => {
    const date = new Date(2026, 0, 1, 0, 5, 59, 999);
    const raw = date.toISOString();
    expect(formatRecordTimestamp(date)).toBe('1 Jan 2026, 00:05');
    expect(formatRecordTimestamp(raw)).toBe('1 Jan 2026, 00:05');
    expect(date.toISOString()).toBe(raw);
  });

  it.each([null, undefined, '', 'bad', new Date(NaN)])('leaves unavailable values to the caller (%s)', (value) => {
    expect(formatRecordTimestamp(value)).toBeUndefined();
  });

  it.each([
    ['2027-01-01T01:05:59+02:00', '31 Dec 2026, 23:05', '1 Jan 2027, 00:05'],
    ['2026-03-29T00:59:00Z', '29 Mar 2026, 00:59', '29 Mar 2026, 01:59'],
    ['2026-03-29T01:00:00Z', '29 Mar 2026, 01:00', '29 Mar 2026, 03:00'],
  ])('uses the offset at %s', (instant, utc, bratislava) => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const local = new Date(instant);
    const expected = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(local);
    expect(formatRecordTimestamp(instant)).toBe(
      zone === 'UTC' ? utc : zone === 'Europe/Bratislava' ? bratislava : expected,
    );
  });
});
