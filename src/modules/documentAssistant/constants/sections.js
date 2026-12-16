// ✅ هر نوع سند به کدام بخش برنامه تعلق دارد، به کدام رکورد پیوست می‌شود و چطور رکورد پیشنهادی پیدا می‌شود.
//
// category همان مقادیر Attachment.Category است (برچسب‌ها مثل صفحه‌ی مدارک خودرو):
//   1 بیمه‌نامه، 2 معاینه فنی، 3 سند مالکیت، 4 کارت خودرو / گواهینامه، 5 عکس، 0 سایر

import { ATTACHMENT_OWNER_TYPE } from '@/constants/attachmentTypes';
import { getVehicles } from '@/modules/fleet/vehicles/api/vehicleApi';
import { getDrivers } from '@/modules/drivers/api/driverApi';
import { getExpenses } from '@/modules/expenses/api/expenseApi';
import { getServices } from '@/modules/services/api/serviceApi';
import { getFuelRecords } from '@/modules/fuelrecords/api/fuelRecordApi';
import { getInsurances } from '@/modules/insurances/api/insuranceApi';
import { getInspections } from '@/modules/fleet/inspections/api/inspectionApi';
import { getVendors } from '@/modules/vendors/api/vendorApi';
import { getTires } from '@/modules/Tires/api/tireApi';
import { getWaybills } from '@/modules/waybills/api/waybillApi';
import { formatDate } from '@/utils';

// مقایسه بدون فاصله، خط تیره و حروف کوچک/بزرگ: «12ب345-67» == «12 ب 345 67»
export const squash = (value) =>
  String(value ?? '')
    .replace(/[\s\-–‌]/g, '')
    .toUpperCase();

export const plateToString = (plate) =>
  plate ? `${plate.twoDigits}${plate.letter}${plate.threeDigits}-${plate.region}` : '';

const dateDistance = (value, target) =>
  value && target ? Math.abs(new Date(value) - target) : Number.MAX_SAFE_INTEGER;

const vehicleSection = (category) => ({
  key: 'vehicles',
  label: 'خودروها',
  ownerType: ATTACHMENT_OWNER_TYPE.VEHICLE,
  module: 'Vehicle',
  category,
  editPath: (id) => `/fleet/vehicles/edit/${id}`,
  load: getVehicles,
  recordLabel: (v) => [v.plateNumber, [v.brand, v.model].filter(Boolean).join(' ')].filter(Boolean).join(' — '),
  // پلاک، شماره‌ی شاسی، VIN یا شماره‌ی موتور
  match: (v, f) => {
    const plate = squash(f.plate);
    const ids = [f.chassisNumber, f.vin, f.engineNumber].filter(Boolean).map(squash);
    if (plate && squash(v.plateNumber) === plate) return 'پلاک';
    if (ids.some((id) => id === squash(v.chassisNumber))) return 'شماره شاسی';
    if (f.engineNumber && squash(v.engineNumber) === squash(f.engineNumber)) return 'شماره موتور';
    return null;
  },
});

const invoiceSection = ({ key, label, ownerType, module, editPath, load, dateField, recordLabel }) => ({
  key,
  label,
  ownerType,
  module,
  category: 0,
  editPath,
  load,
  recordLabel,
  match: (r, f) => (f.invoiceNumber && squash(r.invoiceNumber) === squash(f.invoiceNumber) ? 'شماره فاکتور' : null),
  // بدون شماره‌ی فاکتور مشترک: رکوردهای نزدیک به تاریخ فاکتور اول
  sort: (records, f) => {
    const target = f.invoiceDate ? new Date(f.invoiceDate) : null;
    return target ? [...records].sort((a, b) => dateDistance(a[dateField], target) - dateDistance(b[dateField], target)) : records;
  },
});

