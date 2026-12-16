import { missionStatusOptions } from '@/modules/missions/constants/missionStatus';
import { fuelTypeOptions } from '@/modules/fuelrecords/constants/fuelRecordStatusChipKey';
import { insuranceTypeOptions, statusTypeOptions } from '@/modules/insurances/constants/insuranceStatus';
import { INSPECTION_RESULT_OPTIONS } from '@/modules/fleet/inspections/constants';

import { COST, DESCRIPTION, DRIVER, INVOICE, ODOMETER, STATUS, VEHICLE, VENDOR, withAliases } from './common';

// ✅ شرح خانه‌های شش فرم پرکاربرد برای «ورود با گفتگو».
// options: نام فهرست (همان کلید prop «options» که فرم می‌دهد) یا آرایه‌ی ثابت { value, label, aliases }.

const missionStatuses = withAliases(missionStatusOptions, {
  1: ['برنامه ریزی', 'planned'],
  2: ['در حال انجام', 'انجام', 'in progress', 'ongoing'],
  3: ['پایان', 'تمام شده', 'انجام شده', 'completed', 'finished', 'done'],
  4: ['لغو', 'کنسل', 'cancelled', 'canceled'],
  5: ['انتظار', 'pending', 'waiting'],
});

const fuelTypes = withAliases(fuelTypeOptions, {
  1: ['بنزین', 'gasoline', 'petrol'],
  2: ['گازوئیل', 'گازوییل', 'دیزل', 'diesel'],
  3: ['سی ان جی', 'گاز', 'cng'],
  4: ['برق', 'شارژ', 'electric', 'electricity'],
});

const insuranceTypes = withAliases(insuranceTypeOptions, {
  1: ['ثالث', 'شخص ثالث', 'third party'],
  2: ['بدنه', 'body', 'comprehensive'],
  3: ['بار', 'کالا', 'cargo'],
});

const insuranceStatuses = withAliases(statusTypeOptions, {
  1: ['فعال', 'active'],
  2: ['منقضی', 'تمام شده', 'expired'],
  3: ['کنسل', 'لغو', 'cancelled', 'canceled'],
  4: ['بررسی', 'pending'],
});

const inspectionResults = withAliases(INSPECTION_RESULT_OPTIONS, {
  1: ['قبول', 'قبول شد', 'تایید', 'passed', 'pass'],
  2: ['رد', 'رد شد', 'مردود', 'failed', 'fail'],
  3: ['مشروط', 'conditional'],
});

export const missions = {
  key: 'missions',
  example: 'خودرو ۱۲ب۳۴۵ ایران ۶۷ راننده رضا محمدی از دفتر مرکزی به انبار تاریخ شروع امروز ساعت هشت و نیم کیلومتر شروع صد و بیست هزار موضوع تحویل مدارک',
  fields: [
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'driverId', label: 'نام راننده', type: 'choice', options: 'drivers', labels: DRIVER },
    { name: 'originLocationId', label: 'مبدا', type: 'choice', options: 'locations', labels: ['مبدا', 'از', 'origin', 'from'] },
    { name: 'destinationLocationId', label: 'مقصد', type: 'choice', options: 'locations', labels: ['مقصد', 'به', 'destination', 'to'] },
    { name: 'startDate', label: 'تاریخ شروع ماموریت', type: 'date', labels: ['تاریخ شروع', 'تاریخ حرکت', 'تاریخ رفت', 'شروع', 'تاریخ', 'start date', 'departure date', 'date'] },
    { name: 'endDate', label: 'تاریخ پایان ماموریت', type: 'date', labels: ['تاریخ پایان', 'تاریخ برگشت', 'تاریخ بازگشت', 'برگشت', 'بازگشت', 'پایان', 'end date', 'return date'] },
    { name: 'startTime', label: 'زمان شروع مأموریت', type: 'time', labels: ['ساعت شروع', 'ساعت حرکت', 'زمان شروع', 'ساعت', 'start time', 'time'] },
    { name: 'endTime', label: 'زمان پایان مأموریت', type: 'time', labels: ['ساعت پایان', 'ساعت برگشت', 'ساعت بازگشت', 'زمان پایان', 'end time', 'return time'] },
    { name: 'startOdometerKm', label: 'کیلومتر خودرو در شروع', type: 'km', labels: ['کیلومتر شروع', 'کیلومتر حرکت', 'کیلومتر اول', 'کیلومتر', 'start km', 'start odometer', 'odometer'] },
    { name: 'endOdometerKm', label: 'کیلومتر خودرو در پایان', type: 'km', labels: ['کیلومتر پایان', 'کیلومتر برگشت', 'کیلومتر بازگشت', 'کیلومتر آخر', 'end km', 'end odometer'] },
    { name: 'status', label: 'وضعیت ماموریت', type: 'choice', options: missionStatuses, labels: STATUS },
    { name: 'description', label: 'موضوع ماموریت و افراد حاظر', type: 'text', labels: ['موضوع ماموریت', 'موضوع', 'افراد', ...DESCRIPTION, 'subject', 'purpose'] },
  ],
};

