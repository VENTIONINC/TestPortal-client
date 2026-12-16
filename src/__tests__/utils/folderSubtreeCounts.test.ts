// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { expect, it } from 'vitest';

import { getFolderSubtreeCounts } from '@/utils/folderSubtreeCounts';

it('counts direct scenarios and all descendants once for each folder', () => {
  const folders = [
    { id: 'root', parentId: null, scenarioCount: 0 },
    { id: 'child', parentId: 'root', scenarioCount: 2 },
    { id: 'grandchild', parentId: 'child', scenarioCount: 3 },
    { id: 'sibling', parentId: 'root', scenarioCount: 1 },
    { id: 'empty', parentId: null, scenarioCount: 0 },
    { id: 'empty-child', parentId: 'empty' },
  ];

  expect(getFolderSubtreeCounts(folders)).toEqual(
    new Map([
      ['root', 6],
      ['child', 5],
      ['grandchild', 3],
      ['sibling', 1],
      ['empty', 0],
      ['empty-child', 0],
    ]),
  );
  expect(folders[0].scenarioCount).toBe(0);
  expect(folders[1].scenarioCount).toBe(2);
});
