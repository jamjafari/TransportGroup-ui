import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import BookmarkAddOutlinedIcon from '@mui/icons-material/BookmarkAddOutlined';

import { DETECTED_TYPE_LABELS, ENTITY_TITLES, REASON_LABELS, TRANSFORMS } from '../constants';
import { confidenceColor, confirmAll, formatConfidence, setColumnField, sheetIssues } from '../utils/assistant';

// ✅ مرحله‌ی ۴: نگاشت ستون‌ها — عنوان اصلی، نمونه‌ها، فیلد پیشنهادی، اطمینان، الزامی بودن، تبدیل، تأیید، ذخیره‌ی قالب
const MapColumnsStep = ({ sheets, catalog, files, threshold, onChange, onSaveTemplate, busy }) => {
  const { t } = useTranslation();
  const [templateNames, setTemplateNames] = useState({});

  const included = sheets.filter((s) => s.included && s.entityType);
  const replace = (next) => onChange(sheets.map((s) => (s.fileId === next.fileId && s.sheetIndex === next.sheetIndex ? next : s)));

  const samplesOf = (sheet, columnIndex) =>
    files
      .find((f) => f.id === sheet.fileId)
      ?.sheets.find((s) => s.index === sheet.sheetIndex)
      ?.columns.find((c) => c.index === columnIndex) ?? null;

  if (included.length === 0) {
    return <Alert severity="info">{t('هیچ برگه‌ای برای ورود انتخاب نشده است.')}</Alert>;
  }

  return (
    <Stack spacing={3}>
      <Typography variant="body2" color="text.secondary">
        {t('برای هر ستون فیلد مقصد را بررسی کنید. ستون‌هایی که لازم نیستند را «نادیده» بگذارید. نگاشت‌های کم‌اطمینان (زرد/قرمز) تا تأیید شما استفاده نمی‌شوند.')}
      </Typography>

      {included.map((sheet) => {
        const key = `${sheet.fileId}:${sheet.sheetIndex}`;
        const entity = catalog.find((e) => e.entityType === sheet.entityType);
        const issues = sheetIssues(sheet, catalog);
        const usedFields = new Set(sheet.columns.filter((c) => c.field).map((c) => c.field));

        return (
          <Card key={key} variant="outlined">
            <CardContent>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }} justifyContent="space-between" sx={{ mb: 2 }}>
                <Typography fontWeight={700}>
                  <bdi>{sheet.fileName}</bdi> › <bdi>{sheet.sheetName}</bdi> — {t(ENTITY_TITLES[sheet.entityType])}
                </Typography>
                <Button size="small" startIcon={<DoneAllIcon />} onClick={() => replace(confirmAll(sheet))}>
                  {t('پذیرش همه‌ی پیشنهادها')}
                </Button>
              </Stack>

              {issues.missingRequired.length > 0 && (
                <Alert severity="error" sx={{ mb: 1 }}>
                  {t('فیلدهای الزامی بدون ستون: {{fields}}', { fields: issues.missingRequired.join(t('، ')) })}
                </Alert>
              )}
              {issues.unconfirmed.length > 0 && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                  {t('این نگاشت‌ها کم‌اطمینان‌اند و باید تأیید شوند: {{columns}}', { columns: issues.unconfirmed.join(t('، ')) })}
                </Alert>
              )}

              <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      {['عنوان ستون اکسل', 'مقادیر نمونه', 'فیلد سیستم', 'اطمینان', 'تبدیل', 'تأیید'].map((h) => (
                        <TableCell key={h} sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader', whiteSpace: 'nowrap' }}>
                          {t(h)}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sheet.columns.map((column) => {
                      const inspection = samplesOf(sheet, column.columnIndex);
                      const field = entity?.fields.find((f) => f.key === column.field);
                      const isDate = column.field && /Date$/.test(column.field);
                      const reason = REASON_LABELS[column.reason] ? t(REASON_LABELS[column.reason]) : column.reason;

                      return (
                        <TableRow key={column.columnIndex} sx={inspection?.isEmpty ? { opacity: 0.55 } : undefined}>
                          <TableCell sx={{ fontWeight: 600, minWidth: 140 }}>
                            <bdi>{column.header}</bdi>
                            {inspection && (
                              <Typography variant="caption" color="text.secondary" display="block">
                                {t(DETECTED_TYPE_LABELS[inspection.detectedType] ?? inspection.detectedType)}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell sx={{ maxWidth: 240 }}>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {(inspection?.samples ?? []).slice(0, 3).map((s) => (
                                <Chip key={s} size="small" label={<bdi>{s}</bdi>} sx={{ maxWidth: 120 }} />
                              ))}
                            </Box>
                          </TableCell>
                          <TableCell sx={{ minWidth: 200 }}>
                            <TextField
                              select
                              size="small"
                              fullWidth
                              value={column.field ?? ''}
                              onChange={(e) => replace(setColumnField(sheet, column.columnIndex, e.target.value))}
                            >
                              <MenuItem value="">
                                <em>{t('— نادیده گرفته شود —')}</em>
                              </MenuItem>
                              {entity?.fields.map((f) => (
                                <MenuItem key={f.key} value={f.key}>
                                  {f.title}
                                  {f.required ? ' *' : ''}
                                  {usedFields.has(f.key) && f.key !== column.field ? ` (${t('استفاده‌شده')})` : ''}
                                </MenuItem>
                              ))}
                            </TextField>
                            {field?.required && (
                              <Typography variant="caption" color="error.main">
                                {t('الزامی')}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            {column.field ? (
                              <Tooltip title={reason ?? ''}>
                                <Chip size="small" color={confidenceColor(column.confidence, threshold)} label={formatConfidence(column.confidence)} />
                              </Tooltip>
                            ) : (
                              '—'
                            )}
                          </TableCell>
                          <TableCell sx={{ minWidth: 150 }}>
                            {isDate ? (
                              <TextField
                                select
                                size="small"
                                fullWidth
                                value={column.transform ?? 'auto'}
                                onChange={(e) =>
                                  replace({
                                    ...sheet,
                                    columns: sheet.columns.map((c) => (c.columnIndex === column.columnIndex ? { ...c, transform: e.target.value } : c)),
                                  })
                                }
                              >
                                {TRANSFORMS.map((tr) => (
                                  <MenuItem key={tr.value} value={tr.value}>
                                    {t(tr.label)}
                                  </MenuItem>
                                ))}
                              </TextField>
                            ) : (
                              '—'
                            )}
                          </TableCell>
                          <TableCell>
                            {column.field && (
                              <Checkbox
                                checked={!!column.confirmed}
                                color={column.confirmed ? 'success' : 'warning'}
                                inputProps={{ 'aria-label': t('تأیید نگاشت') }}
                                onChange={(e) =>
                                  replace({
                                    ...sheet,
                                    columns: sheet.columns.map((c) => (c.columnIndex === column.columnIndex ? { ...c, confirmed: e.target.checked } : c)),
                                  })
                                }
                              />
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ mt: 2 }} alignItems={{ sm: 'center' }}>
                <TextField
                  size="small"
                  label={t('نام قالب نگاشت')}
                  value={templateNames[key] ?? ''}
                  inputProps={{ maxLength: 100 }}
                  onChange={(e) => setTemplateNames((prev) => ({ ...prev, [key]: e.target.value }))}
                  sx={{ minWidth: 240 }}
                />
                <Button
                  variant="outlined"
                  startIcon={<BookmarkAddOutlinedIcon />}
                  disabled={busy || !templateNames[key]?.trim() || issues.unconfirmed.length > 0}
                  onClick={() => onSaveTemplate(sheet, templateNames[key].trim())}
                >
                  {t('ذخیره به‌عنوان قالب')}
                </Button>
                <Typography variant="caption" color="text.secondary">
                  {t('دفعه‌ی بعد فایلی با همین ستون‌ها خودکار با این قالب نگاشت می‌شود.')}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        );
      })}
    </Stack>
  );
};

export default memo(MapColumnsStep);
