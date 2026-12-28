// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { useGridWidth } from '@/components/dashboard/containers/useGridWidth';

it('observes changes to the grid slot independently of the viewport', () => {
  let resize: (entries: { contentRect: { width: number } }[]) => void;
  const disconnect = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: typeof resize) {
        resize = cb;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  vi.useFakeTimers();
  try {
    const { result, unmount } = renderHook(() => {
      const grid = useGridWidth();
      grid.ref.current ??= document.createElement('div');
      return grid;
    });
    const send = (width: number) => resize([{ contentRect: { width } }]);
    act(() => {
      send(1200);
      send(780);
      send(780);
      send(0);
      vi.advanceTimersByTime(30);
    });
    expect(result.current.width).toBe(780);
    act(() => {
      send(470);
      vi.advanceTimersByTime(30);
    });
    expect(result.current.width).toBe(470);
    unmount();
    expect(disconnect).toHaveBeenCalled();
  } finally {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
