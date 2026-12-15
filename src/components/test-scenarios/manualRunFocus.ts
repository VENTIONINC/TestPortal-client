// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import type { ScenarioDetailOrigin } from '@/pages/TestScenarios/TestScenarioDetailPage';

// Back navigation cannot carry new state. Keep a single focus request for the original history entry.
let pending: ScenarioDetailOrigin | undefined;

export function requestRunButtonFocus(origin: ScenarioDetailOrigin) {
  pending = origin;
}

export function restoreRunButtonFocus(key: string, projectId: string, scenarioId: string, button: HTMLButtonElement) {
  if (pending?.locationKey !== key || pending.projectId !== projectId || pending.scenarioId !== scenarioId) return;
  pending = undefined;
  button.focus();
}
