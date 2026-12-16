import { formatMoney, formatMoneyExact, formatNumber } from '@/utils';

import { UNIT_SUFFIX, metricDigits } from './analytics';

// ✅ مقدار null یعنی «داده‌ی کافی نیست» (هرگز صفر جعلی نمایش داده نمی‌شود)
export const formatMetric = (t, value, unit) => {
  if (value === null || value === undefined) return t('داده‌ی کافی نیست');
  // مبالغ: کد واحد سرور «rial» است ولی مبالغ برنامه به واحد داخلی (تومان) ذخیره می‌شوند ⇒ با تنظیم واحد پول
  if (unit === 'rial') return formatMoney(value);
  if (unit === 'rialPerKm') return `${formatMoneyExact(value)}/${t('کیلومتر')}`;
  const number = formatNumber(value, { maximumFractionDigits: metricDigits(unit) });
  if (unit === 'percent') return `${number}${t('٪')}`;
  return UNIT_SUFFIX[unit] ? `${number} ${t(UNIT_SUFFIX[unit])}` : number;
};

// تغییر درصدی نسبت به دوره‌ی قبل ⇐ trend کارت KpiCard
export const changeTrend = (t, percent) =>
  percent === null || percent === undefined
    ? undefined
    : {
        direction: percent > 0 ? 'up' : 'down',
        label: t('{{value}}٪ نسبت به دوره‌ی قبل', { value: `${percent > 0 ? '+' : ''}${percent}` }),
      };
