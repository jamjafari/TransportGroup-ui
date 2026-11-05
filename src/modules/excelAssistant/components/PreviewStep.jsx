import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  LinearProgress,
  MenuItem,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import BlockIcon from '@mui/icons-material/Block';
import UndoIcon from '@mui/icons-material/Undo';

import { getPreview } from '../api/excelAssistantApi';
import { ROW_STATUS_META } from '../constants';
import SummaryChips from './SummaryChips';

const PAGE_SIZE = 50;

// پس‌زمینه‌ی کم‌رنگ برای خانه‌ی ویرایش‌شده توسط کاربر (سازگار با حالت تیره)
const editedTint = (theme) => (theme.vars ? `rgba(${theme.vars.palette.info.mainChannel} / 0.12)` : 'rgba(2, 136, 209, 0.12)');

// ✅ مرحله‌ی ۷: پیش‌نمایش ردیف‌ها با وضعیت و خطا؛ اصلاح مقدار یا کنار گذاشتن ردیف (فقط اقدام‌های امن)
const PreviewStep = ({ sessionId, sheets, busy, onEditRow, onSkipRow }) => {
  const { t } = useTranslation();
  const [sheetKey, setSheetKey] = useState(sheets[0]?.sheetKey ?? '');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // { row, field, value }
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!sheetKey) return undefined;
    let active = true;
    getPreview(sessionId, { sheetKey, status: status || undefined, page, pageSize: PAGE_SIZE })
      .then((result) => {
        if (!active) return;
        setData(result);
        setError(null);
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [sessionId, sheetKey, status, page, reload]);

  const refresh = useCallback(() => {
    setLoading(true);
    setReload((r) => r + 1);
  }, []);

  const changeFilter = (next) => {
    setLoading(true);
    setPage(0);
    next();
  };

  const saveEdit = async () => {
    await onEditRow({ sheetKey, row: editing.row, field: editing.field, value: editing.value });
    setEditing(null);
    refresh();
  };

  const toggleSkip = async (row, skip) => {
    await onSkipRow({ sheetKey, row, skip });
    refresh();
  };

  return (
    <Stack spacing={2}>
      <Tabs
        value={sheetKey}
        onChange={(_, value) => changeFilter(() => setSheetKey(value))}
        variant="scrollable"
        scrollButtons="auto"
      >
        {sheets.map((s) => (
          <Tab key={s.sheetKey} value={s.sheetKey} label={<bdi>{`${s.sheetName} — ${s.entityTitle}`}</bdi>} />
        ))}
      </Tabs>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
        <SummaryChips summary={data?.summary} />
        <Box sx={{ flexGrow: 1 }} />
        <TextField
          select
          size="small"
          label={t('وضعیت')}
          value={status}
          onChange={(e) => changeFilter(() => setStatus(e.target.value))}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value="">{t('همه')}</MenuItem>
          {Object.entries(ROW_STATUS_META).map(([value, meta]) => (
            <MenuItem key={value} value={value}>
              {t(meta.label)}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {data?.generalErrors?.map((e) => (
        <Alert key={e} severity="error">
          {e}
        </Alert>
      ))}
      {error && <Alert severity="error">{error}</Alert>}
      {(loading || busy) && <LinearProgress />}

      {data && (
        <TableContainer sx={{ maxHeight: 480, border: 1, borderColor: 'divider', borderRadius: 1 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader' }}>{t('ردیف')}</TableCell>
                <TableCell sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader' }}>{t('وضعیت')}</TableCell>
                {data.columns.map((c) => (
                  <TableCell key={c.key} sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader', whiteSpace: 'nowrap' }}>
                    {c.title}
                    {c.required ? ' *' : ''}
                  </TableCell>
                ))}
                <TableCell sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader', minWidth: 240 }}>{t('خطاها')}</TableCell>
                <TableCell sx={{ fontWeight: 700, bgcolor: 'surface.gridHeader' }}>{t('اقدام')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.rows.map((row) => {
                const meta = ROW_STATUS_META[row.status];
                const skipped = row.status === 'skipped';
                const errorFields = new Set(row.errors.map((e) => e.column));

                return (
                  <TableRow key={row.row} sx={skipped ? { opacity: 0.55 } : undefined}>
                    <TableCell>{row.row}</TableCell>
                    <TableCell>
                      <Chip size="small" color={meta?.color} label={t(meta?.label ?? row.status)} />
                    </TableCell>
                    {data.columns.map((c) => {
                      const edited = row.editedFields.includes(c.key);
                      return (
                        <TableCell
                          key={c.key}
                          onClick={() => !skipped && !busy && setEditing({ row: row.row, field: c.key, value: row.values[c.key] ?? '' })}
                          sx={{
                            whiteSpace: 'nowrap',
                            cursor: skipped ? 'default' : 'pointer',
                            ...(edited && { bgcolor: editedTint }),
                            ...(errorFields.has(c.key) && { color: 'error.main', fontWeight: 700, outline: '1px solid', outlineColor: 'error.main', outlineOffset: -1 }),
                          }}
                        >
                          <bdi>{row.values[c.key] ?? '—'}</bdi>
                          {edited && (
                            <Tooltip title={t('ویرایش‌شده توسط شما')}>
                              <EditOutlinedIcon sx={{ fontSize: 14, marginInlineStart: '4px', verticalAlign: 'middle' }} />
                            </Tooltip>
                          )}
                        </TableCell>
                      );
                    })}
                    <TableCell>
                      {row.errors.map((e) => (
                        <Typography key={`${e.column}-${e.message}`} variant="caption" display="block" color="error.main">
                          {e.message}
                        </Typography>
                      ))}
                    </TableCell>
                    <TableCell>
                      {skipped ? (
                        <Tooltip title={t('بازگرداندن ردیف')}>
                          <span>
                            <IconButton size="small" onClick={() => toggleSkip(row.row, false)} disabled={busy}>
                              <UndoIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      ) : (
                        <Tooltip title={t('کنار گذاشتن این ردیف (وارد نمی‌شود)')}>
                          <span>
                            <IconButton size="small" onClick={() => toggleSkip(row.row, true)} disabled={busy}>
                              <BlockIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {data.rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={data.columns.length + 4} align="center">
                    {t('ردیفی برای نمایش وجود ندارد.')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {data && data.totalFilteredRows > PAGE_SIZE && (
        <TablePagination
          component="div"
          count={data.totalFilteredRows}
          page={page}
          rowsPerPage={PAGE_SIZE}
          rowsPerPageOptions={[PAGE_SIZE]}
          onPageChange={(_, next) => changeFilter(() => setPage(next))}
        />
      )}

      <Dialog open={!!editing} onClose={() => setEditing(null)} fullWidth maxWidth="xs">
        <DialogTitle>{t('اصلاح مقدار')}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('ردیف {{row}} — {{field}}', {
              row: editing?.row,
              field: data?.columns.find((c) => c.key === editing?.field)?.title,
            })}
          </Typography>
          <TextField
            autoFocus
            fullWidth
            value={editing?.value ?? ''}
            onChange={(e) => setEditing((prev) => ({ ...prev, value: e.target.value }))}
            inputProps={{ maxLength: 1000 }}
            helperText={t('مقدار جدید دوباره روی سرور بررسی می‌شود.')}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>{t('انصراف')}</Button>
          <Button variant="contained" onClick={saveEdit} disabled={busy}>
            {t('ذخیره')}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default memo(PreviewStep);
