import { memo, useCallback, useState } from 'react';
import { LargerTextScope } from '@/components/common/utility';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Step,
  StepLabel,
  Stepper,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';

import { ConfirmDialog } from '@/components';

import {
  cancelImport,
  commitImport,
  downloadErrorReport,
  downloadTemplate,
  previewImport,
  remapImport,
} from '../api/importApi';
import { IMPORT_TYPES } from '../constants/importTypes';
import { checkMapping, needsMapping } from '../utils/importPreview';
import ImportUploadStep from './ImportUploadStep';
import ImportMappingStep from './ImportMappingStep';
import ImportPreviewStep from './ImportPreviewStep';

const STEPS = ['بارگذاری فایل', 'نگاشت ستون‌ها', 'پیش‌نمایش و بررسی', 'نتیجه'];
const UPLOAD = 0;
const MAPPING = 1;
const PREVIEW = 2;
const RESULT = 3;

const INITIAL = {
  step: UPLOAD,
  preview: null,
  mapping: {},
  busy: false,
  error: null,
  importedRows: 0,
};

// ✅ ورود اطلاعات از اکسل: بارگذاری ⇐ نگاشت ستون‌ها ⇐ پیش‌نمایش ⇐ تأیید ⇐ نتیجه
const ImportWizardDialog = ({ open, entityType, onClose, onImported }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('sm'));

  const [state, setState] = useState(INITIAL);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const patch = useCallback((changes) => setState((prev) => ({ ...prev, ...changes })), []);
  const type = IMPORT_TYPES[entityType];

  const showPreview = useCallback(
    (preview) =>
      patch({
        preview,
        mapping: preview.mapping ?? {},
        step: needsMapping(preview) ? MAPPING : PREVIEW,
        busy: false,
        error: null,
      }),
    [patch],
  );

  const handleUpload = async (file) => {
    patch({ busy: true, error: null });
    try {
      showPreview(await previewImport(entityType, file));
    } catch (error) {
      patch({ busy: false, error: error.message });
    }
  };

  const handleRemap = async () => {
    patch({ busy: true, error: null });
    try {
      showPreview(await remapImport(state.preview.batchId, state.mapping));
    } catch (error) {
      patch({ busy: false, error: error.message });
    }
  };

  const handleCommit = async () => {
    setConfirmOpen(false);
    patch({ busy: true, error: null });
    try {
      const result = await commitImport(state.preview.batchId);
      patch({ busy: false, step: RESULT, importedRows: result.importedRows });
      onImported?.(result);
    } catch (error) {
      // اگر داده‌ها از زمان پیش‌نمایش تغییر کرده باشند، پیش‌نمایش تازه برمی‌گردد
      patch({
        busy: false,
        error: error.message,
        ...(error.preview && { preview: error.preview, step: PREVIEW }),
      });
    }
  };

  const download = async (action) => {
    setDownloading(true);
    try {
      await action();
    } catch (error) {
      patch({ error: error.message });
    } finally {
      setDownloading(false);
    }
  };

  const handleClose = () => {
    if (state.busy) return;
    // فایلِ بررسی‌شده‌ی ثبت‌نشده روی سرور پاک شود (خطای احتمالی مهم نیست)
    if (state.preview && state.step !== RESULT) cancelImport(state.preview.batchId).catch(() => {});
    setState(INITIAL);
    onClose?.();
  };

  const restart = () => {
    if (state.preview && state.step !== RESULT) cancelImport(state.preview.batchId).catch(() => {});
    setState(INITIAL);
  };

  const mappingValid = state.preview ? checkMapping(state.preview.columns, state.mapping).isValid : false;

  const renderActions = () => {
    switch (state.step) {
      case MAPPING:
        return (
          <>
            <Button onClick={restart} disabled={state.busy}>
              {t('بارگذاری فایل دیگر')}
            </Button>
            <Button variant="contained" onClick={handleRemap} disabled={state.busy || !mappingValid}>
              {state.busy ? <CircularProgress size={22} color="inherit" /> : t('بررسی اطلاعات')}
            </Button>
          </>
        );
      case PREVIEW:
        return (
          <>
            <Button onClick={restart} disabled={state.busy}>
              {t('بارگذاری فایل دیگر')}
            </Button>
            <Button onClick={() => patch({ step: MAPPING, error: null })} disabled={state.busy}>
              {t('نگاشت ستون‌ها')}
            </Button>
            <Button
              variant="contained"
              color="success"
              onClick={() => setConfirmOpen(true)}
              disabled={state.busy || !state.preview?.canCommit}
            >
              {state.busy ? <CircularProgress size={22} color="inherit" /> : t('تأیید و ذخیره')}
            </Button>
          </>
        );
      case RESULT:
        return (
          <>
            <Button onClick={restart}>{t('ورود فایل دیگر')}</Button>
            <Button variant="contained" onClick={handleClose}>
              {t('بستن')}
            </Button>
          </>
        );
      default:
        return (
          <Button onClick={handleClose} disabled={state.busy}>
            {t('انصراف')}
          </Button>
        );
    }
  };

  return (
    <LargerTextScope>
      <>
        <Dialog
          open={open}
          onClose={handleClose}
          fullWidth
          fullScreen={compact}
          maxWidth={state.step === PREVIEW ? 'lg' : 'md'}
        >
          <DialogTitle>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" fontWeight={600}>
                {t('ورود {{type}} از اکسل', { type: t(type?.title ?? '') })}
              </Typography>
              <IconButton onClick={handleClose} aria-label={t('بستن')} disabled={state.busy}>
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>

          <DialogContent dividers>
            <Stepper activeStep={state.step} alternativeLabel={!compact} sx={{ mb: 3 }}>
              {STEPS.map((label, index) => (
                <Step key={label} completed={state.step > index || state.step === RESULT}>
                  <StepLabel>{compact && index !== state.step ? '' : t(label)}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {state.step === UPLOAD && (
              <ImportUploadStep
                typeTitle={type?.title}
                uploading={state.busy}
                error={state.error}
                onUpload={handleUpload}
                templateLoading={downloading}
                onDownloadTemplate={() =>
                  download(() => downloadTemplate(entityType, `${t(type?.title ?? '')} - ${t('قالب')}.xlsx`))
                }
              />
            )}

            {state.step !== UPLOAD && state.error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {state.error}
              </Alert>
            )}

            {state.step === MAPPING && state.preview && (
              <ImportMappingStep
                columns={state.preview.columns}
                fileHeaders={state.preview.fileHeaders}
                mapping={state.mapping}
                onChange={(mapping) => patch({ mapping })}
              />
            )}

            {state.step === PREVIEW && state.preview && (
              <ImportPreviewStep
                key={state.preview.batchId + ':' + state.preview.errorRows}
                preview={state.preview}
                errorReportLoading={downloading}
                onDownloadErrors={() => download(() => downloadErrorReport(state.preview.batchId))}
              />
            )}

            {state.step === RESULT && (
              <Box textAlign="center" py={4}>
                <CheckCircleOutlineIcon sx={{ fontSize: 64, color: 'success.main' }} />
                <Typography variant="h6" fontWeight={700} sx={{ mt: 1 }}>
                  {t('{{count}} ردیف با موفقیت ثبت شد.', { count: state.importedRows })}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {t('سابقه‌ی این ورود اطلاعات در صفحه‌ی «سابقه ورود اطلاعات» قابل مشاهده است.')}
                </Typography>
              </Box>
            )}
          </DialogContent>

          <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>{renderActions()}</DialogActions>
        </Dialog>

        <ConfirmDialog
          open={confirmOpen}
          title="تأیید ورود اطلاعات"
          message={t('{{count}} رکورد {{type}} در یک مرحله ذخیره می‌شود. ادامه می‌دهید؟', {
            count: state.preview?.validRows ?? 0,
            type: t(type?.title ?? ''),
          })}
          confirmText="تأیید و ذخیره"
          cancelText="انصراف"
          severity="info"
          onConfirm={handleCommit}
          onCancel={() => setConfirmOpen(false)}
        />
      </>
    </LargerTextScope>
  );
};

export default memo(ImportWizardDialog);
