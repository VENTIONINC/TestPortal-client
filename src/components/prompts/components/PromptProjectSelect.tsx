// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import type { ChangeEvent } from 'react';
import { Button, Text, VStack } from '@chakra-ui/react';

import { NativeSelect } from '@/components/ui';
import type { Project } from '@/redux/apis/generatedApi';

type ProjectOption = Pick<Project, 'id' | 'name'>;

interface PromptProjectSelectProps {
  projects: ProjectOption[];
  selectedProjectId: string;
  isLoading: boolean;
  hasError: boolean;
  validationError?: string;
  onSelect: (projectId: string) => void;
  onRetry: () => void;
}

export function PromptProjectSelect({
  projects,
  selectedProjectId,
  isLoading,
  hasError,
  validationError,
  onSelect,
  onRetry,
}: PromptProjectSelectProps) {
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onSelect(event.target.value);
  };

  const handleRetry = () => {
    onRetry();
  };

  if (isLoading) return <Text>Loading projects...</Text>;

  if (hasError) {
    return (
      <VStack align="stretch">
        <Text color="status.error.text">Unable to load projects.</Text>
        <Button onClick={handleRetry}>Retry loading projects</Button>
      </VStack>
    );
  }

  if (projects.length === 0) {
    return <Text>No active projects are available. Create or activate a project to continue.</Text>;
  }

  const items = projects.map((project) => ({ value: project.id, label: project.name }));

  return (
    <NativeSelect
      label="Project"
      error={validationError}
      value={selectedProjectId}
      onChange={handleChange}
      items={items}
    />
  );
}
