import { memo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  FormControlLabel,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';

import { MAX_FILES, MAX_FILE_MB } from '../constants';
import { validateFiles } from '../utils/assistant';

// ✅ مرحله‌ی ۱: بارگذاری یک یا چند فایل اکسل مرتبط (کشیدن و رها کردن)
const UploadFilesStep = ({ files, busy, onUpload, onRemove, cloudAllowed, useCloud, onUseCloudChange, sessionStarted }) => {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState(null);

  const handleFiles = (list) => {
    const picked = Array.from(list ?? []);
    const problem = validateFiles(picked, files.length);
    setLocalError(problem);
    if (!problem) onUpload(picked);
  };

  return (
    <Stack spacing={2.5}>
      <Alert severity="info" variant="outlined">
        {t('یک یا چند فایل اکسل مرتبط را بارگذاری کنید (مثلاً خودروها، رانندگان و تخصیص‌ها). ساختار فایل‌ها لازم نیست با قالب خاصی یکی باشد؛ دستیار ستون‌ها را تشخیص می‌دهد و پیش از ذخیره همه‌چیز را به شما نشان می‌دهد.')}
      </Alert>

      {cloudAllowed ? (
        <Box>
          <FormControlLabel
            control={<Switch checked={useCloud} onChange={(e) => onUseCloudChange(e.target.checked)} disabled={sessionStarted} />}
            label={t('استفاده از هوش مصنوعی ابری برای پیشنهاد نگاشت')}
          />
          <Typography variant="caption" color="text.secondary" display="block">
            {t('فقط عنوان ستون‌ها و حداکثر ۵ مقدار نمونه از هر ستون فرستاده می‌شود، نه کل فایل. خاموش = فقط تطبیق محلی؛ در این حالت هیچ داده‌ای از سرور خارج نمی‌شود.')}
          </Typography>
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {t('پیشنهاد نگاشت با تطبیق محلی انجام می‌شود و هیچ داده‌ای از سرور خارج نمی‌شود.')}
        </Typography>
      )}

      <Box
        role="button"
        tabIndex={0}
        aria-label={t('انتخاب فایل‌های اکسل')}
        onClick={() => !busy && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !busy) inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (!busy) handleFiles(e.dataTransfer.files);
        }}
        sx={{
          border: '2px dashed',
          borderColor: dragOver ? 'primary.main' : 'divider',
          bgcolor: dragOver ? 'action.hover' : 'background.default',
          borderRadius: 2,
          p: { xs: 3, sm: 5 },
          textAlign: 'center',
          cursor: busy ? 'default' : 'pointer',
          '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' },
        }}
      >
        <CloudUploadOutlinedIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        <Typography fontWeight={700}>{t('فایل‌های اکسل را اینجا رها کنید یا برای انتخاب کلیک کنید')}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {t('فقط ‎.xlsx‎ (بدون ماکرو) — حداکثر {{count}} فایل، هر کدام {{size}} مگابایت', { count: MAX_FILES, size: MAX_FILE_MB })}
        </Typography>
        <input
          ref={inputRef}
          type="file"
          hidden
          multiple
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </Box>

      {busy && (
        <Box>
          <Typography variant="body2" sx={{ mb: 1 }}>{t('در حال بارگذاری و بررسی فایل‌ها...')}</Typography>
          <LinearProgress />
        </Box>
      )}

      {localError && <Alert severity="error">{t(localError)}</Alert>}

      {files.length > 0 && (
        <List dense sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
          {files.map((file) => (
            <ListItem
              key={file.id}
              secondaryAction={
                <Tooltip title={t('حذف فایل')}>
                  <span>
                    <IconButton edge="end" aria-label={t('حذف فایل')} onClick={() => onRemove(file.id)} disabled={busy}>
                      <DeleteOutlineIcon />
                    </IconButton>
                  </span>
                </Tooltip>
              }
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <TableChartOutlinedIcon color="success" />
              </ListItemIcon>
              <ListItemText
                primary={<bdi>{file.fileName}</bdi>}
                secondary={t('{{sheets}} برگه — {{size}} کیلوبایت', {
                  sheets: file.sheets.length,
                  size: Math.max(1, Math.round(file.sizeBytes / 1024)),
                })}
              />
            </ListItem>
          ))}
        </List>
      )}
    </Stack>
  );
};

export default memo(UploadFilesStep);
