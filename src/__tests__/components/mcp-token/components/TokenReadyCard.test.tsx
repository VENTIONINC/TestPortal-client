// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@testing-library/react';
import { it, expect } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { TokenReadyCard } from '@/components/mcp-token/components/TokenReadyCard';

it('shows the local expiry only when supplied', () => {
  const card = (value: string | null) => (
    <ChakraProvider>
      <TokenReadyCard mcpToken="sample" tokenExpiresAt={value} />
    </ChakraProvider>
  );
  const { rerender } = render(card(new Date(2026, 11, 7, 9, 5, 45).toISOString()));
  expect(screen.getByText('Expires:').parentElement).toHaveTextContent('Expires: 7 Dec 2026, 09:05');
  rerender(card(null));
  expect(screen.queryByText('Expires:')).toBeNull();
});
