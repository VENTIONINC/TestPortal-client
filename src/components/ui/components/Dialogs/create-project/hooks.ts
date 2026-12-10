// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { toaster } from '@/components/ui';
import { usePostApiV2ProjectsMutation } from '@/redux/apis/generatedApi';
import { projectFormSchema, ProjectFormData } from '@/schemas';
import { useDialogActions } from '@/redux/slices/dialog';

import { CreateProjectDialog } from './create-project-dialog';

export const useCreateProject = (closeDialog: () => void) => {
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty, isValid },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectFormSchema),
    mode: 'onChange',
    defaultValues: {
      name: '',
      scenarioKeyPrefix: 'TMS',
      description: '',
      categoryWeights: {
        bug: 100,
        infra: 100,
        script: 100,
        performance: 100,
        other: 100,
      },
    },
  });

  const [createProject] = usePostApiV2ProjectsMutation();

  const onSubmit = async (data: ProjectFormData) => {
    try {
      await createProject({
        createProjectRequest: data,
      }).unwrap();

      toaster.create({ title: 'Project created successfully.', type: 'success' });

      closeDialog();
    } catch {
      toaster.create({ title: 'Failed to create project.', type: 'error' });
    }
  };

  return {
    control,
    register,
    handleSubmit,
    onSubmit,
    errors,
    isSubmitting,
    canSubmit: isDirty && isValid && !isSubmitting,
  };
};

export const useCreateProjectDialog = () => {
  const { openDialog } = useDialogActions();

  return () => openDialog(CreateProjectDialog, {});
};
