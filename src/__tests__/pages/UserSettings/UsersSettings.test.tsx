// SPDX-License-Identifier: Apache-2.0
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { UsersSettings } from '@/pages/UserSettings/UsersSettings';

const query = vi.hoisted(() => vi.fn());
vi.mock('@/redux/apis/generatedApi', async (original) => ({
  ...(await original<typeof import('@/redux/apis/generatedApi')>()),
  useGetApiV2AdminUsersQuery: query,
  usePostApiV2AdminUsersByUserIdApproveMutation: () => [vi.fn()],
  usePostApiV2AdminUsersByUserIdRestoreMutation: () => [vi.fn()],
  usePostApiV2AdminUsersByUserIdSuspendMutation: () => [vi.fn()],
}));

it('keeps the users table mounted through a failed refresh, retry and updated response', () => {
  const data = [{ id: 'a', name: 'Ada', email: 'ada@example.org', role: 'user', status: 'active' }];
  const view = () => (
    <ChakraProvider>
      <UsersSettings />
    </ChakraProvider>
  );
  query.mockReturnValue({ data });
  const { rerender } = render(view());
  const table = screen.getByRole('table');
  for (const state of [{ isFetching: true }, { error: { status: 500 } }, { isFetching: true }]) {
    query.mockReturnValue({ data, ...state });
    rerender(view());
    expect(screen.getByRole('table')).toBe(table);
    expect(screen.queryByText('Refreshing')).not.toBeInTheDocument();
  }
  query.mockReturnValue({ data: [{ ...data[0], name: 'Updated' }] });
  rerender(view());
  expect(screen.getByText('Updated')).toBeInTheDocument();
  query.mockReturnValue({ data: [], isFetching: true });
  rerender(view());
  expect(screen.getByText(/No users were returned/)).toBeInTheDocument();
});
