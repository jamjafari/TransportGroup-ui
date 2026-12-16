import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';

// ✅ دیالوگ فرم با ذخیره‌ی ناهمگام: خطای سرور داخل دیالوگ نمایش داده می‌شود و دیالوگ باز می‌ماند
const FormDialog = ({ open, title, onClose, onSubmit, submitLabel = 'ذخیره', disabled = false, maxWidth = 'sm', children }) => {
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const close = () => {
    if (saving) return;
    setError(null);
    onClose();
  };

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSubmit();
      setSaving(false);
      onClose();
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={close} maxWidth={maxWidth} fullWidth>
      <DialogTitle>{t(title)}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error.message}</Alert>}
          {children}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={close} disabled={saving}>
          {t('انصراف')}
        </Button>
        <Button variant="contained" onClick={submit} disabled={saving || disabled}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : undefined}>
          {t(submitLabel)}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FormDialog;