export const fuelrecords = {
  key: 'fuelrecords',
  example: 'خودرو ۱۲ب۳۴۵ ایران ۶۷ راننده رضا محمدی امروز چهل لیتر بنزین لیتری سه هزار تومان کیلومتر صد و بیست هزار باک پر شد جایگاه آزادی',
  fields: [
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'driverId', label: 'نام راننده', type: 'choice', options: 'drivers', labels: DRIVER },
    { name: 'fuelDate', label: 'تاریخ سوختگیری', type: 'date', labels: ['تاریخ سوختگیری', 'تاریخ سوخت گیری', 'تاریخ', 'امروز', 'دیروز', 'date', 'today', 'yesterday'] },
    { name: 'odometerKM', label: 'کیلومتر خودرو', type: 'km', labels: ODOMETER },
    { name: 'fuelType', label: 'نوع سوخت', type: 'choice', options: fuelTypes, labels: ['نوع سوخت', 'fuel type'], scan: true },
    { name: 'fuelAmount', label: 'مقدار سوختگیری (لیتر)', type: 'number', labels: ['مقدار سوخت', 'مقدار', 'لیتر', 'litres', 'liters', 'litre', 'liter'] },
    { name: 'unitPrice', label: 'قیمت هر واحد', type: 'money', labels: ['قیمت هر لیتر', 'قیمت هر واحد', 'لیتری', 'فی', 'قیمت', 'unit price', 'price per litre', 'price per liter', 'price'] },
    { name: 'fullTank', label: 'آیا باک پر شده است؟', type: 'bool', labels: ['باک پر', 'فول', 'full tank'] },
    { name: 'fuelStationName', label: 'نام جایگاه سوختگیری', type: 'text', labels: ['نام جایگاه', 'جایگاه', 'پمپ بنزین', 'پمپ', 'station'] },
    { name: 'invoiceNumber', label: 'شماره فاکتور', type: 'digits', labels: INVOICE },
  ],
};

export const expenses = {
  key: 'expenses',
  example: 'خودرو ۱۲ب۳۴۵ ایران ۶۷ نوع هزینه کارواش مبلغ دویست هزار تومان تاریخ دیروز تامین کننده کارواش نگین فاکتور ۴۵۲۱',
  fields: [
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'expenseTypeId', label: 'نوع هزینه', type: 'choice', options: 'expenseTypes', labels: ['نوع هزینه', 'بابت', 'expense type', 'for'], scan: true },
    { name: 'expenseDate', label: 'تاریخ هزینه', type: 'date', labels: ['تاریخ هزینه', 'تاریخ', 'date'] },
    { name: 'amount', label: 'مقدار هزینه', type: 'money', labels: ['مبلغ', 'مقدار هزینه', 'قیمت', 'amount', 'cost', 'price'] },
    { name: 'invoiceNumber', label: 'شماره فاکتور', type: 'digits', labels: INVOICE },
    { name: 'vendorId', label: 'نام تامین کننده', type: 'choice', options: 'vendors', labels: VENDOR },
  ],
};

