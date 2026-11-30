// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useDialogActions } from '@/redux/slices/dialog';

import { ManageTagsDialog } from '../ManageTagsDialog';

export const useManageTagsDialog = (projectId: string) => {
  const { openDialog } = useDialogActions(projectId);

  return (onReturn?: () => void) => openDialog(ManageTagsDialog, { projectId, onReturn });
};
