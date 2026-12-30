// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { chakra, Box, Button, Flex, HStack, NativeSelect, Spinner, Text } from '@chakra-ui/react';

import { AuthorFilter, PriorityFilter } from '@/components/test-scenarios/components/catalog/CatalogFilters';
import { TagFilter } from '@/components/test-scenarios/tags';
import { flattenScenarioFolders } from '@/components/test-scenarios/utils';
import {
  useGetApiV2TestScenarioFoldersQuery,
  useGetApiV2TestSuitesOptionsQuery,
  useGetApiV2TestScenariosAutomationCoverageQuery,
} from '@/redux/apis/extendedApi';
import {
  type AutomationCoverage,
  type GetApiV2TestScenariosAutomationCoverageApiArg,
  generatedApi,
  useGetApiV2TestScenariosAuthorsQuery,
  useLazyGetApiV2ProjectsByProjectIdScenarioTagsQuery,
} from '@/redux/apis/generatedApi';

export type CoverageFilters = Omit<
  GetApiV2TestScenariosAutomationCoverageApiArg,
  'projectId' | 'includeDescendants' | 'period'
>;

interface WidgetProps {
  projectId: string;
  period: string;
  filters: CoverageFilters;
  setFilters: Dispatch<SetStateAction<CoverageFilters>>;
}

const canonical = (ids: string[]) => [...new Set(ids)].sort().join(',');

function useCoverageOptions({ projectId, period, filters }: WidgetProps) {
  const folders = useGetApiV2TestScenarioFoldersQuery({ projectId }, { refetchOnMountOrArgChange: true });
  const suites = useGetApiV2TestSuitesOptionsQuery({ projectId }, { refetchOnMountOrArgChange: true });
  const folderOptions = useMemo(() => flattenScenarioFolders(folders.currentData ?? []), [folders.currentData]);
  const suiteOptions = useMemo(() => {
    const options = suites.currentData ?? [];
    const names = new Map<string, number>();
    for (const { name } of options) {
      const key = name.toLocaleLowerCase();
      names.set(key, (names.get(key) ?? 0) + 1);
    }
    return options.map(({ id, name }) => ({
      id,
      name: names.get(name.toLocaleLowerCase()) === 1 ? name : `${name} · suite ${id.slice(0, 8)}`,
    }));
  }, [suites.currentData]);
  const { folderId, suiteId, priority, tagIds } = filters;
  const missingFolder = Boolean(
    folderId && folderId !== 'unfiled' && folders.currentData && !folderOptions.some(({ id }) => id === folderId),
  );
  const missingSuite = Boolean(suiteId && suites.currentData && !suiteOptions.some(({ id }) => id === suiteId));
  const authors = useGetApiV2TestScenariosAuthorsQuery(
    { projectId, period, folderId, suiteId, priority, tagIds },
    { skip: missingFolder || missingSuite, refetchOnMountOrArgChange: true },
  );
  return { folders, suites, authors, folderOptions, suiteOptions, missingFolder, missingSuite };
}

