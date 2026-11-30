// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { Button } from '@chakra-ui/react';
import { FiTag } from 'react-icons/fi';

import { useManageTagsDialog } from '../components/catalog/dialogs/manage-tags/hooks/useManageTagsDialog';

export function ManageTagsButton({ projectId }: { projectId: string }) {
  const openManageTags = useManageTagsDialog(projectId);
  return (
    <Button variant="outline" onClick={() => openManageTags()}>
      <FiTag />
      Manage tags
    </Button>
  );
}
