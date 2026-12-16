import { sanitizeNumericFields } from '@/utils';

import { MISSION_STATUS } from '../constants/missionStatus';

// ✅ مقادیر فرم مأموریت ⇐ بدنه‌ی قابل‌خواندن برای سرور.
// سرور (System.Text.Json) کل درخواست را رد می‌کند اگر:
//   • status = null باشد (enum غیرقابل‌تهی) ⇐ فرم ایجاد وضعیت را خالی می‌فرستاد و ذخیره شکست می‌خورد
//   • زمان رشته‌ی خالی باشد ('' ⇐ TimeSpan?) ⇐ بعد از پاک کردن ساعت
//   • عددها رشته‌ی خالی باشند
// ایجاد مأموریت وضعیت را خودش «برنامه‌ریزی‌شده» می‌گذارد؛ این‌جا فقط مقدار معتبر پیش‌فرض فرستاده می‌شود.
const emptyToNull = (value) => (value === '' || value === undefined ? null : value);

export const toMissionPayload = (values) => {
  const payload = sanitizeNumericFields(values, ['startOdometerKm', 'endOdometerKm', 'distanceKm']);

  payload.startTime = emptyToNull(payload.startTime);
  payload.endTime = emptyToNull(payload.endTime);
  payload.endDate = emptyToNull(payload.endDate);
  payload.status = payload.status ?? MISSION_STATUS.PLANNED;
  payload.description = payload.description?.trim() ? payload.description.trim() : null;

  return payload;
};

export default toMissionPayload;
