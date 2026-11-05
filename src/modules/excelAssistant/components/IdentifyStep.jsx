import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Checkbox,
  Chip,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import { confidenceColor, formatConfidence, providerLabel } from '../utils/assistant';

// ✅ مرحله‌ی ۳: نوع داده‌ی هر برگه (پیشنهاد + اطمینان)؛ پیشنهاد کم‌اطمینان باید صریحاً تأیید شود
const IdentifyStep = ({ sheets, catalog, provider, warnings, threshold, onChange }) => {
  const { t } = useTranslation();

  const update = (key, changes) => onChange(sheets.map((s) => (`${s.fileId}:${s.sheetIndex}` === key ? { ...s, ...changes } : s)));

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        {t('برای هر برگه نوع اطلاعات پیشنهاد شده است. برگه‌هایی را که نمی‌خواهید وارد شوند غیرفعال کنید. پیشنهادهای کم‌اطمینان تا تأیید شما پذیرفته نمی‌شوند.')}
      </Typography>

      <Stack direction="row" spacing={1} alignItems="center">
        <Typography variant="body2">{t('منبع پیشنهاد:')}</Typography>
        <Chip size="small" color={provider === 'cloud' ? 'secondary' : 'default'} label={providerLabel(t, provider)} />
      </Stack>

      {warnings?.map((w) => (
        <Alert key={w} severity="warning">
          {w}
        </Alert>
      ))}

      <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              {['ورود', 'فایل › برگه', 'نوع اطلاعات', 'اطمینان', 'تأیید'].map((h) => (
                <TableCell key={h} sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader', whiteSpace: 'nowrap' }}>
                  {t(h)}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {sheets.map((sheet) => {
              const key = `${sheet.fileId}:${sheet.sheetIndex}`;
              const entity = catalog.find((e) => e.entityType === sheet.entityType);
              const lowConfidence = sheet.entityType && sheet.entityConfidence < threshold;

              return (
                <TableRow key={key}>
                  <TableCell>
                    <Switch
                      checked={!!sheet.included}
                      onChange={(e) => update(key, { included: e.target.checked })}
                      inputProps={{ 'aria-label': t('ورود این برگه') }}
                    />
                  </TableCell>
                  <TableCell>
                    <bdi>{sheet.fileName}</bdi> › <bdi>{sheet.sheetName}</bdi>
                  </TableCell>
                  <TableCell sx={{ minWidth: 220 }}>
                    <TextField
                      select
                      size="small"
                      fullWidth
                      value={sheet.entityType ?? ''}
                      disabled={!sheet.included}
                      error={sheet.included && !sheet.entityType}
                      onChange={(e) => {
                        const value = e.target.value === '' ? null : Number(e.target.value);
                        // نوع دیگر ⇐ نگاشت ستون‌ها از نو (فیلدهای نوع قبلی معتبر نیستند)
                        update(key, {
                          entityType: value,
                          entityConfirmed: value !== null,
                          entityConfidence: value === sheet.entityType ? sheet.entityConfidence : 1,
                          columns: value === sheet.entityType ? sheet.columns : sheet.columns.map((c) => ({ ...c, field: null, confirmed: true, confidence: 0 })),
                        });
                      }}
                    >
                      <MenuItem value="">
                        <em>{t('— انتخاب نشده —')}</em>
                      </MenuItem>
                      {catalog.map((e) => (
                        <MenuItem key={e.entityType} value={e.entityType} disabled={!e.canCreate}>
                          {e.title}
                          {!e.canCreate && ` (${t('بدون دسترسی')})`}
                        </MenuItem>
                      ))}
                    </TextField>
                  </TableCell>
                  <TableCell>
                    {sheet.entityType ? (
                      <Chip size="small" color={confidenceColor(sheet.entityConfidence, threshold)} label={formatConfidence(sheet.entityConfidence)} />
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell>
                    {sheet.entityType && (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={!!sheet.entityConfirmed}
                            disabled={!sheet.included}
                            onChange={(e) => update(key, { entityConfirmed: e.target.checked })}
                          />
                        }
                        label={lowConfidence && !sheet.entityConfirmed ? t('نیاز به تأیید') : t('تأیید شد')}
                        sx={lowConfidence && !sheet.entityConfirmed ? { color: 'warning.main' } : undefined}
                      />
                    )}
                    {entity && !entity.canCreate && sheet.included && (
                      <Typography variant="caption" color="error.main" display="block">
                        {t('شما دسترسی ثبت این نوع اطلاعات را ندارید.')}
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
};

export default memo(IdentifyStep);
