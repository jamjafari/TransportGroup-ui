import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';

import SummaryChips from './SummaryChips';

// ✅ مرحله‌ی ۶: نتیجه‌ی بررسی هر برگه (معتبر، نامعتبر، تکراری، نیاز به بررسی، کنار گذاشته)
const ValidateStep = ({ validation, onDownloadErrors, busy }) => {
  const { t } = useTranslation();
  if (!validation) return null;

  const hasErrors = !validation.canConfirm;

  return (
    <Stack spacing={2}>
      <SummaryChips summary={validation.summary} showFiles />

      {validation.canConfirm ? (
        <Alert severity="success">
          {t('همه‌ی ردیف‌های انتخاب‌شده معتبرند. پیش‌نمایش را ببینید و سپس ورود را تأیید کنید.')}
        </Alert>
      ) : (
        <Alert severity="warning">
          {t('تا وقتی همه‌ی ردیف‌ها معتبر یا کنار گذاشته نشده‌اند، هیچ اطلاعاتی ذخیره نمی‌شود. در پیش‌نمایش مقادیر را اصلاح کنید یا ردیف‌های تکراری را کنار بگذارید.')}
        </Alert>
      )}

      {validation.generalErrors.map((e) => (
        <Alert key={e} severity="error">
          {e}
        </Alert>
      ))}

      {validation.sheets.map((sheet) => (
        <Card key={sheet.sheetKey} variant="outlined">
          <CardContent>
            <Typography fontWeight={700} sx={{ mb: 1 }}>
              <bdi>{sheet.fileName}</bdi> › <bdi>{sheet.sheetName}</bdi> — {sheet.entityTitle}
            </Typography>
            <SummaryChips summary={sheet.summary} />
            {sheet.generalErrors.map((e) => (
              <Alert key={e} severity="error" sx={{ mt: 1 }}>
                {e}
              </Alert>
            ))}
          </CardContent>
        </Card>
      ))}

      {hasErrors && (
        <Box>
          <Button variant="outlined" color="error" startIcon={<FileDownloadOutlinedIcon />} onClick={onDownloadErrors} disabled={busy}>
            {t('دریافت گزارش خطاها (با شماره‌ی برگه و ردیف)')}
          </Button>
        </Box>
      )}
    </Stack>
  );
};

export default memo(ValidateStep);
