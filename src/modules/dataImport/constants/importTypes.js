// ✅ هم‌شماره با enum ImportEntityType در بک‌اند
export const IMPORT_ENTITY = {
  VEHICLE: 1,
  DRIVER: 2,
  FUEL_CARD: 3,
  VENDOR: 4,
  EXPENSE_TYPE: 5,
  LOCATION: 6,
  EXPENSE: 7,
  VEHICLE_ASSIGNMENT: 8,
  FUEL_RECORD: 9,
  VEHICLE_SERVICE: 10,
  TIRE: 11,
  INSURANCE: 12,
  TECHNICAL_INSPECTION: 13,
  TIRE_ASSIGNMENT: 14,
  MISSION: 15,
  ACCIDENT: 16,
};

// title: کلید ترجمه | createPermission: علاوه بر Import.Execute لازم است
export const IMPORT_TYPES = {
  [IMPORT_ENTITY.VEHICLE]: { title: 'خودروها', createPermission: 'Vehicle.Create' },
  [IMPORT_ENTITY.DRIVER]: { title: 'رانندگان', createPermission: 'Driver.Create' },
  [IMPORT_ENTITY.FUEL_CARD]: { title: 'کارت‌های سوخت', createPermission: 'FuelCard.Create' },
  [IMPORT_ENTITY.VENDOR]: { title: 'تامین‌کنندگان', createPermission: 'Vendor.Create' },
  [IMPORT_ENTITY.EXPENSE_TYPE]: { title: 'انواع هزینه', createPermission: 'ExpenseType.Create' },
  [IMPORT_ENTITY.LOCATION]: { title: 'شعب و مکان‌ها', createPermission: 'Location.Create' },
  [IMPORT_ENTITY.EXPENSE]: { title: 'هزینه‌ها', createPermission: 'Expense.Create' },
  [IMPORT_ENTITY.VEHICLE_ASSIGNMENT]: { title: 'تخصیص خودرو به راننده', createPermission: 'VehicleAssignment.Create' },
  [IMPORT_ENTITY.FUEL_RECORD]: { title: 'سوخت‌گیری‌ها', createPermission: 'FuelRecord.Create' },
  [IMPORT_ENTITY.VEHICLE_SERVICE]: { title: 'سرویس‌ها و تعمیرات', createPermission: 'VehicleService.Create' },
  [IMPORT_ENTITY.TIRE]: { title: 'تایرها', createPermission: 'Tire.Create' },
  [IMPORT_ENTITY.INSURANCE]: { title: 'بیمه‌نامه‌ها', createPermission: 'Accident.Create' },
  [IMPORT_ENTITY.TECHNICAL_INSPECTION]: { title: 'معاینه‌های فنی', createPermission: 'Accident.Create' },
  [IMPORT_ENTITY.TIRE_ASSIGNMENT]: { title: 'تخصیص تایر', createPermission: 'Tire.Create' },
  [IMPORT_ENTITY.MISSION]: { title: 'مأموریت‌ها', createPermission: 'Mission.Create' },
  [IMPORT_ENTITY.ACCIDENT]: { title: 'تصادفات', createPermission: 'Accident.Create' },
};

// هم‌شماره با enum ImportBatchStatus در بک‌اند
export const IMPORT_STATUS = {
  1: { label: 'در انتظار تأیید', color: 'warning' },
  2: { label: 'ثبت شده', color: 'success' },
  3: { label: 'ناموفق', color: 'error' },
  4: { label: 'لغو شده', color: 'default' },
};

export const IMPORT_PERMISSION = 'Import.Execute';

export const MAX_IMPORT_FILE_MB = 5;
