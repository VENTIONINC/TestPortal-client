// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useRef, useState } from 'react';

import { tagError } from '@/components/test-scenarios/tags/tagUtils';

export type TagRequest = (work: () => Promise<void>) => Promise<void>;

export function useTagRequest() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function request(work: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (cause) {
      setError(tagError(cause));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { error, clearError: () => setError(''), busy, isBusy: () => lock.current, request };
}
