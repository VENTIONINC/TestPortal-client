// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { BulkTagPicker } from '@/components/test-scenarios/tags';

import { renderWithCatalogProviders } from '../renderWithCatalogProviders';

const { assign, counts, list } = vi.hoisted(() => ({ assign: vi.fn(), counts: vi.fn(), list: vi.fn() }));
vi.mock('@/redux/apis/generatedApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/redux/apis/generatedApi')>()),
  useGetApiV2ProjectsByProjectIdScenarioTagsQuery: list,
  usePostApiV2ProjectsByProjectIdScenarioTagsSelectionCountsMutation: () => [counts],
  usePutApiV2ProjectsByProjectIdScenarioTagsAssignmentMutation: () => [assign],
}));
const tag = { id: 'a', name: 'Alpha', description: 'Smoke cases' };

beforeEach(() => {
  vi.clearAllMocks();
  list.mockReturnValue({ currentData: [tag] });
  counts.mockReturnValue({ unwrap: async () => ({ a: 1 }) });
  assign.mockReturnValue({ unwrap: async () => tag });
});

describe('BulkTagPicker', () => {
  it('uses all selected identities for mixed to checked and checked to empty transitions', async () => {
    const user = userEvent.setup();
    const ids = ['first-page', 'second-page'];
    const onApplied = vi.fn();
    renderWithCatalogProviders(<BulkTagPicker projectId="p" scenarioIds={ids} onApplied={onApplied} />);
    expect(counts).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Tag' }));
    const checkbox = screen.getByRole('checkbox', { name: 'Alpha' });
    await waitFor(() => expect(checkbox).toBePartiallyChecked());
    await user.click(checkbox);
    expect(assign).toHaveBeenCalledWith({ projectId: 'p', body: { scenarioIds: ids, tagId: 'a', present: true } });
    expect(checkbox).toBeChecked();
    await user.click(checkbox);
    expect(assign).toHaveBeenLastCalledWith({ projectId: 'p', body: { scenarioIds: ids, tagId: 'a', present: false } });
    expect(checkbox).not.toBeChecked();
    await user.type(screen.getByRole('textbox', { name: 'Find or create a tag' }), 'Beta{Enter}');
    expect(assign).toHaveBeenLastCalledWith({
      projectId: 'p',
      body: { scenarioIds: ids, name: 'Beta', present: true },
    });
    expect(onApplied).toHaveBeenCalledTimes(3);
  });
});
