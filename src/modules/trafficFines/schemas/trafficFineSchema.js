import { required } from '@/validation';

import { TRAFFIC_FINE_STATUS } from '../constants';

const dayOf = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

const positiveAmount = (value) =>
  value === '' || value === null || value === undefined || Number(value) > 0 ? null : 'مبلغ جریمه باید بیشتر از صفر باشد';

const pointsRange = (value) => {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= 30 ? null : 'نمره منفی باید عددی بین ۰ تا ۳۰ باشد';
};

const notBeforeViolation = (message) => (value, all) => {
  const day = dayOf(value);
  const violation = dayOf(all?.violationDate);
  return day !== null && violation !== null && day < violation ? message : null;
};

const paidDateWhenPaid = (value, all) =>
  all?.status === TRAFFIC_FINE_STATUS.PAID && !value ? 'برای جریمه‌ی پرداخت‌شده، تاریخ پرداخت الزامی است' : null;

// هم‌راستا با CreateTrafficFineValidator سرور
export const trafficFineSchema = {
  vehicleId: [required('انتخاب خودرو الزامی است')],
  violationType: [required('نوع تخلف را انتخاب کنید')],
  violationDate: [required('تاریخ تخلف الزامی است')],
  amount: [required('مبلغ جریمه الزامی است'), positiveAmount],
  status: [required('وضعیت جریمه را انتخاب کنید')],
  negativePoints: [pointsRange],
  dueDate: [notBeforeViolation('مهلت پرداخت نمی‌تواند قبل از تاریخ تخلف باشد')],
  paidDate: [paidDateWhenPaid, notBeforeViolation('تاریخ پرداخت نمی‌تواند قبل از تاریخ تخلف باشد')],
};

export default trafficFineSchema;
