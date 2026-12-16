import { required } from '@/validation';

const dayOf = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

const endDateNotBeforeStart = (value, all) => {
  const end = dayOf(value);
  const start = dayOf(all?.startDate);
  return end !== null && start !== null && end < start
    ? 'تاریخ بازگشت قبل از تاریخ رفت است؛ احتمالاً جابه‌جا وارد شده‌اند'
    : null;
};

// ساعت پایان فقط وقتی با ساعت شروع مقایسه می‌شود که هر دو در یک روز باشند
// (مأموریتی که فردا صبح به مبدأ برمی‌گردد معتبر است) — هم‌راستا با MissionScheduleRules سرور
const endTimeNotBeforeStart = (value, all) => {
  if (!value || !all?.startTime) return null;
  const end = dayOf(all.endDate);
  const sameDay = end === null || end === dayOf(all.startDate);
  return sameDay && value < all.startTime ? 'زمان پایان نمی‌تواند قبل از زمان شروع باشد' : null;
};

export const missionSchema = {
  vehicleId: [required('نام خودرو الزامی است')],

  // سرور (CreateMissionValidator / UpdateMissionValidator) راننده را الزامی می‌داند
  driverId: [required('انتخاب راننده الزامی است')],

  startDate: [required('تاریخ شروع  الزامی است')],

  originLocationId: [required(' نام مبدا الزامی است')],

  destinationLocationId: [required(' نام مقصد الزامی است')],

  endDate: [endDateNotBeforeStart],

  endTime: [endTimeNotBeforeStart],
};

export default missionSchema;
