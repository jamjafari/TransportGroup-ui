import { useMemo } from 'react';

import { useAuth } from '@/hooks';
import useTenantContext from '@/context/tenant/useTenantContext';

import { HELP_TOPICS } from '../content';
import { filterTopicsByAccess } from '../utils/helpSearch';

// ✅ موضوعات راهنمایی که کاربر فعلی اجازه‌ی دیدنشان را دارد (همان قاعده‌ی منوی کناری)
const useHelpTopics = () => {
  const { can } = useAuth();
  const { tenant } = useTenantContext();

  const vehicleRequestsEnabled = !!tenant?.vehicleRequestsEnabled;
  const aiAnalyticsEnabled = !!tenant?.aiAnalyticsEnabled;
  const waybillsEnabled = !!tenant?.waybillsEnabled;

  return useMemo(
    () =>
      filterTopicsByAccess(HELP_TOPICS, can, (feature) => {
        if (feature === 'vehicleRequests') return vehicleRequestsEnabled;
        if (feature === 'aiAnalytics') return aiAnalyticsEnabled;
        if (feature === 'waybills') return waybillsEnabled;
        return true;
      }),
    [can, vehicleRequestsEnabled, aiAnalyticsEnabled, waybillsEnabled],
  );
};

export default useHelpTopics;
