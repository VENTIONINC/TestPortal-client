// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { TestScenarioDetailBoundary, TestScenarioDetailContainer } from '@/components/test-scenarios';
import { MainTemplate } from '@/components/ui/components/Templates/MainTemplate';

import { ScenarioPageTabs } from './TestManagementTabs';

export type ScenarioDetailOrigin = { locationKey: string; projectId: string; scenarioId: string; search: string };

export function TestScenarioDetailPage({ origin }: { origin?: ScenarioDetailOrigin }) {
  return (
    <MainTemplate pageHeader="Test Management" collapseSidebarOnNarrow>
      <ScenarioPageTabs originSearch={origin?.search} />
      {origin ? (
        <TestScenarioDetailContainer
          projectId={origin.projectId}
          scenarioId={origin.scenarioId}
          originSearch={origin.search}
        />
      ) : (
        <TestScenarioDetailBoundary />
      )}
    </MainTemplate>
  );
}
