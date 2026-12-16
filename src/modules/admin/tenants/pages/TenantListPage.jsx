import React, { memo, useCallback, useEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";
import { Alert, Box } from "@mui/material";
import {
  AppDataGrid,
  AppButton,
  ConfirmDialog,
  StatusChip,
} from "@/components";

import useTenant from "../hooks/useTenant";
import AddTenantAdminDialog from "../components/AddTenantAdminDialog";

import { useTranslatedColumns } from "@/hooks";
import { useTranslation } from "react-i18next";
import i18n from '@/i18n';
import { COMMERCIAL_ENABLED } from '@/config/features';
const TenantListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { tenants, loading, getTenants, deleteTenant, startTrial } = useTenant();

  // ✅ شروع دوره‌ی آزمایشی: پیام موفقیت/خطا بالای جدول
  const [trialTarget, setTrialTarget] = useState(null);
  const [trialBusy, setTrialBusy] = useState(false);
  const [trialMessage, setTrialMessage] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [adminTarget, setAdminTarget] = useState(null);

  useEffect(() => {
    getTenants();
  }, [getTenants]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    await deleteTenant(deleteTarget.id);
    setDeleteTarget(null);
    getTenants();
  }, [deleteTarget, deleteTenant, getTenants]);

  const handleTrialConfirm = useCallback(async () => {
    if (!trialTarget) return;
    setTrialBusy(true);
    setTrialMessage(null);
    try {
      const info = await startTrial(trialTarget.id);
      setTrialMessage({
        severity: "success",
        text: t('دوره‌ی آزمایشی برای «{{name}}» شروع شد؛ تا {{date}} فعال است.', {
          name: trialTarget.name,
          date: new Intl.DateTimeFormat(t('fa-IR') === 'fa-IR' ? 'fa-IR' : 'en-GB').format(new Date(info.trialEndsAt)),
        }),
      });
      setTrialTarget(null);
      getTenants();
    } catch (err) {
      setTrialMessage({ severity: "error", text: err?.message || t('شروع دوره‌ی آزمایشی انجام نشد.') });
      setTrialTarget(null);
    } finally {
      setTrialBusy(false);
    }
  }, [trialTarget, startTrial, getTenants, t]);

  const baseColumns = useMemo(
    () => [
      { field: "name", headerName: "نام سازمان", width: 200 },
      {
        field: "nameEn",
        headerName: "نام انگلیسی سازمان",
        width: 200,
        renderCell: ({ value }) => value || "—",
      },
      { field: "slug", headerName: "Slug", width: 130 },
      { field: "subscriptionPlan", headerName: "پلن", width: 110 },
      {
        field: "currentVehicleCount",
        headerName: "خودرو",
        width: 100,
        renderCell: ({ row }) =>
          `${row.currentVehicleCount} / ${row.maxVehicles ?? "∞"}`,
      },
      {
        field: "currentUserCount",
        headerName: "کاربر",
        width: 100,
        renderCell: ({ row }) =>
          `${row.currentUserCount} / ${row.maxUsers ?? "∞"}`,
      },
      {
        field: "isActive",
        headerName: "وضعیت",
        width: 110,
        renderCell: ({ row }) => (
          <StatusChip status={row.isActive ? "Active" : "Inactive"} />
        ),
      },
      {
        field: "actions",
        headerName: "عملیات",
        width: 320,
        renderCell: ({ row }) => (
          <>
            {COMMERCIAL_ENABLED && (
              <AppButton
                size="small"
                color="warning"
                onClick={(e) => {
                  e.stopPropagation();
                  setTrialTarget(row);
                }}
                labelKey="دوره آزمایشی"
              />
            )}

            <AppButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/admin/tenants/edit/${row.id}`);
              }}
              labelKey="ویرایش"
            />

            <AppButton
              size="small"
              color="error"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTarget(row);
              }}
              labelKey="حذف"
            />
          </>
        ),
      },
    ],
    [navigate],
  );

  // ✅ عنوان ستون‌ها ترجمه می‌شود (متن فارسی خودش کلید ترجمه است)
  const columns = useTranslatedColumns(baseColumns);

  return (
    <>
      <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
        <AppButton onClick={() => navigate("/admin/tenants/create")}>
          {i18n.t('افزودن سازمان')}
        </AppButton>

        <AppButton
          variant="outlined"
          onClick={() => navigate("/admin/tenants/admins")}
        >
          {i18n.t('مشاهده‌ی ادمین‌های سازمان‌ها')}
        </AppButton>
      </Box>

      {trialMessage && (
        <Alert severity={trialMessage.severity} sx={{ mb: 2 }} onClose={() => setTrialMessage(null)}>
          {trialMessage.text}
        </Alert>
      )}

      <AppDataGrid
        rows={tenants}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/admin/tenants/edit/${row.id}`)}
        emptyTitle="سازمانی ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف سازمان"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('سازمان'),
          name: deleteTarget?.name,
        })}
        confirmText="حذف"
        cancelText="انصراف"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={!!trialTarget}
        title="شروع دوره آزمایشی"
        message={t('برای «{{name}}» دوره‌ی آزمایشی یک‌ماهه با فعالیت محدود شروع شود؟ پس از پایان دوره، اطلاعات فقط خواندنی می‌شود.', {
          name: trialTarget?.name,
        })}
        confirmText={trialBusy ? 'در حال شروع…' : 'شروع'}
        cancelText="انصراف"
        severity="info"
        onConfirm={handleTrialConfirm}
        onCancel={() => setTrialTarget(null)}
      />

      <AddTenantAdminDialog
        open={!!adminTarget}
        tenant={adminTarget}
        onClose={() => setAdminTarget(null)}
      />
    </>
  );
};

export default memo(TenantListPage);
