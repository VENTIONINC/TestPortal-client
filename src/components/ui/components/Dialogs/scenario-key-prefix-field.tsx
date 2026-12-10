// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { type Control, useController } from 'react-hook-form';

import { Input } from '@/components/ui';
import { projectFormSchema, scenarioKeyPrefixHint, type ProjectFormData } from '@/schemas';

export const ScenarioKeyPrefixField = ({ control }: { control: Control<ProjectFormData> }) => {
  const { field, fieldState } = useController({ name: 'scenarioKeyPrefix', control });
  const prefix = projectFormSchema.shape.scenarioKeyPrefix.safeParse(field.value);

  return (
    <Input
      {...field}
      label="Scenario key prefix:"
      error={fieldState.error?.message}
      fieldProps={{ helperText: prefix.success ? `${scenarioKeyPrefixHint} Example: ${prefix.data}-1` : undefined }}
    />
  );
};
