import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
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
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { DETECTED_TYPE_LABELS } from '../constants';

// ✅ مرحله‌ی ۲: ساختار فایل‌ها — برگه‌ها، سطر عنوان (قابل تغییر)، ستون‌ها، نوع داده، نمونه‌ها، ستون‌های خالی
const InspectStep = ({ files, busy, onHeaderRowChange }) => {
  const { t } = useTranslation();

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        {t('ساختار هر برگه به‌طور خودکار بررسی شد. اگر سطر عنوان ستون‌ها درست تشخیص داده نشده، آن را تغییر دهید. فرمول‌ها و ماکروها اجرا نمی‌شوند.')}
      </Typography>

      {files.map((file) =>
        file.sheets.map((sheet) => (
          <Accordion key={`${file.id}:${sheet.index}`} defaultExpanded={file.sheets.length === 1} disableGutters variant="outlined">
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                <Typography fontWeight={700}>
                  <bdi>{file.fileName}</bdi> › <bdi>{sheet.name}</bdi>
                </Typography>
                {sheet.error ? (
                  <Chip size="small" color="error" label={t('قابل ورود نیست')} />
                ) : (
                  <>
                    <Chip size="small" label={t('{{count}} ردیف', { count: sheet.dataRowCount })} />
                    <Chip size="small" variant="outlined" label={t('{{count}} ستون', { count: sheet.columns.length })} />
                  </>
                )}
                {!sheet.visible && <Chip size="small" variant="outlined" label={t('برگه‌ی پنهان')} />}
              </Stack>
            </AccordionSummary>
            <AccordionDetails>
              {sheet.error && (
                <Alert severity="warning" sx={{ mb: 2 }}>
                  {sheet.error}
                </Alert>
              )}

              {sheet.headerRowCandidates.length > 0 && (
                <TextField
                  select
                  size="small"
                  label={t('سطر عنوان ستون‌ها')}
                  value={sheet.headerRow}
                  disabled={busy}
                  onChange={(e) => onHeaderRowChange(file.id, sheet.index, Number(e.target.value))}
                  sx={{ minWidth: 220, mb: 2 }}
                  helperText={sheet.headerRowFromUser ? t('انتخاب شما') : t('تشخیص خودکار')}
                >
                  {[...new Set([sheet.headerRow, ...sheet.headerRowCandidates])].sort((a, b) => a - b).map((row) => (
                    <MenuItem key={row} value={row}>
                      {t('سطر {{row}}', { row })}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              {sheet.columns.length > 0 && (
                <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1, maxHeight: 360 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        {['ستون', 'عنوان', 'نوع تشخیص‌داده‌شده', 'مقادیر نمونه', 'پر شده'].map((h) => (
                          <TableCell key={h} sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader', whiteSpace: 'nowrap' }}>
                            {t(h)}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {sheet.columns.map((column) => (
                        <TableRow key={column.index} sx={column.isEmpty ? { opacity: 0.55 } : undefined}>
                          <TableCell>{column.letter}</TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            <bdi>{column.header}</bdi>
                          </TableCell>
                          <TableCell>
                            <Chip size="small" variant="outlined" label={t(DETECTED_TYPE_LABELS[column.detectedType] ?? column.detectedType)} />
                          </TableCell>
                          <TableCell sx={{ maxWidth: 320 }}>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                              {column.samples.map((s) => (
                                <Chip key={s} size="small" label={<bdi>{s}</bdi>} sx={{ maxWidth: 150 }} />
                              ))}
                              {column.isEmpty && <Typography variant="caption">{t('ستون خالی')}</Typography>}
                            </Box>
                          </TableCell>
                          <TableCell>{column.filledCount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </AccordionDetails>
          </Accordion>
        )),
      )}
    </Stack>
  );
};

export default memo(InspectStep);