function CoverageSelectors({
  projectId,
  filters,
  setFilters,
  options,
}: WidgetProps & { options: ReturnType<typeof useCoverageOptions> }) {
  const { folders, suites, authors, folderOptions, suiteOptions, missingFolder, missingSuite } = options;
  const { folderId, suiteId } = filters;
  const update = (key: keyof CoverageFilters, selection: string) => {
    setFilters((previous) => {
      const next = { ...previous };
      if (selection) next[key] = selection;
      else delete next[key];
      return next;
    });
  };
  const hasSelection = Object.keys(filters).length > 0;
  const failed = [folders, suites, authors].filter((query) => query.isError);
  return (
    <Flex
      role="group"
      aria-label="Scenario filters"
      gap={2}
      wrap="wrap"
      align="center"
      css={{ '& > button': { maxWidth: '100%' } }}
    >
      <NativeSelect.Root width="auto" bg="bg.card" borderRadius="md" maxW="100%" minW={0} disabled={folders.isLoading}>
        <NativeSelect.Field
          aria-label="Folder"
          value={filters.folderId ?? ''}
          onChange={(event) => update('folderId', event.target.value)}
        >
          <option value="">All folders</option>
          <option value="unfiled">Unfiled</option>
          {missingFolder && (
            <option value={folderId} disabled>
              Unavailable folder
            </option>
          )}
          {folderOptions.map(({ id, path }) => (
            <option key={id} value={id}>
              {path}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
      <NativeSelect.Root width="auto" bg="bg.card" borderRadius="md" maxW="100%" minW={0} disabled={suites.isLoading}>
        <NativeSelect.Field
          aria-label="Suite"
          value={filters.suiteId ?? ''}
          onChange={(event) => update('suiteId', event.target.value)}
        >
          <option value="">All suites</option>
          {missingSuite && (
            <option value={suiteId} disabled>
              Unavailable suite
            </option>
          )}
          {suiteOptions.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
      <PriorityFilter
        value={filters.priority ?? ''}
        onChange={(value) => update('priority', canonical(value.split(',')))}
      />
      <TagFilter
        projectId={projectId}
        refetchOnOpen
        selectedIds={filters.tagIds?.split(',') ?? []}
        onChange={(ids) => update('tagIds', canonical(ids))}
      />
      <AuthorFilter
        value={filters.createdByIds?.split(',') ?? []}
        authors={
          authors.currentData?.authors.map((author) =>
            authors.isFetching || authors.isError ? { ...author, scenarioCount: undefined } : author,
          ) ?? []
        }
        loading={authors.isFetching}
        error={authors.error}
        onChange={(ids) => update('createdByIds', canonical(ids))}
      />
      <Button
        variant="ghost"
        size="sm"
        aria-disabled={!hasSelection}
        onClick={hasSelection ? () => setFilters({}) : undefined}
      >
        Clear selection
      </Button>
      {!!failed.length && (
        <Button variant="outline" size="sm" onClick={() => failed.forEach((query) => void query.refetch())}>
          Retry filters
        </Button>
      )}
    </Flex>
  );
}

export function CoverageBreakdown({ total, automated, manual }: AutomationCoverage) {
  if (!total)
    return (
      <Text textAlign="center" color="fg.muted" py={8}>
        No scenarios found
      </Text>
    );
  const tenths = Math.round((1000 * automated) / total);
  const items = [
    { label: 'Automated', count: automated, share: tenths / 10, color: 'dashboard.blue' },
    { label: 'Manual', count: manual, share: (1000 - tenths) / 10, color: 'dashboard.gray' },
  ];
  return (
    <Flex justify="center" align="center" gap={{ base: 4, md: 8 }} wrap="wrap" py={3}>
      <Box position="relative" width="min(100%, 180px)" aspectRatio={1} aria-hidden="true">
        <chakra.svg width="100%" height="100%" viewBox="0 0 120 120" transform="rotate(-90deg)">
          {manual > 0 && (
            <chakra.circle
              cx="60"
              cy="60"
              r="49"
              fill="none"
              stroke="currentColor"
              strokeWidth="17"
              color="dashboard.gray"
            />
          )}
          {automated > 0 && (
            <chakra.circle
              cx="60"
              cy="60"
              r="49"
              fill="none"
              stroke="currentColor"
              strokeWidth="17"
              color="dashboard.blue"
              pathLength={total}
              strokeDasharray={manual ? `${automated} ${manual}` : undefined}
            />
          )}
        </chakra.svg>
        <Text
          position="absolute"
          inset={0}
          display="grid"
          placeItems="center"
          color="fg"
          fontSize="2xl"
          fontWeight="bold"
        >
          {tenths / 10}%
        </Text>
      </Box>
      <Flex as="ul" gap={3} direction="column" listStyleType="none">
        {items.map(({ label, count, share, color }) => (
          <HStack as="li" key={label} gap={2} flexWrap="wrap" fontSize="sm">
            <Box boxSize={3} rounded="full" bg={color} aria-hidden="true" />
            <Text flex="1">{label}</Text>
            <Text fontWeight="semibold" fontVariantNumeric="tabular-nums">
              {count} ({share}%)
            </Text>
          </HStack>
        ))}
      </Flex>
    </Flex>
  );
}

export function AutomationCoverageWidget(props: WidgetProps) {
  const { projectId, period, filters, setFilters } = props;
  const options = useCoverageOptions(props);
  const unavailable = options.missingFolder || options.missingSuite;
  const coverage = useGetApiV2TestScenariosAutomationCoverageQuery(
    { projectId, period, ...filters },
    { refetchOnMountOrArgChange: true, skip: unavailable },
  );
  // Observe the tag picker's request without fetching the directory until it is opened.
  const tags = generatedApi.endpoints.getApiV2ProjectsByProjectIdScenarioTags.useQueryState({ projectId });
  const [reloadTags] = useLazyGetApiV2ProjectsByProjectIdScenarioTagsQuery();
  const queries = [coverage, options.folders, options.suites, options.authors];
  const denied = [...queries, tags].some(
    ({ error }) => error && 'status' in error && (error.status === 401 || error.status === 403),
  );
  // Clearing a filter changes the cache key. Keep previously cached scopes hidden until reauthorized.
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (denied && !blocked) {
      setBlocked(true);
      setFilters({});
    }
  }, [denied, blocked, setFilters]);

  if (denied || blocked) {
    const retryAccess = async () => {
      const results = await Promise.all([
        ...queries.map((query) => query.refetch()),
        ...(!tags.isUninitialized ? [reloadTags({ projectId })] : []),
      ]);
      if (results.every((result) => result.isSuccess)) setBlocked(false);
    };
    return (
      <Flex gap={3} align="center" wrap="wrap">
        <Text role="alert">Project access unavailable.</Text>
        <Button
          variant="outline"
          size="sm"
          disabled={!blocked || tags.isFetching || queries.some((query) => query.isFetching)}
          onClick={() => void retryAccess()}
        >
          Retry
        </Button>
      </Flex>
    );
  }
  const { currentData, isFetching, isError, refetch } = coverage;
  return (
    <>
      <CoverageSelectors {...props} options={options} />
      <Box role="status" aria-live="polite" aria-atomic="true" mt={3}>
        {unavailable ? (
          <Text role="alert" color="fg.error" textAlign="center" py={6}>
            Change or clear the unavailable filter to see automation coverage.
          </Text>
        ) : isFetching ? (
          <Flex justify="center" py={8}>
            <Spinner aria-label="Loading automation coverage" />
          </Flex>
        ) : isError || !currentData ? (
          <Flex align="center" gap={3} wrap="wrap" justify="center" py={6}>
            <Text role="alert" color="fg.error">
              Failed to load automation coverage.
            </Text>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Retry
            </Button>
          </Flex>
        ) : (
          <CoverageBreakdown {...currentData} />
        )}
      </Box>
    </>
  );
}
