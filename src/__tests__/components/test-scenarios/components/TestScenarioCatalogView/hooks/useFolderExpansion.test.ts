// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useFolderExpansion } from '@/components/test-scenarios/components/TestScenarioCatalogView/hooks/useFolderExpansion';

interface Scope {
  userId: string | null;
  projectId: string | null;
}

const firstVisit: Scope = { userId: 'ada', projectId: 'portal' };
const storageKey = 'testportal:scenario-folders:collapsed:v1:ada:portal';
const renderPreferences = () =>
  renderHook(({ userId, projectId }: Scope) => useFolderExpansion(userId, projectId), { initialProps: firstVisit });

describe('useFolderExpansion', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('starts expanded without writing and remembers multiple updates across remounts', () => {
    const { result, unmount } = renderPreferences();
    expect([...result.current.collapsedIds]).toEqual([]);
    expect(localStorage.getItem(storageKey)).toBeNull();

    const update = result.current.setCollapsedIds;
    act(() => {
      update((previous) => new Set(previous).add('parent'));
      update((previous) => new Set(previous).add('nested'));
    });
    unmount();
    const nextVisit = renderPreferences();
    expect([...nextVisit.result.current.collapsedIds]).toEqual(['parent', 'nested']);
  });

  it('preserves independent edits from two tabs opened on the same project', () => {
    const firstTab = renderPreferences();
    const secondTab = renderPreferences();
    act(() => firstTab.result.current.setCollapsedIds((ids) => new Set(ids).add('checkout')));
    act(() => secondTab.result.current.setCollapsedIds((ids) => new Set(ids).add('payments')));
    expect(secondTab.result.current.collapsedIds).toEqual(new Set(['checkout', 'payments']));

    act(() =>
      firstTab.result.current.setCollapsedIds((ids) => {
        const next = new Set(ids);
        next.delete('checkout');
        return next;
      }),
    );
    expect(renderPreferences().result.current.collapsedIds).toEqual(new Set(['payments']));
  });

  it('isolates each user and project and restores the current scope on return', () => {
    const { result, rerender } = renderPreferences();
    act(() => result.current.setCollapsedIds(() => new Set(['parent'])));
    rerender({ userId: 'grace', projectId: 'portal' });
    expect([...result.current.collapsedIds]).toEqual([]);
    act(() => result.current.setCollapsedIds(() => new Set(['another-parent'])));
    rerender({ userId: 'ada', projectId: 'archive' });
    expect([...result.current.collapsedIds]).toEqual([]);
    act(() => result.current.setCollapsedIds(() => new Set(['archive-parent'])));
    rerender(firstVisit);
    expect([...result.current.collapsedIds]).toEqual(['parent']);
    rerender({ userId: 'grace', projectId: 'portal' });
    expect([...result.current.collapsedIds]).toEqual(['another-parent']);
  });

  it.each([
    { userId: null, projectId: 'portal' },
    { userId: 'ada', projectId: null },
  ])('skips storage when identity is unresolved ($userId, $projectId)', (identity) => {
    localStorage.setItem(storageKey, '["private-parent"]');
    const { result, rerender } = renderPreferences();
    const read = vi.spyOn(Storage.prototype, 'getItem');
    const write = vi.spyOn(Storage.prototype, 'setItem');

    rerender(identity);
    expect([...result.current.collapsedIds]).toEqual([]);
    act(() => result.current.setCollapsedIds(() => new Set(['temporary-parent'])));
    expect([...result.current.collapsedIds]).toEqual(['temporary-parent']);
    expect(read).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();

    rerender(firstVisit);
    expect([...result.current.collapsedIds]).toEqual(['private-parent']);
  });

  it.each(['broken', '{}', '["parent",5]', '[""]'])('falls back to expanded for invalid data %s', (value) => {
    localStorage.setItem(storageKey, value);
    const { result } = renderPreferences();
    expect([...result.current.collapsedIds]).toEqual([]);
    expect(localStorage.getItem(storageKey)).toEqual(value);
  });

  it('can change folders in memory when storage reads and writes fail', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage disabled');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage quota reached');
    });
    const { result } = renderPreferences();
    act(() => result.current.setCollapsedIds(() => new Set(['parent'])));
    expect([...result.current.collapsedIds]).toEqual(['parent']);
    act(() => result.current.setCollapsedIds(() => new Set()));
    expect([...result.current.collapsedIds]).toEqual([]);
  });
});
