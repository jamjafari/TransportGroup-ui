import { memo, useCallback, useEffect, useState } from 'react';
import { Alert, Box, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AppCard } from '@/components';
import { FormSaveErrorProvider } from '@/components/common/forms/FormSaveError';

import TrafficFineForm from '../components/TrafficFineForm';
import { defaultFineValues } from '../constants';
import TrafficFineDocumentsSection from '../sections/TrafficFineDocumentsSection';
import useTrafficFines from '../hooks/useTrafficFines';

const toDate = (value) => (value ? new Date(value) : null);

const TrafficFineEditPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const { getFineById, updateFine } = useTrafficFines();

  const [fine, setFine] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    getFineById(id)
      .then((data) =>
        setFine({
          ...defaultFineValues,
          ...data,
          violationDate: toDate(data.violationDate),
          dueDate: toDate(data.dueDate),
          paidDate: toDate(data.paidDate),
          // ساعت از سرور به‌صورت «HH:mm:ss» می‌آید؛ کنترل ساعت «HH:mm» می‌خواهد
          violationTime: data.violationTime ? data.violationTime.slice(0, 5) : null,
          negativePoints: data.negativePoints ?? '',
        }),
      )
      .catch((error) => setLoadError(error));
  }, [id, getFineById]);

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setSubmitError(null);
        await updateFine({ ...values, id: Number(id) });
        navigate('/traffic-fines');
      } catch (error) {
        setSubmitError(error);
      }
    },
    [id, updateFine, navigate],
  );

  if (loadError) return <Alert severity="error">{loadError.message}</Alert>;
  if (!fine) return null;

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t('ویرایش جریمه')}
      </Typography>
      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={submitError}>
          <TrafficFineForm initialValues={fine} onSubmit={handleSubmit} />
        </FormSaveErrorProvider>
      </AppCard>
      <AppCard sx={{ p: 4, mt: 3 }}>
        <TrafficFineDocumentsSection fineId={id} />
      </AppCard>
    </Box>
  );
};

export default memo(TrafficFineEditPage);
