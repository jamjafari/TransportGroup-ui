import { memo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';

import { MAX_IMPORT_FILE_MB } from '../constants/importTypes';
import { validateImportFile } from '../utils/importPreview';

// ✅ مرحله‌ی ۱: دریافت قالب و بارگذاری فایل (کشیدن و رها کردن یا انتخاب)
const ImportUploadStep = ({ typeTitle, uploading, error, onUpload, onDownloadTemplate, templateLoading }) => {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState(null);

  const handleFile = (file) => {
    const validationError = validateImportFile(file);
    setLocalError(validationError);
    if (!validationError) onUpload(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragOver(false);
    if (!uploading) handleFile(event.dataTransfer.files?.[0]);
  };

  const shownError = localError ? t(localError) : error;

  return (
    <Stack spacing={2.5}>
      <Alert severity="info" variant="outlined">
        {t('ابتدا قالب اکسل {{type}} را دریافت کنید، اطلاعات را در برگه‌ی «داده‌ها» وارد کنید و فایل را اینجا بارگذاری کنید. پیش از ذخیره، همه‌ی ردیف‌ها بررسی و به شما نمایش داده می‌شوند.', { type: t(typeTitle) })}
      </Alert>

      <Box>
        <Button
          variant="outlined"
          startIcon={<FileDownloadOutlinedIcon />}
          onClick={onDownloadTemplate}
          disabled={templateLoading}
        >
          {t('دریافت قالب اکسل')}
        </Button>
      </Box>

      <Box
        role="button"
        tabIndex={0}
        aria-label={t('انتخاب فایل اکسل')}
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(event) => {
          if ((event.key === 'Enter' || event.key === ' ') && !uploading) inputRef.current?.click();
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        sx={{
          border: '2px dashed',
          borderColor: dragOver ? 'primary.main' : 'divider',
          bgcolor: dragOver ? 'action.hover' : 'background.default',
          borderRadius: 2,
          p: { xs: 3, sm: 5 },
          textAlign: 'center',
          cursor: uploading ? 'default' : 'pointer',
          transition: 'border-color 0.2s, background-color 0.2s',
          '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
        }}
      >
        <CloudUploadOutlinedIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        <Typography fontWeight={700}>
          {t('فایل اکسل را اینجا رها کنید یا برای انتخاب کلیک کنید')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {t('فقط ‎.xlsx‎ — حداکثر {{size}} مگابایت و ۲۰۰۰ ردیف', { size: MAX_IMPORT_FILE_MB })}
        </Typography>
        <input
          ref={inputRef}
          type="file"
          hidden
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(event) => {
            handleFile(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </Box>

      {uploading && (
        <Box>
          <Typography variant="body2" sx={{ mb: 1 }}>
            {t('در حال بارگذاری و بررسی فایل...')}
          </Typography>
          <LinearProgress />
        </Box>
      )}

      {shownError && <Alert severity="error">{shownError}</Alert>}
    </Stack>
  );
};

export default memo(ImportUploadStep);
