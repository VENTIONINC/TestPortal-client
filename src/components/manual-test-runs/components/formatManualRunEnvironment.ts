// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import type { ManualTestRunRead } from '@/redux/apis/generatedApi';

const fields = [
  { label: 'Browser', key: 'browser' },
  { label: 'OS', key: 'operatingSystem' },
  { label: 'Device', key: 'device' },
  { label: 'Environment', key: 'apiEnvironment' },
  { label: 'Build', key: 'build' },
] as const;

type RunEnvironment = Pick<ManualTestRunRead, 'environmentProperties' | (typeof fields)[number]['key']>;

export const formatManualRunEnvironment = (run: RunEnvironment) =>
  fields.flatMap(({ label, key }) => {
    const aliases = [label.toLowerCase(), key.toLowerCase()];
    const saved = run.environmentProperties.find(
      ({ name, value }) => aliases.includes(name.trim().toLowerCase()) && value.trim(),
    );
    const value = saved?.value.trim() || run[key]?.trim();
    return value ? [{ label, value }] : [];
  });
