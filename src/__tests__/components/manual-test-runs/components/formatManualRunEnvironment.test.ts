// Copyright 2026 VENSOLUTIONSGROUP LTD
// SPDX-License-Identifier: Apache-2.0

import { describe, expect, it } from 'vitest';

import { formatManualRunEnvironment } from '@/components/manual-test-runs/components/formatManualRunEnvironment';

const empty = {
  environmentProperties: [],
  browser: null,
  operatingSystem: null,
  device: null,
  apiEnvironment: null,
  build: null,
};

describe('formatManualRunEnvironment', () => {
  it.each([
    ['Browser', 'Browser'],
    ['browser', 'Browser'],
    [' bRoWsEr ', 'Browser'],
    ['OS', 'OS'],
    ['operatingSystem', 'OS'],
    ['Device', 'Device'],
    ['device', 'Device'],
    ['Environment', 'Environment'],
    ['apiEnvironment', 'Environment'],
    ['Build', 'Build'],
    ['build', 'Build'],
  ])('recognizes %s as %s', (name, label) => {
    const value = 'Saved · Value';
    expect(formatManualRunEnvironment({ ...empty, environmentProperties: [{ name, value }] })).toEqual([
      { label, value },
    ]);
  });

  it('uses the first nonblank browser value regardless of the name casing', () => {
    const environmentProperties = [
      { name: 'Browser', value: ' ' },
      { name: 'browser', value: ' Chrome ' },
      { name: 'Browser', value: 'Firefox' },
    ];
    expect(formatManualRunEnvironment({ ...empty, browser: 'Safari', environmentProperties })).toEqual([
      { label: 'Browser', value: 'Chrome' },
    ]);
  });

  it('uses the first populated alias and fills missing fields from the same run', () => {
    expect(
      formatManualRunEnvironment({
        ...empty,
        browser: ' Chrome ',
        operatingSystem: 'Windows',
        apiEnvironment: 'Prod',
        build: '123',
        environmentProperties: [
          { name: 'OS', value: '  ' },
          { name: ' eNVironMent ', value: ' QA ' },
          { name: ' Os ', value: ' Linux ' },
          { name: 'operatingSystem', value: 'macOS' },
          { name: 'apiEnvironment', value: 'Dev' },
          { name: 'Build', value: '' },
        ],
      }),
    ).toEqual([
      { label: 'Browser', value: 'Chrome' },
      { label: 'OS', value: 'Linux' },
      { label: 'Environment', value: 'QA' },
      { label: 'Build', value: '123' },
    ]);
  });

  it('keeps equal values in different fields on a legacy run', () => {
    expect(
      formatManualRunEnvironment({
        ...empty,
        browser: 'Chrome',
        operatingSystem: 'Android',
        device: 'Android',
        apiEnvironment: 'QA',
        build: ' 123 ',
      }),
    ).toEqual([
      { label: 'Browser', value: 'Chrome' },
      { label: 'OS', value: 'Android' },
      { label: 'Device', value: 'Android' },
      { label: 'Environment', value: 'QA' },
      { label: 'Build', value: '123' },
    ]);
  });

  it('appends custom fields in saved order and keeps their names, even when values match', () => {
    const environmentProperties = [
      { name: ' Region ', value: ' EU ' },
      { name: 'os', value: 'Linux' },
      { name: 'OS version', value: '15' },
      { name: 'operatingSystem', value: 'macOS' },
      { name: 'region', value: 'US' },
      { name: 'Deployment', value: 'blue' },
      { name: 'Build', value: '123' },
      { name: 'My field', value: 'EU' },
    ];
    expect(formatManualRunEnvironment({ ...empty, browser: 'Chrome', environmentProperties })).toEqual([
      { label: 'Browser', value: 'Chrome' },
      { label: 'OS', value: 'Linux' },
      { label: 'Build', value: '123' },
      { label: 'Region', value: 'EU' },
      { label: 'OS version', value: '15' },
      { label: 'Deployment', value: 'blue' },
      { label: 'My field', value: 'EU' },
    ]);
  });

  it('shows a custom field by itself and ignores blank entries before it', () => {
    const environmentProperties = [
      { name: 'own', value: ' ' },
      { name: 'Own', value: 'local · test' },
    ];
    expect(formatManualRunEnvironment({ ...empty, environmentProperties })).toEqual([
      { label: 'Own', value: 'local · test' },
    ]);
  });

  it('omits missing names and blank values', () => {
    expect(formatManualRunEnvironment(empty)).toEqual([]);
    expect(
      formatManualRunEnvironment({
        ...empty,
        build: ' ',
        environmentProperties: [
          { name: 'Browser', value: ' ' },
          { name: ' ', value: '15' },
          { name: 'Region', value: '  ' },
        ],
      }),
    ).toEqual([]);
  });
});
