import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { LargerTextScope } from '@/components/common/utility';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Button, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';

import { AppDataGrid } from '@/components';
import { useTranslatedColumns } from '@/hooks';
import { formatDateTime } from '@/utils/data/jalaliYear';

import { downloadErrorReport, getImportHistory } from '../api/importApi';
import { IMPORT_STATUS, IMPORT_TYPES } from '../constants/importTypes';

// ✅ سابقه‌ی ورود اطلاعات از اکسل (فقط سازمان جاری؛ فیلتر روی سرور)
const ImportHistoryPage = () => {
  const { t } = useTranslation();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [entityType, setEntityType] = useState('');

  useEffect(() => {
    let active = true;
    getImportHistory(entityType || undefined)
      .then((result) => active && setRows(result))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [entityType]);

  const changeEntityType = useCallback((value) => {
    setLoading(true);
    setError(null);
    setEntityType(value);
  }, []);

  const baseColumns = useMemo(
    () => [
      {
        field: 'createdAt',
        headerName: 'تاریخ',
        width: 150,
        renderCell: ({ row }) => formatDateTime(row.createdAt),
      },
      {
        field: 'entityType',
        headerName: 'نوع اطلاعات',
        width: 130,
        renderCell: ({ row }) => t(IMPORT_TYPES[row.entityType]?.title ?? '—'),
      },
      { field: 'fileName', headerName: 'نام فایل', width: 200 },
      {
        field: 'status',
        headerName: 'وضعیت',
        width: 120,
        renderCell: ({ row }) => {
          const status = IMPORT_STATUS[row.status];
          return status ? <Chip size="small" color={status.color} label={t(status.label)} /> : '—';
        },
      },
      { field: 'totalRows', headerName: 'کل ردیف‌ها', width: 90 },
      { field: 'importedRows', headerName: 'ثبت‌شده', width: 90 },
      { field: 'errorRows', headerName: 'دارای خطا', width: 90 },
      { field: 'createdByName', headerName: 'کاربر', width: 140 },
      {
        field: 'actions',
        headerName: 'عملیات',
        width: 160,
        renderCell: ({ row }) =>
          row.errorRows > 0 ? (
            <Button
              size="small"
              color="error"
              startIcon={<FileDownloadOutlinedIcon />}
              onClick={(event) => {
                event.stopPropagation();
                downloadErrorReport(row.id).catch((err) => setError(err.message));
              }}
            >
              {t('گزارش خطاها')}
            </Button>
          ) : null,
      },
    ],
    [t],
  );

  const columns = useTranslatedColumns(baseColumns);

  return (
    <LargerTextScope>
      <Box sx={{ py: 1 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          sx={{ mb: 2 }}
        >
          <Typography variant="h5" fontWeight={700}>
            {t('سابقه ورود اطلاعات')}
          </Typography>
          <TextField
            select
            size="small"
            label={t('نوع اطلاعات')}
            value={entityType}
            onChange={(event) => changeEntityType(event.target.value)}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">{t('همه')}</MenuItem>
            {Object.entries(IMPORT_TYPES).map(([value, type]) => (
              <MenuItem key={value} value={value}>
                {t(type.title)}
              </MenuItem>
            ))}
          </TextField>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <AppDataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pagination
          emptyTitle="هنوز اطلاعاتی از اکسل وارد نشده است"
        />
      </Box>
    </LargerTextScope>
  );
};

export default memo(ImportHistoryPage);
