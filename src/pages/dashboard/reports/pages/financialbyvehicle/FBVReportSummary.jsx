import { Paper, Stack, Typography } from "@mui/material";

import { DashboardGrid, DashboardColumn } from "@/components";
import { useTranslation } from "react-i18next";
import { formatMoney } from "@/utils";

const FBVReportSummary = ({ summary = {} }) => {
  const { t } = useTranslation();
  const items = [
    {
      title: "کل هزینه ها",
      // ✅ مبالغ با ضریب و واحد (مثلاً «۱٫۲۵ میلیون تومان»)
      value: formatMoney(summary.totalCost ?? 0),
    },

    {
      title: "هزینه های سوخت",
      value: formatMoney(summary.totalFuelCost ?? 0),
    },

    {
      title: "هزینه های کل سرویس ها",
      value: formatMoney(summary.totalExpenseCost ?? 0),
    },

    {
      title: "تعداد تراکنش ها",
      value: summary.transactionCount ?? 0,
    },
  ];
  return (
    <DashboardGrid>
      {items.map((item) => (
        <DashboardColumn key={item.title} md={2.4}>
          <Paper
            sx={{
              p: 2,
              borderRadius: 2,
            }}
          >
            <Stack spacing={1}>
              <Typography variant="statLabel" color="text.secondary">{t(item.title)}</Typography>

              <Typography variant="statValue">
                {item.value}
              </Typography>
            </Stack>
          </Paper>
        </DashboardColumn>
      ))}
    </DashboardGrid>
  );
};

export default FBVReportSummary;
