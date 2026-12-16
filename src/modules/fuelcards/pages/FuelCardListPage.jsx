import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate } from "react-router-dom";

import { AppDataGrid } from "@/components";
import { AppButton, ConfirmDialog, StatusChip } from "@/components";
import { useTranslatedColumns } from "../../../hooks";
import useFuelCard from "../hooks/useFuelCard";
import { gregorianYearToJalali, formatJalaliDate } from "@/utils";
import { useTranslation } from "react-i18next";
import { plateColumn } from "@/components/common/plate";
const FuelCardListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { fuelCards, loading, getFuelCards, deleteFuelCard } = useFuelCard();

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    getFuelCards();
  }, [getFuelCards]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;

    await deleteFuelCard(deleteTarget.id);
    setDeleteTarget(null);
    getFuelCards();
  }, [deleteTarget, deleteFuelCard, getFuelCards]);

  const baseColumns = useMemo(
    () => [
      {
        field: "cardNumber",
        headerName: "شماره کارت سوخت",
        width: 130,
      },
      plateColumn({ field: "plateNumber", headerName: "پلاک خودرو", width: 160 }),

      {
        field: "expireDate",
        headerName: "تاریخ اعتبار",
        width: 130,
        renderCell: ({ row }) => formatJalaliDate(row.expireDate),
      },

      {
        field: "actions",
        headerName: "عملیات",
        width: 140,
        renderCell: ({ row }) => (
          <>
            <AppButton
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/fuelCards/edit/${row.id}`);
              }}
              labelKey="ویرایش"
            />

            <AppButton
              size="small"
              color="error"
              onClick={(event) => {
                event.stopPropagation();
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
  const columns = useTranslatedColumns(baseColumns);

  return (
    <>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
        <AppButton
          onClick={() => navigate("/fuelCards/create")}
          labelKey="افزودن کارت سوخت"
        />
        <ImportExcelButton entityType={IMPORT_ENTITY.FUEL_CARD} onImported={() => getFuelCards()} />
      </Stack>

      <AppDataGrid
        rows={fuelCards}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/fuelCards/edit/${row.id}`)}
        emptyTitle="کارت سوختی ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف کارت سوخت"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('کارت سوخت'),
          name: deleteTarget?.cardNumber,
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

export default memo(FuelCardListPage);
