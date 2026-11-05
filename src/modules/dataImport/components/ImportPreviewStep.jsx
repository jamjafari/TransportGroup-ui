import { memo, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';

import { filterPreviewRows, rowErrorsByColumn } from '../utils/importPreview';

const ROWS_PER_PAGE = 50;

// پس‌زمینه‌ی کم‌رنگ خطا؛ با CSS variables تم (حالت تیره هم درست است)
const errorTint = (theme) =>
  theme.vars
    ? `rgba(${theme.vars.palette.error.mainChannel} / 0.10)`
    : 'rgba(211, 47, 47, 0.10)';

// ✅ مرحله‌ی ۳: پیش‌نمایش همه‌ی ردیف‌ها با خطاهای هر خانه
const ImportPreviewStep = ({ preview, onDownloadErrors, errorReportLoading }) => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState(preview.errorRows > 0 ? 'errors' : 'all');
  const [page, setPage] = useState(0);

  const rows = useMemo(() => filterPreviewRows(preview.rows, filter), [preview.rows, filter]);
  const pageRows = rows.slice(page * ROWS_PER_PAGE, (page + 1) * ROWS_PER_PAGE);
  const hasErrors = preview.errorRows > 0 || preview.generalErrors.length > 0;

  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
        <Chip label={t('کل ردیف‌ها: {{count}}', { count: preview.totalRows })} />
        <Chip color="success" variant="outlined" label={t('ردیف‌های معتبر: {{count}}', { count: preview.validRows })} />
        <Chip
          color={preview.errorRows > 0 ? 'error' : 'default'}
          variant="outlined"
          label={t('ردیف‌های دارای خطا: {{count}}', { count: preview.errorRows })}
        />
        <Box sx={{ flexGrow: 1 }} />
        {hasErrors && (
          <Button
            size="small"
            variant="outlined"
            color="error"
            startIcon={<FileDownloadOutlinedIcon />}
            onClick={onDownloadErrors}
            disabled={errorReportLoading}
          >
            {t('دریافت گزارش خطاها')}
          </Button>
        )}
      </Stack>

      {preview.generalErrors.length > 0 && (
        <Alert severity="error">
          <Box component="ul" sx={{ m: 0, ps: 2 }}>
            {preview.generalErrors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </Box>
        </Alert>
      )}

      {preview.canCommit ? (
        <Alert severity="success">
          {t('همه‌ی {{count}} ردیف معتبرند و آماده‌ی ذخیره هستند.', { count: preview.validRows })}
        </Alert>
      ) : (
        preview.errorRows > 0 && (
          <Alert severity="warning">
            {t('تا وقتی خطاها برطرف نشوند هیچ ردیفی ذخیره نمی‌شود. فایل را اصلاح و دوباره بارگذاری کنید.')}
          </Alert>
        )
      )}

      <ToggleButtonGroup
        size="small"
        exclusive
        value={filter}
        onChange={(_, value) => {
          if (value) {
            setFilter(value);
            setPage(0);
          }
        }}
      >
        <ToggleButton value="all">{t('همه')}</ToggleButton>
        <ToggleButton value="errors">{t('دارای خطا')}</ToggleButton>
        <ToggleButton value="valid">{t('معتبر')}</ToggleButton>
      </ToggleButtonGroup>

      <TableContainer sx={{ maxHeight: 420, border: 1, borderColor: 'divider', borderRadius: 1 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader' }}>{t('ردیف')}</TableCell>
              {preview.columns.map((column) => (
                <TableCell key={column.key} sx={{ fontWeight: 700, whiteSpace: 'nowrap', bgcolor: 'surface.gridHeader' }}>
                  {column.title}
                </TableCell>
              ))}
              <TableCell sx={{ fontWeight: 700, minWidth: 240, bgcolor: 'surface.gridHeader' }}>{t('خطاها')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pageRows.map((row) => {
              const cellErrors = rowErrorsByColumn(row);
              const invalid = row.errors.length > 0;

              return (
                <TableRow key={row.row} sx={invalid ? { bgcolor: errorTint } : undefined}>
                  <TableCell>{row.row}</TableCell>
                  {preview.columns.map((column) => {
                    const message = cellErrors[column.key];
                    const cell = (
                      <TableCell
                        key={column.key}
                        sx={{
                          whiteSpace: 'nowrap',
                          ...(message && {
                            color: 'error.main',
                            fontWeight: 700,
                            outline: '1px solid',
                            outlineColor: 'error.main',
                            outlineOffset: -1,
                          }),
                        }}
                      >
                        {row.values[column.key] ?? '—'}
                      </TableCell>
                    );
                    return message ? (
                      <Tooltip key={column.key} title={message} arrow>
                        {cell}
                      </Tooltip>
                    ) : (
                      cell
                    );
                  })}
                  <TableCell>
                    {invalid ? (
                      row.errors.map((error) => (
                        <Typography key={`${error.column}-${error.message}`} variant="caption" display="block" color="error.main">
                          {error.message}
                        </Typography>
                      ))
                    ) : (
                      <Typography variant="caption" color="success.main">
                        {t('معتبر')}
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {pageRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={preview.columns.length + 2} align="center">
                  {t('ردیفی برای نمایش وجود ندارد.')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {rows.length > ROWS_PER_PAGE && (
        <TablePagination
          component="div"
          count={rows.length}
          page={page}
          rowsPerPage={ROWS_PER_PAGE}
          rowsPerPageOptions={[ROWS_PER_PAGE]}
          onPageChange={(_, nextPage) => setPage(nextPage)}
        />
      )}
    </Stack>
  );
};

export default memo(ImportPreviewStep);
