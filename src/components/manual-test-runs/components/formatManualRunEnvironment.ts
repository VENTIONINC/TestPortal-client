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

export const formatManualRunEnvironment = (run: RunEnvironment) => {
  const saved = new Map<string, { label: string; value: string }>();
  for (const property of run.environmentProperties) {
    const label = property.name.trim();
    const value = property.value.trim();
    if (!label || !value) continue;

    const name = label.toLowerCase();
    const field = fields.find((item) => item.label.toLowerCase() === name || item.key.toLowerCase() === name);
    const key = field?.key ?? name;
    if (!saved.has(key)) saved.set(key, { label, value });
  }

  const standard = fields.flatMap(({ label, key }) => {
    const value = saved.get(key)?.value ?? run[key]?.trim();
    saved.delete(key);
    return value ? [{ label, value }] : [];
  });

  return [...standard, ...saved.values()];
};