export const services = {
  key: 'services',
  example: 'خودرو ۱۲ب۳۴۵ ایران ۶۷ سرویس تعویض روغن تعمیرگاه ایران‌خودرو تاریخ امروز کیلومتر صد و بیست هزار هزینه یک میلیون و دویست هزار تومان فاکتور ۷۸۹',
  fields: [
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'serviceTypeId', label: 'نوع سرویس', type: 'choice', options: 'serviceTypes', labels: ['نوع سرویس', 'سرویس', 'service type', 'service'], scan: true },
    { name: 'vendorId', label: 'نام تامین کننده', type: 'choice', options: 'vendors', labels: ['تعمیرگاه', 'تعمیرکار', ...VENDOR, 'garage', 'workshop'] },
    { name: 'serviceDate', label: 'تاریخ سرویس', type: 'date', labels: ['تاریخ سرویس', 'تاریخ', 'date'] },
    { name: 'odometerKM', label: 'کیلومتر خودرو', type: 'km', labels: ODOMETER },
    { name: 'cost', label: 'هزینه', type: 'money', labels: COST },
    { name: 'invoiceNumber', label: 'شماره فاکتور', type: 'digits', labels: INVOICE },
  ],
};

export const insurances = {
  key: 'insurances',
  example: 'خودرو ۱۲ب۳۴۵ ایران ۶۷ بیمه شخص ثالث شرکت بیمه ایران شماره بیمه ۹۸۷۶۵ از تاریخ ۱۴۰۵/۰۱/۱۵ تا تاریخ ۱۴۰۶/۰۱/۱۵ حق بیمه دوازده میلیون تومان سقف تعهد پانصد میلیون تومان وضعیت فعال',
  fields: [
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'vendorId', label: 'نام شرکت بیمه گذار', type: 'choice', options: 'vendors', labels: ['شرکت بیمه', 'بیمه گذار', 'بیمه‌گذار', 'insurer', 'insurance company'] },
    { name: 'insuranceType', label: 'نوع بیمه', type: 'choice', options: insuranceTypes, labels: ['نوع بیمه', 'insurance type'], scan: true },
    { name: 'policyNumber', label: 'شماره بیمه', type: 'digits', labels: ['شماره بیمه نامه', 'شماره بیمه', 'policy number', 'policy'] },
    { name: 'startDate', label: 'تاریخ شروع بیمه', type: 'date', labels: ['تاریخ شروع', 'از تاریخ', 'شروع', 'start date', 'from'] },
    { name: 'endDate', label: 'تاریخ پایان بیمه', type: 'date', labels: ['تاریخ پایان', 'تا تاریخ', 'تاریخ انقضا', 'انقضا', 'پایان', 'end date', 'expiry', 'until'] },
    { name: 'premiumAmount', label: 'مبلغ حق بیمه', type: 'money', labels: ['حق بیمه', 'مبلغ', 'premium'] },
    { name: 'coverageAmount', label: 'سقف تعهد بیمه', type: 'money', labels: ['سقف تعهد', 'تعهد', 'coverage'] },
    { name: 'status', label: 'وضعیت بیمه', type: 'choice', options: insuranceStatuses, labels: STATUS },
  ],
};

export const inspections = {
  key: 'inspections',
  example: 'خودرو ۱۲ب۳۴۵ ایران ۶۷ مرکز معاینه فنی شماره ۳ تاریخ امروز انقضا یک سال بعد نتیجه قبول شماره گواهی ۵۵۴۴ هزینه سیصد هزار تومان',
  fields: [
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'vendorId', label: 'مرکز معاینه فنی', type: 'choice', options: 'vendors', labels: ['مرکز معاینه فنی', 'مرکز معاینه', 'مرکز', 'inspection centre', 'inspection center', 'centre', 'center'] },
    { name: 'inspectionDate', label: 'تاریخ انجام معاینه', type: 'date', labels: ['تاریخ معاینه', 'تاریخ انجام', 'تاریخ', 'date'] },
    { name: 'expiryDate', label: 'تاریخ انقضا', type: 'date', labels: ['تاریخ انقضا', 'انقضا', 'اعتبار تا', 'expiry', 'valid until'] },
    { name: 'result', label: 'نتیجه معاینه', type: 'choice', options: inspectionResults, labels: ['نتیجه', 'result'], scan: true },
    { name: 'certificateNumber', label: 'شماره گواهی معاینه فنی', type: 'digits', labels: ['شماره گواهی', 'گواهی', 'certificate number', 'certificate'] },
    { name: 'odometerKM', label: 'کیلومتر خودرو', type: 'km', labels: ODOMETER },
    { name: 'cost', label: 'هزینه', type: 'money', labels: COST },
    { name: 'description', label: 'توضیحات', type: 'text', labels: DESCRIPTION },
  ],
};
