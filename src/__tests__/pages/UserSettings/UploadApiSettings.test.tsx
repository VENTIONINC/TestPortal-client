// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@testing-library/react';
import { it, expect, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { UploadApiSettings } from '@/pages/UserSettings/UploadApiSettings';

vi.mock('@/redux/apis/generatedApi', () => ({
  useGetApiV2UploadKeysQuery: () => ({
    data: {
      data: [
        { id: 'one', projectName: 'Test', apiKey: 'sample', createdAt: new Date(2026, 11, 7, 9, 5, 45).toISOString() },
      ],
    },
  }),
  useDeleteApiV2UploadKeysByIdMutation: () => [vi.fn()],
}));
vi.mock('@/components/ui/components/Dialogs', () => ({
  useGenerateApiKeyDialog: () => vi.fn(),
  useConfirmApiKeyDeletionDialog: () => vi.fn(),
}));

it('shows upload key creation in local minutes', () => {
  render(
    <ChakraProvider>
      <UploadApiSettings />
    </ChakraProvider>,
  );
  expect(screen.getByText('Created: 7 Dec 2026, 09:05')).toBeVisible();
});
