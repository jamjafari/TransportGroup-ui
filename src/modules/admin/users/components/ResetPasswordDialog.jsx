import React, { memo, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert, Stack, Typography } from "@mui/material";

import AppDialog from "@/components/common/dialogs/AppDialog";
import { AppTextField, AppSwitch, AppButton } from "@/components";

import * as userApi from "../api/userApi";
import toApiError from "@/services/apiError";

// ✅ مستقل از UserProvider: همین دیالوگ در صفحه‌ی ادمین‌های سازمان‌ها هم استفاده می‌شود
const resetPassword = async (payload) => {
  const response = await userApi.resetPassword(payload);
  if (!response.success) {
    throw toApiError(response, "خطا در ارتباط با سرور");
  }
  return response.data;
};

// ✅ بازنشانی رمز: پیش‌فرض «ساخت رمز موقت و ارسال پیامک» به موبایل کاربر (یا موبایل سازمان).
// اگر پیامک نرود (بدون موبایل یا درگاه غیرفعال) رمز موقت یک‌بار به مدیر نشان داده می‌شود.
const ResetPasswordDialog = ({ open, user, onClose }) => {
  const { t } = useTranslation();

  const [generate, setGenerate] = useState(true);
  const [notifyBySms, setNotifyBySms] = useState(true);
  const [newPassword, setNewPassword] = useState("");
  const [mustChangePassword, setMustChangePassword] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!open) return;
    setGenerate(true);
    setNotifyBySms(true);
    setNewPassword("");
    setMustChangePassword(true);
    setError("");
    setResult(null);
  }, [open, user?.id]);

  const handleSubmit = async () => {
    if (!generate && newPassword.length < 8) {
      setError(t("رمز عبور باید حداقل ۸ نویسه باشد"));
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const data = await resetPassword({
        id: user.id,
        newPassword: generate ? "" : newPassword,
        mustChangePassword,
        notifyBySms,
      });
      setResult(data ?? {});
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resultAlert = result && (() => {
    if (result.smsSent) {
      return {
        severity: "success",
        text: result.generated
          ? t('رمز موقت به {{phone}} پیامک شد؛ کاربر در اولین ورود باید آن را تغییر دهد.', { phone: result.maskedPhone ?? '—' })
          : t('بازنشانی رمز انجام شد و اطلاع‌رسانی به {{phone}} پیامک شد.', { phone: result.maskedPhone ?? '—' }),
      };
    }
    if (result.temporaryPassword) {
      return {
        severity: "warning",
        text: t('پیامک ارسال نشد (موبایلی ثبت نشده یا درگاه پیامک غیرفعال است). رمز موقت را خودتان به کاربر برسانید.'),
      };
    }
    return {
      severity: "warning",
      text: t('رمز ثبت شد اما پیامک ارسال نشد (موبایلی ثبت نشده یا درگاه پیامک غیرفعال است).'),
    };
  })();

  return (
    <AppDialog
      open={open}
      title={t('ریست رمز عبور — {{name}}', { name: user?.userName || "" })}
      onClose={onClose}
      maxWidth="xs"
      actions={
        <Stack direction="row" spacing={2}>
          {result ? (
            <AppButton variant="contained" onClick={onClose} labelKey="بستن" />
          ) : (
            <>
              <AppButton variant="outlined" onClick={onClose} labelKey="انصراف" />
              <AppButton loading={submitting} onClick={handleSubmit} labelKey="ثبت" />
            </>
          )}
        </Stack>
      }
    >
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}

        {result ? (
          <>
            {resultAlert && <Alert severity={resultAlert.severity}>{resultAlert.text}</Alert>}
            {result.temporaryPassword && (
              <>
                <AppTextField
                  fullWidth
                  label={t('رمز موقت (فقط همین یک‌بار نمایش داده می‌شود)')}
                  value={result.temporaryPassword}
                  disabled
                  slotProps={{ htmlInput: { dir: "ltr" } }}
                />
                <Typography variant="caption" color="text.secondary">
                  {t('کاربر در اولین ورود باید این رمز را تغییر دهد.')}
                </Typography>
              </>
            )}
          </>
        ) : (
          <>
            <AppSwitch
              label={t('ساخت رمز موقت و ارسال با پیامک')}
              checked={generate}
              onChange={(e) => setGenerate(e.target.checked)}
            />

            {!generate && (
              <AppTextField
                fullWidth
                type="password"
                label={t('رمز عبور جدید')}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                helperText={t('دست‌کم ۸ نویسه')}
              />
            )}

            <AppSwitch
              label={t('ارسال پیامک به موبایل کاربر (یا موبایل سازمان)')}
              checked={notifyBySms}
              onChange={(e) => setNotifyBySms(e.target.checked)}
            />

            <AppSwitch
              label={t('کاربر موظف به تغییر رمز در ورود بعدی باشد')}
              checked={mustChangePassword}
              onChange={(e) => setMustChangePassword(e.target.checked)}
            />
          </>
        )}
      </Stack>
    </AppDialog>
  );
};

export default memo(ResetPasswordDialog);
