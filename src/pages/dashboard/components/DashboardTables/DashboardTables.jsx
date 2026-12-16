import React, { memo } from "react";

import { LatestActivitiesTable } from "@/components";
import { VehicleTable } from "@/components";
import { DriverTable } from "@/components";
import { FuelRecordTable } from "@/components";
import { ExpenseTable } from "@/components";
import { MissionTable } from "@/components";
import { InsuranceTable } from "@/components";
import { ServiceReminderTable } from "@/components";
import TrafficFineTable from "@/components/dashboard/table/TrafficFineTable/TrafficFineTable";

import DashboardTabsCard from "../DashboardTabsCard/DashboardTabsCard";

// ✅ همه‌ی جداول داشبورد در یک کارت تب‌دار
const TABLE_TABS = [
  { value: "vehicles", label: "وضعیت خودروها", render: () => <VehicleTable /> },
  { value: "drivers", label: "وضعیت رانندگان", render: () => <DriverTable /> },
  { value: "missions", label: "آخرین ماموریت ها", render: () => <MissionTable /> },
  { value: "activities", label: "آخرین فعالیت‌ها", render: () => <LatestActivitiesTable /> },
  { value: "expenses", label: "آخرین هزینه ها", render: () => <ExpenseTable /> },
  { value: "fuel", label: "آخرین سوخت گیری", render: () => <FuelRecordTable /> },
  { value: "compliance", label: "یادآوری بیمه، معاینه فنی و گواهینامه", render: () => <InsuranceTable /> },
  { value: "services", label: "سرویس های دوره ای", render: () => <ServiceReminderTable /> },
  { value: "fines", label: "جرایم پرداخت‌نشده", render: () => <TrafficFineTable /> },
];

const DashboardTables = () => <DashboardTabsCard title="جداول" tabs={TABLE_TABS} />;

export default memo(DashboardTables);
