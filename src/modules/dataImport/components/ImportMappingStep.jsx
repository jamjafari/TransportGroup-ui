import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  FormControl,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import { checkMapping } from '../utils/importPreview';

const NOT_MAPPED = '';

// ✅ مرحله‌ی ۲: نگاشت ستون‌های فایل کاربر به فیلدهای سیستم
const ImportMappingStep = ({ columns, fileHeaders, mapping, onChange }) => {
  const { t } = useTranslation();
  const check = useMemo(() => checkMapping(columns, mapping), [columns, mapping]);

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        {t('برای هر فیلد سیستم، ستون متناظر در فایل خود را انتخاب کنید. ستون‌هایی که با عنوان قالب یکسان بودند خودکار انتخاب شده‌اند.')}
      </Typography>

      {check.missingRequired.length > 0 && (
        <Alert severity="warning">
          {t('ستون‌های الزامی زیر هنوز انتخاب نشده‌اند: {{columns}}', {
            columns: columns
              .filter((column) => check.missingRequired.includes(column.key))
              .map((column) => column.title)
              .join(t('، ')),
          })}
        </Alert>
      )}

      {check.duplicateHeaders.length > 0 && (
        <Alert severity="error">
          {t('هر ستون فایل فقط یک بار قابل انتخاب است: {{columns}}', {
            columns: check.duplicateHeaders.join(t('، ')),
          })}
        </Alert>
      )}

      <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: 'surface.gridHeader' }}>
              <TableCell sx={{ fontWeight: 700 }}>{t('فیلد سیستم')}</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>{t('ستون فایل شما')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {columns.map((column) => {
              const value = mapping[column.key] ?? NOT_MAPPED;
              const invalid =
                (column.required && !value) || check.duplicateHeaders.includes(value);

              return (
                <TableRow key={column.key}>
                  <TableCell sx={{ minWidth: 160 }}>
                    <Typography variant="body2" fontWeight={600}>
                      {column.title}
                      {column.required && (
                        <Box component="span" sx={{ color: 'error.main' }}>
                          {' *'}
                        </Box>
                      )}
                    </Typography>
                    {column.hint && (
                      <Typography variant="caption" color="text.secondary">
                        {column.hint}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ minWidth: 200 }}>
                    <FormControl size="small" fullWidth error={invalid}>
                      <Select
                        value={value}
                        displayEmpty
                        onChange={(event) =>
                          onChange({ ...mapping, [column.key]: event.target.value || null })
                        }
                      >
                        <MenuItem value={NOT_MAPPED}>
                          <em>{t('— انتخاب نشده —')}</em>
                        </MenuItem>
                        {fileHeaders.map((header) => (
                          <MenuItem key={header} value={header}>
                            {header}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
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

export default memo(ImportMappingStep);
