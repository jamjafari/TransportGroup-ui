import { memo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert, Stack, Typography } from "@mui/material";

import { AppTextField, AppButton, AppCard } from "@/components";

import * as driverApi from "../api/driverApi";
import toApiError from '@/services/apiError';
import i18n from '@/i18n';
import { toLatinDigits, validateDriverAccount } from '../validation/driverAccount';

const DriverUserAccountSection = ({ driverId, hasUserAccount }) => {
  const { t } = useTranslation();
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    const found = validateDriverAccount({ userName, password });
    setFieldErrors(found);
    setSuccess(false);
    if (Object.keys(found).length) {
      setError(t("حساب ساخته نشد؛ مورد مشخص‌شده زیر فیلد را اصلاح کنید."));
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const response = await driverApi.createUserForDriver(driverId, {
        userName,
        password,
      });

      if (!response.success) {
        throw toApiError(response, "خطا در ساخت حساب کاربری");
      }

      setSuccess(true);
      setUserName("");
      setPassword("");
    } catch (err) {
      // پیام سرور (مثلاً «این نام کاربری قبلاً استفاده شده است») زیر همان فیلد هم نشان داده می‌شود
      const server = err.fieldErrors ?? {};
      const taken = /نام کاربری|username/i.test(err.message) && !server.password;
      setFieldErrors({
        userName: server.userName ?? (taken ? err.message : undefined),
        password: server.password,
      });
      setError(err.errors?.length > 1 ? err.errors.join(' ') : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (hasUserAccount) {
    return (
      <AppCard sx={{ p: 4 }}>
        <Typography variant="subtitle1" fontWeight={700} mb={1}>
          {i18n.t('حساب کاربری موبایل')}
        </Typography>
        <Alert severity="success">
          {i18n.t('این راننده از قبل حساب کاربری برای ورود از موبایل دارد.')}
        </Alert>
      </AppCard>
    );
  }

  return (
    <AppCard sx={{ p: 4 }}>
      <Typography variant="subtitle1" fontWeight={700} mb={2}>
        {i18n.t('ساخت حساب کاربری موبایل برای راننده')}
      </Typography>

      <Typography variant="body1" color="text.secondary" mb={2}>
        {i18n.t('با ساخت این حساب، راننده می‌تواند از طریق موبایل خودش وارد سیستم شده و موقعیت مأموریت‌های خود را ثبت کند.')}
      </Typography>

      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        {success && (
          <Alert severity="success">{i18n.t('حساب کاربری با موفقیت ساخته شد.')}</Alert>
        )}

        <AppTextField
          fullWidth
          label="نام کاربری"
          value={userName}
          error={!!fieldErrors.userName}
          helperText={fieldErrors.userName || "حروف و رقم انگلیسی، مثلاً reza.mohammadi"}
          inputProps={{ dir: "ltr", autoComplete: "off" }}
          onChange={(e) => { setUserName(toLatinDigits(e.target.value.trim())); setFieldErrors((f) => ({ ...f, userName: undefined })); }}
        />

        <AppTextField
          fullWidth
          type="password"
          label="رمز عبور اولیه"
          value={password}
          error={!!fieldErrors.password}
          helperText={fieldErrors.password || "حداقل ۶ کاراکتر با حروف، رقم و علامت انگلیسی. راننده در اولین ورود باید آن را به رمزی با حداقل ۸ کاراکتر شامل حرف، رقم و علامت تغییر دهد."}
          inputProps={{ dir: "ltr", autoComplete: "new-password" }}
          onChange={(e) => { setPassword(toLatinDigits(e.target.value)); setFieldErrors((f) => ({ ...f, password: undefined })); }}
        />

        <AppButton
          loading={submitting}
          onClick={handleSubmit}
          sx={{ alignSelf: "flex-start" }}
          labelKey="ساخت حساب کاربری"
        ></AppButton>
      </Stack>
    </AppCard>
  );
};

export default memo(DriverUserAccountSection);
