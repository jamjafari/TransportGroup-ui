// ✅ همان مقادیر enum سرور (Domain/Enums/MissionStatus.cs)
export const MISSION_STATUS = {
  PLANNED: 1,
  RUNNING: 2,
  COMPLETED: 3,
  CANCELLED: 4,
  PENDING: 5,
};

export const missionStatusOptions = [
  { value: 1, label: 'برنامه ریزی شده' },
  { value: 2, label: 'در حال انجام' },
  { value: 4, label: 'لغو شده' },
  { value: 3, label: 'به پایان رسیده' },
  { value: 5, label: 'در انتظار' },
];

// کلید StatusChip (رنگ و آیکن) برای هر وضعیت مأموریت
export const missionStatusChipKey = {
  1: 'Planned',
  2: 'Running',
  3: 'Completed',
  4: 'Cancelled',
  5: 'Pending',
};

export const missionStatusLabel = (value) =>
  missionStatusOptions.find((option) => option.value === value)?.label ?? '—';

// وضعیت‌هایی که مأموریت هنوز «باز» است (نوار بالا و داشبورد اپراتور)
export const OPEN_MISSION_STATUSES = [MISSION_STATUS.RUNNING, MISSION_STATUS.PLANNED, MISSION_STATUS.PENDING];
