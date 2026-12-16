import React, { memo } from 'react';

import { Box, IconButton, Skeleton, Stack, Tooltip } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useTranslation } from 'react-i18next';

import { AppTextField } from '@/components/common/forms/inputs';

// ✅ کد امنیتی (کپچا): تصویر از سرور + دکمه‌ی کد جدید + فیلد ورود ارقام
const CaptchaField = ({ image, loading, value, onChange, onRefresh }) => {
  const { t } = useTranslation();

  return (
    <Stack spacing={1}>
      <Stack direction="row" spacing={1} alignItems="center">
        <Box
          sx={{
            width: 170,
            height: 60,
            borderRadius: 1,
            overflow: 'hidden',
            border: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
            bgcolor: '#f4f1ea',
          }}
        >
          {loading || !image ? (
            <Skeleton variant="rectangular" width={170} height={60} />
          ) : (
            <img src={image} width={170} height={60} alt={t('کد امنیتی')} draggable={false} />
          )}
        </Box>
        <Tooltip title={t('کد جدید')}>
          <span>
            <IconButton onClick={onRefresh} disabled={loading} aria-label={t('کد جدید')}>
              <RefreshIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>

      <AppTextField
        fullWidth
        required
        name="captcha"
        label={t('کد امنیتی')}
        placeholder={t('ارقام تصویر را وارد کنید')}
        value={value}
        autoComplete="off"
        inputProps={{ inputMode: 'numeric', maxLength: 5, dir: 'ltr' }}
        onChange={(e) => onChange(e.target.value)}
      />
    </Stack>
  );
};

export default memo(CaptchaField);
