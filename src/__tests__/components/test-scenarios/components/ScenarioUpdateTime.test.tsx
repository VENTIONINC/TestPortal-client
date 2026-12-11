// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ScenarioUpdateTime } from '@/components/test-scenarios/components/ScenarioUpdateTime';

describe('ScenarioUpdateTime', () => {
  it('displays the local calendar day and minute without rounding', () => {
    const instant = new Date(2026, 11, 7, 0, 5, 59, 999).toISOString();
    render(<ScenarioUpdateTime value={instant} />);
    expect(screen.getByText('7 Dec 2026, 00:05')).toHaveAttribute('datetime', instant);
  });

  it.each(['', null, 'invalid'])('handles an unavailable timestamp (%s)', (value) => {
    render(<ScenarioUpdateTime value={value} />);
    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });
});
