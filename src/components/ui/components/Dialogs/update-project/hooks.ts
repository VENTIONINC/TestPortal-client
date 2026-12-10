// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { toaster } from '@/components/ui';
import { generatedApi, usePutApiV2ProjectsByIdMutation, useGetApiV2ProjectsQuery } from '@/redux/apis/generatedApi';
import { useAppDispatch } from '@/redux/hooks';
import { updateProjectSchema, UpdateProjectFormData } from '@/schemas';
import { useDialogActions } from '@/redux/slices/dialog';

import { UpdateProjectDialog } from './update-project-dialog';

export interface UpdateProjectDialogParams {
  projectId: string;
}

export const useUpdateProject = (closeDialog: () => void, params: UpdateProjectDialogParams) => {
  const dispatch = useAppDispatch();
  const { data: projects } = useGetApiV2ProjectsQuery();
  const project = projects!.find((p) => p.id === params.projectId);

  if (!project) {
    throw new Error('Project not found');
  }

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty, dirtyFields, isValid },
  } = useForm<UpdateProjectFormData>({
    resolver: zodResolver(updateProjectSchema),
    mode: 'onChange',
    defaultValues: {
      name: project.name,
      scenarioKeyPrefix: project.scenarioKeyPrefix,
      description: project.description || '',
      categoryWeights: {
        bug: project.categoryWeights?.bug ?? 100,
        infra: project.categoryWeights?.infra ?? 100,
        script: project.categoryWeights?.script ?? 100,
        performance: project.categoryWeights?.performance ?? 100,
        other: project.categoryWeights?.other ?? 100,
      },
    },
  });

  const [updateProject] = usePutApiV2ProjectsByIdMutation();
  const prefix = updateProjectSchema.shape.scenarioKeyPrefix.safeParse(watch('scenarioKeyPrefix'));

  const onSubmit = async ({ name, description, scenarioKeyPrefix, categoryWeights }: UpdateProjectFormData) => {
    try {
      const savedProject = await updateProject({
        id: params.projectId,
        updateProjectRequest: {
          ...(dirtyFields.name && { name }),
          ...(dirtyFields.description && { description }),
          ...(dirtyFields.scenarioKeyPrefix && { scenarioKeyPrefix }),
          ...(dirtyFields.categoryWeights && { categoryWeights }),
        },
      }).unwrap();
      dispatch(
        generatedApi.util.updateQueryData('getApiV2Projects', undefined, (projects) => {
          const cached = projects.find(({ id }) => id === savedProject.id);
          if (cached) Object.assign(cached, savedProject);
        }),
      );

      toaster.create({ title: 'Project updated successfully.', type: 'success' });

      closeDialog();
    } catch {
      toaster.create({ title: 'Failed to update project.', type: 'error' });
    }
  };

  return {
    register,
    handleSubmit,
    onSubmit,
    errors,
    isSubmitting,
    canSubmit: isDirty && isValid && !isSubmitting,
    prefixExample: prefix.success ? `Example: ${prefix.data}-1` : undefined,
  };
};

export const useUpdateProjectDialog = () => {
  const { openDialog } = useDialogActions();

  return (projectId: string) => openDialog(UpdateProjectDialog, { projectId });
};
