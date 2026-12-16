import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import Grid from '@mui/material/Grid';

import { AppFormSection, AppJalaliDatePicker, AppSelectform, AppTextField } from '@/components';
import { currencyName } from '@/utils';

import { TRAFFIC_FINE_STATUS, finePayerOptions, fineStatusOptions } from '../constants';

// ✅ مبلغ، قبض، نمره‌ی منفی و وضعیت پرداخت
const TrafficFineDetailsSection = ({ values, errors, onChange, setFieldValue }) => {
  const { t } = useTranslation();
  const isPaid = values.status === TRAFFIC_FINE_STATUS.PAID;

  return (
    <AppFormSection title="مبلغ و پرداخت">
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            required
            type="number"
            label={t('مبلغ جریمه ({{unit}})', { unit: currencyName() })}
            name="amount"
            value={values.amount ?? ''}
            onChange={onChange}
            error={!!errors?.amount}
            helperText={errors?.amount}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            label="شماره قبض جریمه"
            name="ticketNumber"
            value={values.ticketNumber ?? ''}
            onChange={onChange}
            inputProps={{ maxLength: 50 }}
            helperText="شماره‌ی سریال قبض؛ یک قبض دو بار ثبت نمی‌شود"
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            type="number"
            label="نمره منفی"
            name="negativePoints"
            value={values.negativePoints ?? ''}
            onChange={onChange}
            inputProps={{ min: 0, max: 30 }}
            error={!!errors?.negativePoints}
            helperText={errors?.negativePoints}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppJalaliDatePicker
            label="مهلت پرداخت"
            value={values.dueDate}
            onChange={(value) => setFieldValue('dueDate', value)}
            error={!!errors?.dueDate}
            helperText={errors?.dueDate || 'پس از این تاریخ، جریمه‌ی پرداخت‌نشده «معوق» نمایش داده می‌شود'}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppSelectform
            fullWidth
            required
            label="وضعیت جریمه"
            value={values.status}
            options={fineStatusOptions}
            onChange={(value) => setFieldValue('status', value)}
            error={!!errors?.status}
            helperText={errors?.status}
          />
        </Grid>

        {isPaid && (
          <>
            <Grid size={{ xs: 12, md: 6 }}>
              <AppJalaliDatePicker
                required
                label="تاریخ پرداخت"
                value={values.paidDate}
                onChange={(value) => setFieldValue('paidDate', value)}
                error={!!errors?.paidDate}
                helperText={errors?.paidDate}
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <AppSelectform
                fullWidth
                label="پرداخت‌کننده"
                value={values.paidBy ?? ''}
                options={finePayerOptions}
                onChange={(value) => setFieldValue('paidBy', value || null)}
              />
            </Grid>
          </>
        )}

        <Grid size={{ xs: 12 }}>
          <AppTextField
            fullWidth
            multiline
            minRows={2}
            label="توضیحات"
            name="description"
            value={values.description ?? ''}
            onChange={onChange}
            inputProps={{ maxLength: 500 }}
          />
        </Grid>
      </Grid>
    </AppFormSection>
  );
};

export default memo(TrafficFineDetailsSection);
