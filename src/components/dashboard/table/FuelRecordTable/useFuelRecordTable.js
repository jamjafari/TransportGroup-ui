import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import DashboardRepository from "../../../../repositories/dashboard/dashboard.repository";

import useDashboardWidget from "@/pages/dashboard/hooks/useDashboardWidget";
import useDashboardSearch from "@/pages/dashboard/hooks/useDashboardSearch";
import { formatJalaliDate, formatNumber, formatScaled, moneyUnit } from "@/utils";
import { useTranslatedColumns } from "../../../../hooks";
import { plateColumn } from "@/components/common/plate";

const useFuelRecordTable = () => {
  const { filters } = useDashboardSearch();
  const { t } = useTranslation();

  const widget = useDashboardWidget({
    title: "آخرین سوخت گیری",

    subtitle: "آخرین تراکنش های سوخت",

    fetcher: () => DashboardRepository.getFuelRecordsDashboard(filters),
  });

  const baseColumns = useMemo(
    () => [
      {
        field: "fuelDate",
        headerName: "تاریخ",
        flex: 1,
        renderCell: ({ value }) => (value ? formatJalaliDate(value) : "—"),
      },

      plateColumn({ field: "plateNumber", headerName: "خودرو", flex: 1 }),

      {
        field: "driverName",
        headerName: "راننده",
        flex: 1,
      },

      {
        field: "fuelAmount",
        headerName: "لیتر",
        flex: 1,
        align: "right",
      },
      {
        field: "unitPrice",
        headerName: "هزینه واحد",
        flex: 1,
        align: "right",
        renderCell: ({ value }) => formatNumber(value ?? 0),
      },

      {
        field: "totalPrice",
        // ✅ مبلغ با ضریب (مثلاً میلیون تومان)؛ عنوان همین‌جا ترجمه می‌شود چون واحد متغیر است
        headerName: t("مبلغ ({{unit}})", { unit: moneyUnit() }),
        flex: 1,
        align: "right",
        renderCell: ({ value }) => formatScaled(value ?? 0),
      },
    ],
    [t],
  );
  const columns = useTranslatedColumns(baseColumns);

  // console.log('fuel record:', columns);
  return {
    ...widget,

    columns,

    rows: widget.rows,
  };
};

export default useFuelRecordTable;
