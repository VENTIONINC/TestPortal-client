// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import type { ReactNode } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';

import { ChakraProvider, DialogPortal } from '@/components/ui';
import auth from '@/redux/slices/auth';
import dialog from '@/redux/slices/dialog';

export const renderWithCatalogProviders = (ui: ReactNode, initialEntries?: string[]) => {
  const store = configureStore({
    reducer: { auth, dialog },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }),
  });

  const rendered = render(ui, {
    wrapper: ({ children }) => (
      <Provider store={store}>
        <ChakraProvider>
          <MemoryRouter initialEntries={initialEntries}>
            {children}
            <DialogPortal />
          </MemoryRouter>
        </ChakraProvider>
      </Provider>
    ),
  });

  return { ...rendered, store };
};