export const SECTIONS = {
  // بارنامه (افزونه‌ی سازمان؛ فقط وقتی سوپرادمین برای سازمان روشن کرده باشد)
  waybills: {
    key: 'waybills',
    label: 'بارنامه‌ها',
    ownerType: ATTACHMENT_OWNER_TYPE.WAYBILL,
    module: 'Waybill',
    feature: 'waybills',
    category: 6,
    editPath: (id) => `/waybills/edit/${id}`,
    load: getWaybills,
    recordLabel: (r) =>
      [r.waybillNumber, r.plateNumber, [r.origin, r.destination].filter(Boolean).join(' ← '), formatDate(r.issueDate)]
        .filter(Boolean)
        .join(' — '),
    match: (r, f) => (f.waybillNumber && squash(r.waybillNumber) === squash(f.waybillNumber) ? 'شماره بارنامه' : null),
  },
  // فاکتور خرید لاستیک ⇐ لاستیک جدید (مشخصات لاستیک در فاکتور نیست؛ کاربر وارد می‌کند)
  tires: {
    key: 'tires',
    label: 'لاستیک‌ها',
    ownerType: ATTACHMENT_OWNER_TYPE.TIRE,
    module: 'Tire',
    category: 0,
    editPath: (id) => `/tires/edit/${id}`,
    load: getTires,
    recordLabel: (r) => [r.brand, r.model, r.size, r.serialNumber].filter(Boolean).join(' — '),
    match: () => null,
  },
  // بیمه‌نامه و معاینه فنی: رکورد خودش (با خودروی مربوط)؛ دسترسی‌اش در برنامه Accident.* است
  insurances: {
    key: 'insurances',
    label: 'بیمه‌نامه‌ها',
    ownerType: ATTACHMENT_OWNER_TYPE.INSURANCE,
    module: 'Accident',
    category: 1,
    editPath: (id) => `/insurances/edit/${id}`,
    load: getInsurances,
    recordLabel: (r) =>
      [r.policyNumber, r.plateNumber, [formatDate(r.startDate), formatDate(r.endDate)].filter(Boolean).join(' – ')]
        .filter(Boolean)
        .join(' — '),
    match: (r, f) => (f.policyNumber && squash(r.policyNumber) === squash(f.policyNumber) ? 'شماره بیمه‌نامه' : null),
  },
  inspections: {
    key: 'inspections',
    label: 'معاینه فنی',
    ownerType: ATTACHMENT_OWNER_TYPE.INSPECTION,
    module: 'Accident',
    // صفحه‌ی معاینه فنی مقدار ۱ را «مستندات معاینه فنی» نشان می‌دهد
    category: 1,
    editPath: (id) => `/inspections/edit/${id}`,
    load: getInspections,
    recordLabel: (r) =>
      [r.certificateNumber, r.plateNumber, formatDate(r.inspectionDate)].filter(Boolean).join(' — '),
    match: (r, f) =>
      f.certificateNumber && squash(r.certificateNumber) === squash(f.certificateNumber) ? 'شماره گواهی' : null,
  },
  drivers: {
    key: 'drivers',
    label: 'رانندگان',
    ownerType: ATTACHMENT_OWNER_TYPE.DERIVER,
    module: 'Driver',
    category: 4,
    editPath: (id) => `/drivers/edit/${id}`,
    load: getDrivers,
    recordLabel: (d) => [d.fullName, d.nationalCode].filter(Boolean).join(' — '),
    match: (d, f) => {
      if (f.nationalId && squash(d.nationalCode) === squash(f.nationalId)) return 'کد ملی';
      if (f.licenseNumber && squash(d.licenseNumber) === squash(f.licenseNumber)) return 'شماره گواهینامه';
      return null;
    },
  },
  expenses: invoiceSection({
    key: 'expenses',
    label: 'هزینه‌ها',
    ownerType: ATTACHMENT_OWNER_TYPE.EXPENSE,
    module: 'Expense',
    editPath: (id) => `/expenses/edit/${id}`,
    load: getExpenses,
    dateField: 'expenseDate',
    recordLabel: (e) =>
      [e.invoiceNumber, e.expensTypeName, e.vehiclePlateNumber, formatDate(e.expenseDate)].filter(Boolean).join(' — '),
  }),
  services: invoiceSection({
    key: 'services',
    label: 'سرویس و تعمیرات',
    ownerType: ATTACHMENT_OWNER_TYPE.VEHICLE_SERVICE,
    module: 'VehicleService',
    editPath: (id) => `/services/edit/${id}`,
    load: getServices,
    dateField: 'serviceDate',
    recordLabel: (s) =>
      [s.invoiceNumber, s.plateNumber, s.servicType, s.vendorName, formatDate(s.serviceDate)].filter(Boolean).join(' — '),
  }),
  fuelRecords: invoiceSection({
    key: 'fuelRecords',
    label: 'سوخت‌گیری‌ها',
    ownerType: ATTACHMENT_OWNER_TYPE.FUEL_RECORD,
    module: 'FuelRecord',
    editPath: (id) => `/fuelrecords/edit/${id}`,
    load: getFuelRecords,
    dateField: 'fuelDate',
    recordLabel: (r) =>
      [r.invoiceNumber, r.plateNumber, r.fuelStationName, formatDate(r.fuelDate)].filter(Boolean).join(' — '),
  }),
};

