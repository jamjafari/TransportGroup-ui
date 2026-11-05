import { memo, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Chip, Stack } from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import PlayArrowOutlinedIcon from '@mui/icons-material/PlayArrowOutlined';

import { AppDataGrid } from '@/components';
import { useTranslatedColumns } from '@/hooks';
import { formatDateTime } from '@/utils/data/jalaliYear';

import { downloadErrorReport, getHistory } from '../api/excelAssistantApi';
import { SESSION_STATUS_META } from '../constants';
import { isClosed, providerLabel } from '../utils/assistant';


// ✅ سابقه‌ی جلسه‌های دستیار هوشمند (فقط سازمان جاری؛ فیلتر روی سرور)
const HistoryPanel = ({ onResume }) => {
  const { t } = useTranslation();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getHistory()
      .then((result) => active && setRows(result))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const baseColumns = useMemo(
    () => [
      { field: 'createdAt', headerName: 'تاریخ', width: 150, renderCell: ({ row }) => formatDateTime(row.createdAt) },
      { field: 'fileNames', headerName: 'فایل‌ها', width: 220, renderCell: ({ row }) => <bdi>{row.fileNames.join('، ')}</bdi> },
      {
        field: 'status',
        headerName: 'وضعیت',
        width: 130,
        renderCell: ({ row }) => {
          const meta = SESSION_STATUS_META[row.status];
          return meta ? <Chip size="small" color={meta.color} label={t(meta.label)} /> : '—';
        },
      },
      { field: 'aiProvider', headerName: 'منبع نگاشت', width: 150, renderCell: ({ row }) => providerLabel(t, row.aiProvider) },
      { field: 'total', headerName: 'کل رکوردها', width: 90, renderCell: ({ row }) => row.summary.totalRecords },
      { field: 'imported', headerName: 'ثبت‌شده', width: 90, renderCell: ({ row }) => row.summary.importedRecords },
      {
        field: 'problems',
        headerName: 'نامعتبر/تکراری',
        width: 110,
        renderCell: ({ row }) => `${row.summary.invalidRecords} / ${row.summary.duplicateRecords}`,
      },
      { field: 'createdByName', headerName: 'کاربر', width: 130 },
      {
        field: 'actions',
        headerName: 'عملیات',
        width: 220,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={1}>
            {!isClosed(row.status) && (
              <Button size="small" startIcon={<PlayArrowOutlinedIcon />} onClick={() => onResume(row.id)}>
                {t('ادامه')}
              </Button>
            )}
            {row.hasErrorReport && (
              <Button
                size="small"
                color="error"
                startIcon={<FileDownloadOutlinedIcon />}
                onClick={(e) => {
                  e.stopPropagation();
                  downloadErrorReport(row.id).catch((err) => setError(err.message));
                }}
              >
                {t('گزارش خطاها')}
              </Button>
            )}
          </Stack>
        ),
      },
    ],
    [t, onResume],
  );

  const columns = useTranslatedColumns(baseColumns);

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <AppDataGrid rows={rows} columns={columns} loading={loading} pagination emptyTitle="هنوز جلسه‌ای ثبت نشده است" />
    </>
  );
};

export default memo(HistoryPanel);
