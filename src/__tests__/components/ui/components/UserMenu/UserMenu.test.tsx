// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { UserMenu } from '@/components/ui/components/UserMenu/UserMenu';
import { ChakraProvider } from '@/components/ui/provider';

const { auth } = vi.hoisted(() => ({
  auth: { user: { name: 'Anna West', email: 'anna@example.org' }, logout: vi.fn() },
}));

vi.mock('@/hooks', () => ({ useAuth: () => auth }));

const menu = (collapsed: boolean) => (
  <ChakraProvider>
    <UserMenu collapsed={collapsed} />
  </ChakraProvider>
);

describe('UserMenu', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it.each([true, false])('shows ordered account details in the portal (collapsed=%s)', (collapsed) => {
    const { container } = render(menu(collapsed));
    const trigger = screen.getByRole('button');
    fireEvent.click(trigger);

    const divider = screen.getByRole('separator');
    const portal = divider.parentElement!;
    expect(container.contains(portal)).toBe(false);
    const header = within(portal).getByText(auth.user.name).parentElement!;
    const email = within(portal).getByText(auth.user.email);
    expect(header.firstElementChild?.textContent).toBe(auth.user.name);
    expect(header.lastElementChild).toBe(email);
    expect(header.nextElementSibling).toBe(divider);
    expect(divider.nextElementSibling).toBe(screen.getByRole('button', { name: 'Sign Out' }));

    fireEvent.click(trigger);
    expect(header.isConnected).toBe(false);
  });

  it('dismisses the menu on sign-out and shows the next account after login', () => {
    const first = auth.user;
    const { unmount } = render(menu(true));
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button', { name: 'Sign Out' }));
    expect(auth.logout).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('separator')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sign Out' })).toBeNull();
    unmount();

    auth.user = { name: 'Ben Lee', email: 'ben@example.org' };
    render(menu(true));
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText(auth.user.name)).toBeTruthy();
    expect(screen.getByText(auth.user.email)).toBeTruthy();
    expect(screen.queryByText(first.name)).toBeNull();
    expect(screen.queryByText(first.email)).toBeNull();
  });
});
