import { memo, useCallback, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AppAlert, AppCard } from '@/components';
import { FormSaveErrorProvider } from '@/components/common/forms/FormSaveError';
import { ATTACHMENT_OWNER_TYPE } from '@/constants/attachmentTypes';
import {
  attachPendingDocument,
  clearPendingDocument,
  peekPendingDocument,
} from '@/modules/documentAssistant/pendingDocument';

import WaybillForm from '../components/WaybillForm';
import useWaybills from '../hooks/useWaybills';
import { defaultWaybillValues } from '../constants';

// ✅ ثبت بارنامه. اگر کاربر از «دستیار هوش مصنوعی» آمده باشد، فرم با مقادیر سند پر می‌شود و
// پس از ذخیره، خودِ سند به بارنامه‌ی تازه پیوست می‌شود.
const WaybillCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { create } = useWaybills();
  const [submitError, setSubmitError] = useState(null);
  const [pending] = useState(() => peekPendingDocument('waybills'));

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setSubmitError(null);
        const createdId = await create(values);
        if (pending) {
          try {
            await attachPendingDocument(pending, ATTACHMENT_OWNER_TYPE.WAYBILL, createdId);
          } catch {
            // بارنامه ساخته شده؛ سند را کاربر می‌تواند در صفحه‌ی ویرایش دوباره بارگذاری کند
          }
          clearPendingDocument();
        }
        // صفحه‌ی ویرایش تا سند بارنامه دیده/پیوست شود
        navigate(`/waybills/edit/${createdId}`);
      } catch (error) {
        setSubmitError(error);
      }
    },
    [create, navigate, pending],
  );

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto', py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t('ثبت بارنامه')}
      </Typography>
      {pending && (
        <AppAlert severity="info" sx={{ mb: 3 }}>
          {t('اطلاعات از روی سند «{{file}}» پر شده است. موارد را بررسی و کامل کنید؛ پس از ذخیره، سند در «مدارک بارنامه» ثبت می‌شود.', {
            file: pending.file?.name,
          })}
        </AppAlert>
      )}
      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={submitError}>
          <WaybillForm
            initialValues={pending ? { ...defaultWaybillValues, ...pending.prefill } : defaultWaybillValues}
            vehicleMissing={!!pending?.vehicleMissing}
            onSubmit={handleSubmit}
          />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(WaybillCreatePage);
