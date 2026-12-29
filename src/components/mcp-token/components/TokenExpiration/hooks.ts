// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useState } from 'react';

export const useTokenExpired = (expiresAt: number) => {
  const [expired, setExpired] = useState(() => Date.now() > expiresAt);

  useEffect(() => {
    let timer: number;
    const check = () => {
      window.clearTimeout(timer);
      const remaining = expiresAt - Date.now();
      setExpired(remaining < 0);
      if (remaining >= 0) {
        timer = window.setTimeout(check, Math.min(remaining + 1, 2_147_483_647));
      }
    };
    check();
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [expiresAt]);

  return expired;
};
