import { memo, useCallback, useEffect, useState } from 'react';
import { Alert, Box, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AppCard } from '@/components';
import { FormSaveErrorProvider } from '@/components/common/forms/FormSaveError';

import WaybillForm from '../components/WaybillForm';
import WaybillDocumentsSection from '../sections/WaybillDocumentsSection';
import useWaybills from '../hooks/useWaybills';
import { defaultWaybillValues, waybillSourceLabel } from '../constants';

const toDate = (value) => (value ? new Date(value) : null);
const toText = (value) => (value == null ? '' : String(value));

const WaybillEditPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { getById, update } = useWaybills();
  const [waybill, setWaybill] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    getById(id)
      .then((data) =>
        setWaybill({
          ...defaultWaybillValues,
          ...data,
          issueDate: toDate(data.issueDate),
          deliveredAt: toDate(data.deliveredAt),
          packageCount: toText(data.packageCount),
          weightKg: toText(data.weightKg),
          declaredValue: toText(data.declaredValue),
          freightAmount: toText(data.freightAmount),
        }),
      )
      .catch((error) => setLoadError(error));
  }, [id, getById]);

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setSubmitError(null);
        await update({ ...values, id: Number(id) });
        navigate('/waybills');
      } catch (error) {
        setSubmitError(error);
      }
    },
    [id, update, navigate],
  );

  if (loadError) return <Alert severity="error">{loadError.message}</Alert>;
  if (!waybill) return null;

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={1}>
        {t('ویرایش بارنامه')}
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        {t('ثبت از: {{source}}', { source: t(waybillSourceLabel(waybill.source)) })}
      </Typography>
      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={submitError}>
          <WaybillForm initialValues={waybill} onSubmit={handleSubmit} />
        </FormSaveErrorProvider>
      </AppCard>
      <AppCard sx={{ p: 4, mt: 3 }}>
        <WaybillDocumentsSection waybillId={id} />
      </AppCard>
    </Box>
  );
};

export default memo(WaybillEditPage);
