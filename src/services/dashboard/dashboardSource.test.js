import { afterEach, describe, expect, it } from 'vitest';

import apiClient from '@/services/apiClient';

import { dashboardClient, isDashboardDemoMode, setDashboardDemoMode } from './dashboardSource';

describe('dashboardSource', () => {
  afterEach(() => setDashboardDemoMode(false));

  it('uses the signed-in API client by default', () => {
    expect(isDashboardDemoMode()).toBe(false);
    expect(dashboardClient()).toBe(apiClient);
  });

  it('switches the dashboard to the anonymous demo client and back', () => {
    setDashboardDemoMode(true);
    expect(isDashboardDemoMode()).toBe(true);
    expect(dashboardClient()).not.toBe(apiClient);
    expect(typeof dashboardClient().get).toBe('function');

    setDashboardDemoMode(false);
    expect(dashboardClient()).toBe(apiClient);
  });
});
