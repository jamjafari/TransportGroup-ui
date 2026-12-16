import useAsyncData from '@/hooks/useAsyncData';
import useDashboardSearch from '@/pages/dashboard/hooks/useDashboardSearch';
import toApiError from '@/services/apiError';

import { getTrafficFineReport } from '@/modules/trafficFines/api/trafficFineApi';

// فیلترهای فرم جستجوی مشترک گزارش‌ها: خودرو، راننده، بازه‌ی زمانی
const useTrafficFineReport = () => {
  const { appliedFilters } = useDashboardSearch();

  const filter = {
    vehicleId: appliedFilters.vehicleId || null,
    driverId: appliedFilters.driverId || null,
    dateFrom: appliedFilters.dateRange?.from || null,
    dateTo: appliedFilters.dateRange?.to || null,
  };

  return useAsyncData({
    fetcher: async () => {
      const response = await getTrafficFineReport(filter);
      if (!response.success) throw toApiError(response, 'خطا در دریافت گزارش جرایم رانندگی');
      return response.data;
    },
    dependencies: [JSON.stringify(filter)],
  });
};

export default useTrafficFineReport;
