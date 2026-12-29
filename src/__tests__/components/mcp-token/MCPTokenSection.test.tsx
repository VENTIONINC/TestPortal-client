// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { afterAll, expect, it, vi } from 'vitest';

import { ChakraProvider } from '@/components/ui';
import { MCPSettings } from '@/pages/UserSettings/MCPSettings';
import { generatedApi } from '@/redux/apis/generatedApi';
import auth, { setTokens } from '@/redux/slices/auth';

vi.hoisted(() => {
  vi.stubEnv('VITE_API_URL', 'http://localhost:3001');
});
afterAll(() => vi.unstubAllEnvs());

it('keeps the profile pair across Settings visits, failed requests and a fresh store', async () => {
  const clock = vi.spyOn(Date, 'now').mockReturnValue(Date.UTC(2026, 11, 28));
  const first = new Date(2027, 0, 2, 0, 5).toISOString();
  const next = new Date(2027, 0, 3, 10, 20).toISOString();
  const profile = { id: 'owner', mcpToken: 'existing', mcpTokenExpiresAt: first as string | null };
  let fail = false;
  const fetchMock = vi.fn(async (req: Request) => {
    if (fail) return Response.json({}, { status: 400 });
    if (req.method === 'GET') return Response.json(profile);
    if (req.method === 'DELETE') {
      Object.assign(profile, { mcpToken: null, mcpTokenExpiresAt: null });
      return Response.json({});
    }
    const token = { mcpToken: profile.mcpToken ? 'replacement' : 'issued', expiresAt: profile.mcpToken ? next : first };
    Object.assign(profile, { mcpToken: token.mcpToken, mcpTokenExpiresAt: token.expiresAt });
    return Response.json(token);
  });
  vi.stubGlobal('fetch', fetchMock);
  const createStore = () => {
    const store = configureStore({
      reducer: { auth, [generatedApi.reducerPath]: generatedApi.reducer },
      middleware: (get) => get().concat(generatedApi.middleware),
    });
    store.dispatch(setTokens({ accessToken: 'a.' + btoa('{"userId":"owner"}') + '.b', refreshToken: 'refresh' }));
    return store;
  };
  const open = (store: ReturnType<typeof createStore>) =>
    render(
      <Provider store={store}>
        <MemoryRouter>
          <ChakraProvider>
            <MCPSettings />
          </ChakraProvider>
        </MemoryRouter>
      </Provider>,
    );
  const click = async (name: string) => {
    const button = await screen.findByRole('button', { name });
    const generate = screen.getByRole('button', { name: /Generate MCP Token|Regenerate Token/ });
    const revoke = screen.queryByRole('button', { name: 'Revoke' });
    fireEvent.click(button);
    expect(generate).toBeDisabled();
    if (revoke) expect(revoke).toBeDisabled();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Generate MCP Token|Regenerate Token/ })).toBeEnabled(),
    );
    await waitFor(() => expect(screen.queryByText('Revoking...')).toBeNull());
  };
  try {
    const store = createStore();
    const view = open(store);
    expect(await screen.findByDisplayValue('existing')).toBeTruthy();
    expect(screen.getByText('Expires:').parentElement).toHaveTextContent('2 Jan 2027, 00:05');
    await click('Revoke');
    await click('Generate MCP Token');
    expect(await screen.findByDisplayValue('issued')).toBeTruthy();
    fail = true;
    await click('Regenerate Token');
    await click('Revoke');
    expect(screen.getByDisplayValue('issued')).toBeTruthy();
    expect(screen.getByText('Expires:').parentElement).toHaveTextContent('2 Jan 2027, 00:05');
    fail = false;
    await click('Regenerate Token');
    expect(await screen.findByDisplayValue('replacement')).toBeTruthy();
    view.unmount();
    const reopened = open(store);
    expect(screen.getByText('Expires:').parentElement).toHaveTextContent('3 Jan 2027, 10:20');
    reopened.unmount();
    open(createStore());
    expect(await screen.findByDisplayValue('replacement')).toBeTruthy();
    clock.mockReturnValue(Date.parse(next) + 1);
    fireEvent(document, new Event('visibilitychange'));
    expect(screen.getByText('Expired:').parentElement).toHaveTextContent('3 Jan 2027, 10:20');
    await click('Revoke');
    expect(screen.queryByText(/Expires:|Expired:|3 Jan 2027/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Generate MCP Token' })).toBeTruthy();
  } finally {
    clock.mockRestore();
    vi.unstubAllGlobals();
  }
});
