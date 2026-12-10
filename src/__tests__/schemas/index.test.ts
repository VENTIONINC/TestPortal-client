// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';

import { updateProjectSchema } from '@/schemas';

describe('updateProjectSchema', () => {
  it.each(['qa\n', 'q\ra', 'Ａ', 'ß', null, 123])(
    'rejects the raw prefix %j before normalization',
    (scenarioKeyPrefix) => {
      const result = updateProjectSchema.safeParse({ name: 'Checkout', scenarioKeyPrefix });
      expect(result.success).toBe(false);
    },
  );
});
