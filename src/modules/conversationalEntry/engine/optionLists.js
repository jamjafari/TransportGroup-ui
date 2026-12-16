import * as vehicleApi from '@/modules/fleet/vehicles/api/vehicleApi';
import * as driverApi from '@/modules/drivers/api/driverApi';
import * as vendorApi from '@/modules/vendors/api/vendorApi';
import * as locationApi from '@/modules/locations/api/locationApi';
import * as expenseTypeApi from '@/modules/expensetypes/api/expenseTypeApi';
import * as serviceTypeApi from '@/modules/servicetypes/api/serviceTypeApi';

import { toOptions } from './parseFormText';

// ✅ فهرست‌های گزینه‌ی «ورود با گفتگو» را خود پنل می‌خواند (یک بار در هر باز شدن صفحه)،
// پس هر فرم فقط <ConversationalEntryPanel formKey setFieldValue /> می‌گذارد؛ برچسب‌ها همان برچسب منوهای فرم‌اند.
const LOADERS = {
  vehicles: { load: vehicleApi.getVehicles, label: (v) => v.plateNumber },
  drivers: { load: driverApi.getDrivers, label: (d) => d.fullName || [d.firstName, d.lastName].filter(Boolean).join(' ') },
  vendors: { load: vendorApi.getVendors, label: (v) => v.vendorName },
  locations: { load: locationApi.getLocations, label: (l) => l.name },
  expenseTypes: { load: expenseTypeApi.getExpenseTypes, label: (x) => x.title },
  serviceTypes: { load: serviceTypeApi.getServiceTypes, label: (x) => x.title },
};

// نام فهرست‌هایی که شرح فرم لازم دارد
export const listNames = (spec) =>
  [...new Set((spec?.fields ?? []).map((f) => f.options).filter((o) => typeof o === 'string' && LOADERS[o]))];

const unwrap = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  return [];
};

// خروجی: { lists, failed } — failed نام فهرست‌هایی است که خوانده نشد (پنل به کاربر می‌گوید)
export const loadOptionLists = async (names) => {
  const failed = [];
  const entries = await Promise.all(names.map(async (name) => {
    try {
      const response = await LOADERS[name].load();
      if (response && response.success === false) throw new Error('failed');
      return [name, toOptions(unwrap(response), 'id', LOADERS[name].label)];
    } catch {
      failed.push(name);
      return [name, []];
    }
  }));
  return { lists: Object.fromEntries(entries), failed };
};

// نام فارسی فهرست برای پیام خطا
export const LIST_TITLES = {
  vehicles: 'خودروها', drivers: 'راننده‌ها', vendors: 'تأمین‌کننده‌ها', locations: 'مکان‌ها', expenseTypes: 'انواع هزینه', serviceTypes: 'انواع سرویس',
};
