import { memo, useCallback, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AppCard } from '@/components';
import { FormSaveErrorProvider } from '@/components/common/forms/FormSaveError';

import TrafficFineForm from '../components/TrafficFineForm';
import useTrafficFines from '../hooks/useTrafficFines';

const TrafficFineCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { createFine } = useTrafficFines();
  const [submitError, setSubmitError] = useState(null);

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setSubmitError(null);
        const createdId = await createFine(values);
        // صفحه‌ی ویرایش تا تصویر قبض پیوست شود
        navigate(`/traffic-fines/edit/${createdId}`);
      } catch (error) {
        setSubmitError(error);
      }
    },
    [createFine, navigate],
  );

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t('ثبت جریمه')}
      </Typography>
      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={submitError}>
          <TrafficFineForm onSubmit={handleSubmit} />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(TrafficFineCreatePage);
