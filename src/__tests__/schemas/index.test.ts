// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';

import { projectFormSchema } from '@/schemas';

describe('projectFormSchema', () => {
  it.each(['qa', 'QAbc', 'qab\n', 'q\ra', 'Ａbc', 'ßa', 'ſab', null, 123])(
    'rejects the raw prefix %j before normalization',
    (scenarioKeyPrefix) => {
      const result = projectFormSchema.safeParse({ name: 'Checkout', scenarioKeyPrefix });
      expect(result.success).toBe(false);
    },
  );
});
