// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { act, render, screen } from '@testing-library/react';
import { it, expect, vi, afterEach } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { TokenReadyCard } from '@/components/mcp-token/components/TokenReadyCard';

afterEach(() => {
  vi.useRealTimers();
});

const card = (value: string | null) => (
  <ChakraProvider>
    <TokenReadyCard mcpToken="sample" tokenExpiresAt={value} />
  </ChakraProvider>
);

it('crosses the full 30 days only one millisecond after local midnight', () => {
  vi.useFakeTimers();
  const end = new Date(2027, 0, 2, 0, 5, 45);
  const lifetime = 30 * 86400000;
  vi.setSystemTime(end.getTime() - lifetime);
  const { unmount } = render(card(end.toISOString()));
  act(() => vi.advanceTimersByTime(lifetime));
  expect(screen.getByText('Expires:').parentElement).toHaveTextContent('Expires: 2 Jan 2027, 00:05');
  act(() => vi.advanceTimersByTime(1));
  expect(screen.getByText('Expired:').parentElement).toHaveTextContent('Expired: 2 Jan 2027, 00:05');
  unmount();
});

it('replaces an elapsed deadline and hides invalid or absent dates', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 8));
  const { rerender } = render(card(new Date(2026, 11, 7, 9, 5, 45).toISOString()));
  expect(screen.getByText('Expired:').parentElement).toHaveTextContent('7 Dec 2026, 09:05');
  rerender(card(new Date(Date.now() + 100).toISOString()));
  rerender(card(new Date(Date.now() + 500).toISOString()));
  act(() => vi.advanceTimersByTime(101));
  expect(screen.getByText('Expires:')).toBeTruthy();
  rerender(card('bad'));
  expect(screen.queryByText(/Expires:|Expired:/)).toBeNull();
  rerender(card(null));
  expect(screen.queryByText(/Expires:|Expired:/)).toBeNull();
});