// نوع سند ← بخش‌های ممکن (اولی پیشنهاد پیش‌فرض)
export const sectionsFor = (documentType, fields = {}) => {
  switch (documentType) {
    case 'driver_license':
      return [SECTIONS.drivers];
    // پیش‌فرض: رکورد بیمه‌نامه / معاینه فنی؛ پیوست فقط به مدارک خودرو هم ممکن است
    case 'insurance_policy':
      return [SECTIONS.insurances, vehicleSection(1)];
    case 'technical_inspection':
      return [SECTIONS.inspections, vehicleSection(2)];
    case 'vehicle_document':
      return [vehicleSection(3)];
    case 'vehicle_card':
      return [vehicleSection(4)];
    case 'waybill':
      return [SECTIONS.waybills];
    case 'invoice': {
      const order = { fuel: 'fuelRecords', service: 'services', tire: 'tires' }[fields.kind] ?? 'expenses';
      const all = [SECTIONS.expenses, SECTIONS.services, SECTIONS.tires, SECTIONS.fuelRecords];
      return [SECTIONS[order], ...all.filter((s) => s.key !== order)];
    }
    default:
      return [];
  }
};

// کاربر به پیوست‌کردن در این بخش دسترسی دارد؟ (همان قاعده‌ی سرور: Create یا Edit)
// بخش افزونه‌ای (بارنامه) فقط وقتی برای سازمان روشن است
export const canUseSection = (can, section, tenant) =>
  (section.feature !== 'waybills' || !!tenant?.waybillsEnabled) &&
  (can(`${section.module}.Create`) || can(`${section.module}.Edit`));

// همه‌ی بخش‌ها (برای تصمیم نمایش دکمه‌ی دستیار)
export const ALL_SECTION_MODULES = ['Vehicle', 'Driver', 'Expense', 'VehicleService', 'FuelRecord', 'Accident', 'Tire', 'Waybill'];

// ---------------------------------------------------------------- به‌روزرسانی مشخصات خودرو

// خودروی مربوط به سند (بیمه‌نامه، معاینه فنی) از روی پلاک / شاسی / VIN / شماره موتور
export const findVehicleFor = async (fields) => {
  const response = await getVehicles();
  const vehicles = response.success && Array.isArray(response.data) ? response.data : [];
  const section = vehicleSection(0);
  return vehicles.find((v) => section.match(v, fields)) ?? null;
};

// تامین‌کننده‌ی فاکتور از روی نام فروشنده (بدون فاصله و نیم‌فاصله؛ یکی شامل دیگری)
export const findVendorFor = async (seller) => {
  const name = squash(seller);
  if (!name) return null;
  const response = await getVendors();
  const vendors = response.success && Array.isArray(response.data) ? response.data : [];
  return (
    vendors.find((v) => squash(v.vendorName) === name) ??
    vendors.find((v) => {
      const vendor = squash(v.vendorName);
      return vendor.length >= 3 && (name.includes(vendor) || vendor.includes(name));
    }) ??
    null
  );
};

// FuelType در برنامه: 1 بنزین، 2 گازوئیل، 3 گاز/دوگانه‌سوز، 4 برقی
const FUEL_TYPE_BY_ASSISTANT = { gasoline: 1, diesel: 2, cng: 3, dual: 3, electric: 4 };

// فیلدهای دستیار ← فیلدهای خودرو (فقط برای کارت و سند خودرو)
export const VEHICLE_UPDATE_FIELDS = [
  { key: 'plate', vehicleField: 'plateNumber', label: 'پلاک' },
  { key: 'brand', vehicleField: 'brand', label: 'سیستم (برند)' },
  { key: 'model', vehicleField: 'model', label: 'تیپ (مدل)' },
  { key: 'productionYear', vehicleField: 'productionYear', label: 'سال ساخت' },
  { key: 'fuelType', vehicleField: 'fuelType', label: 'سوخت' },
  { key: 'engineNumber', vehicleField: 'engineNumber', label: 'شماره موتور' },
  { key: 'chassisNumber', vehicleField: 'chassisNumber', label: 'شماره شاسی' },
];

export const toVehicleValue = (key, value) => {
  if (value == null || value === '') return null;
  if (key === 'fuelType') return FUEL_TYPE_BY_ASSISTANT[value] ?? null;
  if (key === 'productionYear') {
    // خودرو سال ساخت را میلادی ذخیره می‌کند؛ سال سند ممکن است شمسی باشد (اول فروردین ⇐ سال + ۶۲۱)،
    // مستقل از تقویم فعال صفحه
    const year = Number(value);
    if (!Number.isInteger(year)) return null;
    return year < 1700 ? year + 621 : year;
  }
  return value;
};

export const VEHICLE_DOCUMENT_TYPES = ['vehicle_card', 'vehicle_document'];
