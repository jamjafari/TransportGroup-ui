import { createElement, useMemo, useCallback } from "react";

import DashboardRepository from "../../../../repositories/dashboard/dashboard.repository";
import { StatusChip } from "@/components";
import useDashboardWidget from "@/pages/dashboard/hooks/useDashboardWidget";
import { formatJalaliDate } from "@/utils";
import { insuranceTypeOptions } from "@/modules";
import { useTranslatedColumns } from "../../../../hooks";
import { plateColumn } from "@/components/common/plate";
import i18n from "@/i18n";

const LICENSE_TYPE = "گواهینامه";
const INSURANCE_TYPE = "بیمه";

// بیمه، معاینه‌ی فنی و گواهینامه شناسه‌ی جداگانه دارند ⇒ شناسه‌ی ردیف = نوع + شناسه
const withRowId = (rows) =>
  (rows ?? []).map((row) => ({ ...row, sourceId: row.id, id: `${row.type}-${row.id}` }));

const remainingText = (days) =>
  days < 0
    ? i18n.t("{{days}} روز گذشته", { days: Math.abs(days) })
    : i18n.t("{{days}} روز مانده", { days });

const useComplianceAlertsTable = () => {
  const widget = useDashboardWidget({
    title: "یادآوری بیمه، معاینه فنی و گواهینامه",
    subtitle: "موارد نزدیک به انقضا و منقضی‌شده",
    fetcher: async () => withRowId(await DashboardRepository.getComplianceAlerts()),
  });
  const insuranceLabel = useCallback(
    (row) =>
      row.type === INSURANCE_TYPE
        ? insuranceTypeOptions.find((option) => option.value === row.insuranceType)?.label ?? "—"
        : "—",
    [],
  );
  const baseColumns = useMemo(
    () => [
      {
        field: "type",
        headerName: "نوع",
        flex: 1,
        renderCell: ({ value }) => i18n.t(value),
      },
      {
        field: "insuranceType",
        headerName: "نوع بیمه",
        flex: 1,
        renderCell: ({ row }) => i18n.t(insuranceLabel(row)),
      },
      {
        ...plateColumn({ field: "plateNumber", headerName: "خودرو", flex: 1 }),
        renderCell: (params) =>
          params.row.plateNumber
            ? plateColumn({ field: "plateNumber" }).renderCell(params)
            : "—",
      },
      {
        field: "driverName",
        headerName: "راننده",
        flex: 1,
        renderCell: ({ row }) => (row.type === LICENSE_TYPE ? row.driverName : "—"),
      },
      {
        field: "expiryDate",
        headerName: "تاریخ انقضا",
        flex: 1,
        renderCell: ({ value }) => formatJalaliDate(value),
      },
      {
        field: "remainingDays",
        headerName: "روز مانده",
        flex: 1,
        renderCell: ({ value }) => remainingText(value),
      },
      {
        field: "status",
        headerName: "وضعیت",
        flex: 1,
        renderCell: ({ value }) => createElement(StatusChip, { status: value }),
      },
    ],
    [insuranceLabel],
  );
  const columns = useTranslatedColumns(baseColumns);

  return {
    ...widget,
    columns,
    rows: widget.rows,
  };
};

export default useComplianceAlertsTable;
