import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

import { ENTITY_TITLES, SESSION_STATUS } from '../constants';

// ✅ مرحله‌ی ۹: نتیجه‌ی ورود (ثبت‌شده/کنارگذاشته به تفکیک برگه یا علت شکست)
const ResultStep = ({ result }) => {
  const { t } = useTranslation();
  if (!result) return null;

  const success = result.status === SESSION_STATUS.COMMITTED;

  return (
    <Stack spacing={2}>
      <Box textAlign="center" py={2}>
        {success ? (
          <CheckCircleOutlineIcon sx={{ fontSize: 64, color: 'success.main' }} />
        ) : (
          <ErrorOutlineIcon sx={{ fontSize: 64, color: 'error.main' }} />
        )}
        <Typography variant="h6" fontWeight={700} sx={{ mt: 1 }}>
          {success
            ? t('{{count}} رکورد با موفقیت ثبت شد.', { count: result.summary.importedRecords })
            : t('ورود اطلاعات انجام نشد و هیچ رکوردی ذخیره نشد.')}
        </Typography>
      </Box>

      {result.error && <Alert severity="error">{result.error}</Alert>}

      {result.sheets.length > 0 && (
        <Table size="small">
          <TableHead>
            <TableRow>
              {['فایل › برگه', 'نوع اطلاعات', 'ثبت‌شده', 'کنار گذاشته'].map((h) => (
                <TableCell key={h} sx={{ fontWeight: 700 }}>
                  {t(h)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {result.sheets.map((s) => (
              <TableRow key={s.sheetKey}>
                <TableCell>
                  <bdi>{s.fileName}</bdi> › <bdi>{s.sheetName}</bdi>
                </TableCell>
                <TableCell>{t(ENTITY_TITLES[s.entityType])}</TableCell>
                <TableCell>{s.imported}</TableCell>
                <TableCell>
                  {s.skipped}
                  {s.skippedRows.length > 0 && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      {t('ردیف‌ها: {{rows}}', { rows: s.skippedRows.join('، ') })}
                    </Typography>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Stack>
  );
};

export default memo(ResultStep);
