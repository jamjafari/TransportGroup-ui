import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import DashboardRepository from "../../../../repositories/dashboard/dashboard.repository";

import useDashboardWidget from "@/pages/dashboard/hooks/useDashboardWidget";
import useDashboardSearch from "@/pages/dashboard/hooks/useDashboardSearch";
import { useTranslatedColumns } from "../../../../hooks";
import { formatScaled, moneyUnit } from '@/utils';
import { plateColumn } from "@/components/common/plate";
const useVehicleTable = () => {
  const { filters } = useDashboardSearch();
  const { t } = useTranslation();

  const widget = useDashboardWidget({
    title: "وضعیت خودروها",
    subtitle: "کارکرد، ماموریت و هزینه هر خودرو",
    fetcher: () => DashboardRepository.getVehiclesDashboard(filters),
  });

  const baseColumns = useMemo(
    () => [
      plateColumn({ field: "plateNumber", headerName: "پلاک", flex: 1 }),
      {
        field: "currentKM",
        headerName: "کیلومتر جاری",
        flex: 1,
        align: "right",
      },
      {
        field: "missionCount",
        headerName: "تعداد ماموریت",
        flex: 1,
        align: "right",
      },
      {
        field: "fuelPer100Km",
        headerName: "مصرف سوخت (لیتر در ۱۰۰ کیلومتر)",
        flex: 1,
        align: "right",
        renderCell: ({ value }) => (value != null ? value.toFixed(2) : "—"),
      },
      {
        field: "serviceCount",
        headerName: "تعداد سرویس",
        flex: 1,
        align: "right",
      },
      {
        field: "totalCost",
        // ✅ مبلغ با ضریب (مثلاً میلیون تومان)؛ عنوان همین‌جا ترجمه می‌شود چون واحد متغیر است
        headerName: t("هزینه کل ({{unit}})", { unit: moneyUnit() }),
        flex: 1,
        align: "right",
        renderCell: ({ value }) => formatScaled(value ?? 0),
      },
      {
        field: "status",
        headerName: "وضعیت",
        flex: 1,
        align: "right",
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

export default useVehicleTable;
