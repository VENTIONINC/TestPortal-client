// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { z } from 'zod';

export * from './result-analysis-schemas';
export * from './authSchemas';
export * from './skillPackageSchemas';
export * from './testScenarioSchemas';

export const formatMessageSchema = z.object({
  name: z.string().min(1, 'Issue name is required'),
  description: z.string().min(1, 'Description is required'),
});

const categoryWeightsSchema = z.object({
  bug: z.number().min(0, 'Weight must be at least 0').max(100, 'Weight cannot exceed 100'),
  infra: z.number().min(0, 'Weight must be at least 0').max(100, 'Weight cannot exceed 100'),
  script: z.number().min(0, 'Weight must be at least 0').max(100, 'Weight cannot exceed 100'),
  performance: z.number().min(0, 'Weight must be at least 0').max(100, 'Weight cannot exceed 100'),
  other: z.number().min(0, 'Weight must be at least 0').max(100, 'Weight cannot exceed 100'),
});

export const scenarioKeyPrefixHint = 'Use exactly 3 letters from A to Z.';

export const projectFormSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional(),
  categoryWeights: categoryWeightsSchema.optional(),
  scenarioKeyPrefix: z
    .string()
    .regex(/^[A-Za-z]{3}$/, scenarioKeyPrefixHint)
    .transform((prefix) => prefix.toUpperCase()),
});

export const generateApiKeySchema = z.object({
  projectId: z.string().min(1, 'Project is required'),
});

export const analysisExportSchema = z
  .object({
    projectId: z.string().min(1, 'Project is required'),
    dateFrom: z.string().min(1, 'Date from is required'),
    dateTo: z.string().min(1, 'Date to is required'),
  })
  .refine(
    (data) => {
      if (!data.dateFrom || !data.dateTo) return true;
      return new Date(data.dateFrom) <= new Date(data.dateTo);
    },
    {
      message: 'Date to must be on or after date from',
      path: ['dateTo'],
    },
  );

export type ProjectFormData = z.infer<typeof projectFormSchema>;
export type GenerateApiKeyFormData = z.infer<typeof generateApiKeySchema>;
export type AnalysisExportFormData = z.infer<typeof analysisExportSchema>;
