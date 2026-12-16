import { useState, useEffect, useCallback, useMemo } from 'react';

import TenantContext from './TenantContext';
import TenantRepository from '@/repositories/TenantRepository';
import { useAuth } from '@/context';

const TenantProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTenant = useCallback(async () => {
    if (!isAuthenticated) {
      setTenant(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await TenantRepository.getMe();
      setTenant(data);
    } catch {
      setTenant(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchTenant();
  }, [fetchTenant]);

  const isSubscriptionExpired = useMemo(() => {
    if (!tenant) {
      return false;
    }

    if (!tenant.isActive) {
      return true;
    }

    // ✅ دوره‌ی آزمایشیِ در جریان بر تاریخ اشتراکِ قدیمی/لغوشده اولویت دارد
    if (tenant.trialEndsAt && new Date(tenant.trialEndsAt) >= new Date()) {
      return false;
    }

    if (!tenant.subscriptionExpiresAt) {
      return false;
    }

    return new Date(tenant.subscriptionExpiresAt) < new Date();
  }, [tenant]);

  // ✅ دوره‌ی آزمایشی: از TrialEndsAt سرور؛ null یعنی سازمان آزمایشی نیست
  const trial = useMemo(() => {
    if (!tenant?.trialEndsAt) return null;
    const endsAt = new Date(tenant.trialEndsAt);
    const daysLeft = Math.max(0, Math.ceil((endsAt.getTime() - Date.now()) / 86400000));
    return { endsAt, daysLeft, expired: endsAt.getTime() < Date.now() };
  }, [tenant]);

  const value = useMemo(
    () => ({
      tenant,
      loading,
      isSubscriptionExpired,
      trial,
      refetch: fetchTenant,
    }),
    [tenant, loading, isSubscriptionExpired, trial, fetchTenant],
  );

  return (
    <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
  );
};

export default TenantProvider;
