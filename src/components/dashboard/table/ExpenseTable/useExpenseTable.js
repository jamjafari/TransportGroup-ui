import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import DashboardRepository from "../../../../repositories/dashboard/dashboard.repository";

import useDashboardWidget from "@/pages/dashboard/hooks/useDashboardWidget";
import useDashboardSearch from "@/pages/dashboard/hooks/useDashboardSearch";
import { formatJalaliDate, formatScaled, moneyUnit } from "@/utils";
import { useTranslatedColumns } from "../../../../hooks";
import { plateColumn } from "@/components/common/plate";
const useExpenseTable = () => {
  const { filters } = useDashboardSearch();
  const { t } = useTranslation();

  const widget = useDashboardWidget({
    title: "آخرین هزینه ها",

    subtitle: "آخرین هزینه های ثبت شده",

    fetcher: () => DashboardRepository.getExpenseDashboard(filters),
  });

  const baseColumns = useMemo(
    () => [
      {
        field: "expenseDate",
        headerName: "تاریخ",
        flex: 1,
        renderCell: ({ value }) => (value ? formatJalaliDate(value) : "—"),
      },

      {
        field: "expenseType",
        headerName: "نوع هزینه",
        flex: 1,
      },

      {
        ...plateColumn({ field: "vehicleName" }),
        headerName: "خودرو",
        flex: 1,
      },

      {
        field: "vendorName",
        headerName: "تامین کننده",
        flex: 1,
      },

      {
        field: "amount",
        // ✅ مبلغ با ضریب (مثلاً میلیون تومان)؛ عنوان همین‌جا ترجمه می‌شود چون واحد متغیر است
        headerName: t("مبلغ ({{unit}})", { unit: moneyUnit() }),
        flex: 1,
        renderCell: ({ value }) => formatScaled(value ?? 0),
      },
    ],
    [t],
  );
  const columns = useTranslatedColumns(baseColumns);
  return {
    ...widget,

    columns,

    rows: widget.rows,
  };
};

export default useExpenseTable;
