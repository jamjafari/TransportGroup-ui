import React, { memo, useCallback, useEffect, useMemo, useState } from "react";

import {
  AppDataGrid,
  AppButton,
  ConfirmDialog,
  StatusChip,
} from "@/components";

import useTenant from "../hooks/useTenant";
import ResetPasswordDialog from "@/modules/admin/users/components/ResetPasswordDialog";

import { useTranslatedColumns } from "@/hooks";
import { useTranslation } from "react-i18next";
import i18n from "@/i18n";
const TenantAdminsPage = () => {
  const { t } = useTranslation();
  const { admins, loading, getTenantAdmins, setAdminStatus, deleteAdmin } =
    useTenant();

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);

  useEffect(() => {
    getTenantAdmins();
  }, [getTenantAdmins]);

  const handleToggleActive = useCallback(
    async (row) => {
      await setAdminStatus(row.id, !row.isActive);
      getTenantAdmins();
    },
    [setAdminStatus, getTenantAdmins],
  );

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    await deleteAdmin(deleteTarget.id);
    setDeleteTarget(null);
    getTenantAdmins();
  }, [deleteTarget, deleteAdmin, getTenantAdmins]);

  const baseColumns = useMemo(
    () => [
      { field: "tenantName", headerName: "سازمان", width: 200 },
      { field: "userName", headerName: "نام کاربری", width: 150 },
      { field: "fullName", headerName: "نام و نام‌خانوادگی", width: 180 },
      {
        field: "isActive",
        headerName: "وضعیت",
        width: 110,
        renderCell: ({ row }) => (
          <StatusChip status={row.isActive ? "Active" : "Inactive"} />
        ),
      },
      {
        field: "isLocked",
        headerName: "قفل",
        width: 100,
        renderCell: ({ row }) => (
          <StatusChip status={row.isLocked ? "error" : "Active"} />
        ),
      },
      {
        field: "actions",
        headerName: "عملیات",
        width: 340,
        renderCell: ({ row }) => (
          <>
            <AppButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                handleToggleActive(row);
              }}
            >
              {i18n.t(row.isActive ? "غیرفعال کردن" : "فعال کردن")}
            </AppButton>

            <AppButton
              size="small"
              color="warning"
              onClick={(e) => {
                e.stopPropagation();
                setResetTarget(row);
              }}
              labelKey="ریست رمز"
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
    [handleToggleActive],
  );

  // ✅ عنوان ستون‌ها ترجمه می‌شود (متن فارسی خودش کلید ترجمه است)
  const columns = useTranslatedColumns(baseColumns);

  return (
    <>
      <AppDataGrid
        rows={admins}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        emptyTitle="هیچ ادمینی برای سازمان‌ها ساخته نشده است"
      />

      <ResetPasswordDialog
        open={!!resetTarget}
        user={{ id: resetTarget?.id, userName: resetTarget?.userName }}
        onClose={() => setResetTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف ادمین"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('ادمین'),
          name: deleteTarget?.userName,
        })}
        confirmText="حذف"
        cancelText="انصراف"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
};

export default memo(TenantAdminsPage);
