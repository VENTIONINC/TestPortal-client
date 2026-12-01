// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { afterEach, expect, it, vi } from 'vitest';

import { createUuid } from '@/utils/createUuid';

afterEach(() => vi.unstubAllGlobals());

it('uses the browser UUID generator when available', () => {
  const uuid = '7489b003-fec4-4ad3-9eb3-40c23f4cb239';
  vi.stubGlobal('crypto', { randomUUID: () => uuid });
  expect(createUuid()).toBe(uuid);
});

it('generates a UUID v4 when randomUUID is unavailable on HTTP', () => {
  vi.stubGlobal('crypto', { getRandomValues: (bytes: Uint8Array) => bytes.fill(0xff) });
  expect(createUuid()).toBe('ffffffff-ffff-4fff-bfff-ffffffffffff');
});
