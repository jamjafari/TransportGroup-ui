import { vehicleStatusOptions, fuelTypeOptions as vehicleFuelTypeOptions } from '@/modules/fleet/vehicles/constants/vehicleStatus';
import { accidentSeverityOptions } from '@/modules/fleet/accidents/constants/accidentStatus';
import { violationTypeOptions, fineStatusOptions, finePayerOptions } from '@/modules/trafficFines/constants';
import { waybillStatusOptions } from '@/modules/waybills/constants';
import { attachmentCategoryOptions as vendorTypeOptions } from '@/modules/vendors/constants/vendorStatus';

import {
  ACTIVE, CODE, COST, DESCRIPTION, DRIVER, MOBILE, ODOMETER, STATUS, TITLE, VEHICLE, withAliases,
} from './common';

// ✅ شرح خانه‌های دوازده فرم دیگر (اطلاعات پایه و رویدادها) برای «ورود با گفتگو».
// خانه‌هایی که با گفتار معنا ندارند (پیوست، شماره پلاک چندبخشی، رمز عبور) عمداً نیامده‌اند.

const vehicleStatuses = withAliases(vehicleStatusOptions, {
  1: ['فعال', 'active'], 2: ['تعمیر', 'تعمیرگاه', 'repair'], 3: ['غیرفعال', 'inactive'], 4: ['فروخته', 'فروش', 'sold'],
});
const vehicleFuelTypes = withAliases(vehicleFuelTypeOptions, {
  1: ['بنزین', 'gasoline', 'petrol'], 2: ['گازوئیل', 'گازوییل', 'دیزل', 'diesel'], 3: ['دوگانه', 'گاز', 'cng', 'hybrid'], 4: ['برق', 'electric'],
});
const severities = withAliases(accidentSeverityOptions, {
  1: ['خفیف', 'جزئی', 'minor'], 2: ['متوسط', 'moderate'], 3: ['شدید', 'سنگین', 'severe'], 4: ['کلی', 'اسقاط', 'total loss'],
});
const violations = withAliases(violationTypeOptions, {
  1: ['سرعت', 'speeding', 'speed'], 2: ['چراغ قرمز', 'red light'], 3: ['توقف', 'پارک', 'parking'], 4: ['کمربند', 'seat belt'],
  5: ['موبایل', 'تلفن', 'phone'], 6: ['سبقت', 'overtaking'], 7: ['خلاف', 'wrong way'], 8: ['اضافه بار', 'overload'],
  9: ['مدارک', 'documents'], 99: ['سایر', 'other'],
});
const fineStatuses = withAliases(fineStatusOptions, {
  1: ['پرداخت نشده', 'unpaid'], 2: ['پرداخت شده', 'paid'], 3: ['اعتراض', 'objected'], 4: ['ابطال', 'cancelled'],
});
const finePayers = withAliases(finePayerOptions, { 1: ['شرکت', 'company'], 2: ['راننده', 'حقوق', 'driver'] });
const waybillStatuses = withAliases(waybillStatusOptions, {
  Issued: ['صادر', 'issued'], InTransit: ['در راه', 'in transit'], Delivered: ['تحویل', 'delivered'], Cancelled: ['ابطال', 'لغو', 'cancelled'],
});
const vendorTypes = withAliases(vendorTypeOptions, {
  1: ['تعمیرگاه', 'garage'], 2: ['لاستیک', 'tyre', 'tire'], 3: ['بیمه', 'insurance'], 4: ['جایگاه', 'پمپ', 'fuel station'],
  5: ['قطعه', 'لوازم یدکی', 'parts'], 6: ['معاینه', 'inspection'], 99: ['سایر', 'other'],
});

export const vehicles = {
  key: 'vehicles',
  example: 'پلاک ۱۲ب۳۴۵ ایران ۶۷ برند ایران خودرو مدل سمند سال ساخت ۱۳۹۸ تاریخ خرید ۱۴۰۰/۰۵/۱۰ کارکرد صد و بیست هزار کیلومتر سوخت بنزین وضعیت فعال شماره موتور ۱۲۴۵۸۷ شماره شاسی NAAM11CA8KK123456',
  fields: [
    { name: 'plateNumber', label: 'شماره پلاک', type: 'platenumber', labels: ['شماره پلاک', 'پلاک', 'plate number', 'plate'] },
    { name: 'brand', label: 'برند', type: 'text', labels: ['برند', 'سازنده', 'کارخانه', 'brand', 'make'] },
    { name: 'model', label: 'مدل', type: 'text', labels: ['مدل', 'model'] },
    { name: 'productionYear', label: 'سال ساخت (شمسی)', type: 'number', labels: ['سال ساخت', 'سال تولید', 'مدل سال', 'year'] },
    { name: 'purchaseDate', label: 'تاریخ خرید', type: 'date', labels: ['تاریخ خرید', 'خرید', 'purchase date'] },
    { name: 'currentKM', label: 'کارکرد فعلی (کیلومتر)', type: 'km', labels: ['کارکرد فعلی', ...ODOMETER] },
    { name: 'fuelType', label: 'نوع سوخت', type: 'choice', options: vehicleFuelTypes, labels: ['نوع سوخت', 'سوخت', 'fuel type', 'fuel'], scan: true },
    { name: 'status', label: 'وضعیت خودرو', type: 'choice', options: vehicleStatuses, labels: STATUS },
    { name: 'engineNumber', label: 'شماره موتور', type: 'text', labels: ['شماره موتور', 'engine number'] },
    { name: 'chassisNumber', label: 'شماره شاسی', type: 'text', labels: ['شماره شاسی', 'شاسی', 'chassis number', 'vin'] },
  ],
};

export const drivers = {
  key: 'drivers',
  example: 'نام علی نام خانوادگی رضایی کد ملی ۰۰۱۲۳۴۵۶۷۸ موبایل ۰۹۱۲۱۲۳۴۵۶۷ شماره پرسنلی ۴۵۲۱ شماره گواهینامه ۹۸۷۶۵۴ تاریخ انقضا ۱۴۰۸/۰۲/۰۱',
  fields: [
    { name: 'firstName', label: 'نام', type: 'text', labels: ['نام', 'اسم', 'first name'] },
    { name: 'lastName', label: 'نام خانوادگی', type: 'text', labels: ['نام خانوادگی', 'فامیل', 'فامیلی', 'last name', 'surname'] },
    { name: 'nationalCode', label: 'کد ملی', type: 'digits', labels: ['کد ملی', 'شماره ملی', 'national code', 'national id'] },
    { name: 'mobileNumber', label: 'شماره موبایل', type: 'digits', labels: MOBILE },
    { name: 'personnelCode', label: 'شماره پرسنلی', type: 'digits', labels: ['شماره پرسنلی', 'کد پرسنلی', 'personnel code', 'employee number'] },
    { name: 'licenseNumber', label: 'شماره گواهی نامه', type: 'digits', labels: ['شماره گواهینامه', 'شماره گواهی نامه', 'گواهینامه', 'license number', 'licence number'] },
    { name: 'licenseExpireDate', label: 'تاریخ انقضاء', type: 'date', labels: ['تاریخ انقضا', 'انقضا', 'اعتبار تا', 'expiry', 'expires'] },
    { name: 'isActive', label: 'راننده فعال است', type: 'bool', labels: ACTIVE },
  ],
};

export const fuelcards = {
  key: 'fuelcards',
  example: 'شماره کارت ۶۰۳۷۹۹۱۲۳۴۵۶۷۸۹۰ خودرو ۱۲ب۳۴۵ ایران ۶۷ تاریخ انقضا ۱۴۰۷/۱۲/۲۹',
  fields: [
    { name: 'cardNumber', label: 'شماره کارت', type: 'digits', labels: ['شماره کارت', 'کارت', 'card number', 'card'] },
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'expireDate', label: 'تاریخ انقضاء', type: 'date', labels: ['تاریخ انقضا', 'انقضا', 'اعتبار تا', 'expiry'] },
  ],
};

export const accidents = {
  key: 'accidents',
  example: 'خودرو ۱۲ب۳۴۵ ایران ۶۷ راننده رضا محمدی تاریخ دیروز ساعت پنج عصر شدت خفیف کیلومتر صد و ده هزار طرف مقابل داشت خسارت پنج میلیون تومان شماره گزارش پلیس ۴۴۵۵',
  fields: [
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'driverId', label: 'راننده', type: 'choice', options: 'drivers', labels: DRIVER },
    { name: 'accidentDate', label: 'تاریخ تصادف', type: 'date', labels: ['تاریخ تصادف', 'تاریخ', 'date'] },
    { name: 'accidentTime', label: 'ساعت تصادف', type: 'time', labels: ['ساعت تصادف', 'ساعت', 'time'] },
    { name: 'severity', label: 'شدت تصادف', type: 'choice', options: severities, labels: ['شدت تصادف', 'شدت', 'severity'], scan: true },
    { name: 'odometerKm', label: 'کیلومتر خودرو در لحظه تصادف', type: 'km', labels: ODOMETER },
    { name: 'thirdPartyInvolved', label: 'طرف مقابل داشته است؟', type: 'bool', labels: ['طرف مقابل داشت', 'طرف مقابل', 'third party'] },
    { name: 'thirdPartyDetails', label: 'اطلاعات طرف مقابل', type: 'text', labels: ['اطلاعات طرف مقابل', 'مشخصات طرف مقابل', 'third party details'] },
    { name: 'estimatedDamageCost', label: 'برآورد هزینه خسارت', type: 'money', labels: ['برآورد خسارت', 'هزینه خسارت', 'خسارت', 'damage', 'damage cost'] },
    { name: 'policeReportNumber', label: 'شماره گزارش پلیس', type: 'digits', labels: ['شماره گزارش پلیس', 'گزارش پلیس', 'کروکی', 'police report'] },
    { name: 'insuranceClaimNumber', label: 'شماره پرونده بیمه', type: 'digits', labels: ['شماره پرونده بیمه', 'پرونده بیمه', 'insurance claim'] },
    { name: 'description', label: 'توضیحات', type: 'text', labels: DESCRIPTION },
  ],
};

export const trafficfines = {
  key: 'trafficfines',
  example: 'خودرو ۱۲ب۳۴۵ ایران ۶۷ راننده رضا محمدی تخلف سرعت غیرمجاز تاریخ ۱۴۰۵/۰۹/۰۲ ساعت ده صبح محل اتوبان همت مبلغ پانصد هزار تومان نمره منفی سه شماره قبض ۱۲۳۴۵۶ مهلت پرداخت یک ماه بعد',
  fields: [
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'driverId', label: 'راننده', type: 'choice', options: 'drivers', labels: DRIVER },
    { name: 'violationType', label: 'نوع تخلف', type: 'choice', options: violations, labels: ['نوع تخلف', 'تخلف', 'violation'], scan: true },
    { name: 'violationDate', label: 'تاریخ تخلف', type: 'date', labels: ['تاریخ تخلف', 'تاریخ', 'date'] },
    { name: 'violationTime', label: 'ساعت تخلف', type: 'time', labels: ['ساعت تخلف', 'ساعت', 'time'] },
    { name: 'location', label: 'محل تخلف', type: 'text', labels: ['محل تخلف', 'محل', 'مکان', 'location', 'place'] },
    { name: 'amount', label: 'مبلغ جریمه', type: 'money', labels: ['مبلغ جریمه', 'مبلغ', 'جریمه', 'amount', 'fine'] },
    { name: 'negativePoints', label: 'نمره منفی', type: 'number', labels: ['نمره منفی', 'negative points', 'points'] },
    { name: 'ticketNumber', label: 'شماره قبض جریمه', type: 'digits', labels: ['شماره قبض', 'قبض', 'ticket number', 'ticket'] },
    { name: 'dueDate', label: 'مهلت پرداخت', type: 'date', labels: ['مهلت پرداخت', 'مهلت', 'due date'] },
    { name: 'status', label: 'وضعیت جریمه', type: 'choice', options: fineStatuses, labels: STATUS },
    { name: 'paidDate', label: 'تاریخ پرداخت', type: 'date', labels: ['تاریخ پرداخت', 'paid date', 'payment date'] },
    { name: 'paidBy', label: 'پرداخت‌کننده', type: 'choice', options: finePayers, labels: ['پرداخت کننده', 'پرداخت‌کننده', 'پرداخت با', 'paid by'] },
    { name: 'description', label: 'توضیحات', type: 'text', labels: DESCRIPTION },
  ],
};

export const tires = {
  key: 'tires',
  example: 'برند بارز مدل P640 سایز 205/60R15 شماره سریال ۴۵۸۷۱۲ تاریخ خرید امروز هزینه خرید سه میلیون و پانصد هزار تومان',
  fields: [
    { name: 'brand', label: 'برند', type: 'text', labels: ['برند', 'سازنده', 'brand', 'make'] },
    { name: 'model', label: 'مدل', type: 'text', labels: ['مدل', 'model'] },
    { name: 'size', label: 'سایز', type: 'text', labels: ['سایز', 'اندازه', 'size'] },
    { name: 'serialNumber', label: 'شماره سریال', type: 'text', labels: ['شماره سریال', 'سریال', 'serial number', 'serial'] },
    { name: 'purchaseDate', label: 'تاریخ خرید', type: 'date', labels: ['تاریخ خرید', 'خرید', 'purchase date'] },
    { name: 'purchasePrice', label: 'هزینه خرید', type: 'money', labels: ['هزینه خرید', 'قیمت خرید', ...COST] },
    { name: 'isActive', label: 'تایر فعال است', type: 'bool', labels: ACTIVE },
  ],
};

export const waybills = {
  key: 'waybills',
  example: 'شماره بارنامه ۱۲۳۴۵۶ سری ب تاریخ صدور امروز خودرو ۱۲ب۳۴۵ ایران ۶۷ راننده رضا محمدی از تهران به اصفهان فرستنده شرکت آلفا گیرنده فروشگاه بتا نوع کالا لوازم خانگی تعداد بسته ۴۰ وزن ۲۵۰۰ کیلوگرم کرایه دوازده میلیون تومان',
  fields: [
    { name: 'waybillNumber', label: 'شماره بارنامه', type: 'digits', labels: ['شماره بارنامه', 'بارنامه', 'waybill number', 'waybill'] },
    { name: 'serial', label: 'سری', type: 'text', labels: ['سری', 'serial'] },
    { name: 'issueDate', label: 'تاریخ صدور', type: 'date', labels: ['تاریخ صدور', 'تاریخ', 'issue date', 'date'] },
    { name: 'vehicleId', label: 'پلاک خودرو', type: 'plate', options: 'vehicles', labels: VEHICLE },
    { name: 'driverId', label: 'راننده', type: 'choice', options: 'drivers', labels: DRIVER },
    { name: 'carrierCompany', label: 'شرکت حمل‌ونقل صادرکننده', type: 'text', labels: ['شرکت حمل', 'شرکت حمل و نقل', 'باربری', 'carrier'] },
    { name: 'origin', label: 'مبدأ', type: 'text', labels: ['مبدا', 'از', 'origin', 'from'] },
    { name: 'destination', label: 'مقصد', type: 'text', labels: ['مقصد', 'به', 'destination', 'to'] },
    { name: 'senderName', label: 'فرستنده', type: 'text', labels: ['فرستنده', 'sender'] },
    { name: 'senderPhone', label: 'تلفن فرستنده', type: 'digits', labels: ['تلفن فرستنده', 'sender phone'] },
    { name: 'receiverName', label: 'گیرنده', type: 'text', labels: ['گیرنده', 'receiver', 'consignee'] },
    { name: 'receiverPhone', label: 'تلفن گیرنده', type: 'digits', labels: ['تلفن گیرنده', 'receiver phone'] },
    { name: 'cargoType', label: 'نوع کالا', type: 'text', labels: ['نوع کالا', 'نوع بار', 'کالا', 'cargo', 'goods'] },
    { name: 'packageCount', label: 'تعداد بسته', type: 'number', labels: ['تعداد بسته', 'تعداد', 'packages'] },
    { name: 'packagingType', label: 'نوع بسته‌بندی', type: 'text', labels: ['نوع بسته بندی', 'بسته بندی', 'packaging'] },
    { name: 'weightKg', label: 'وزن (کیلوگرم)', type: 'number', labels: ['وزن', 'کیلوگرم', 'کیلو', 'weight', 'kg'] },
    { name: 'declaredValue', label: 'ارزش کالا', type: 'money', labels: ['ارزش کالا', 'ارزش', 'declared value', 'value'] },
    { name: 'freightAmount', label: 'کرایه', type: 'money', labels: ['کرایه', 'کرایه حمل', 'freight'] },
    { name: 'status', label: 'وضعیت', type: 'choice', options: waybillStatuses, labels: STATUS },
    { name: 'deliveredAt', label: 'تاریخ تحویل', type: 'date', labels: ['تاریخ تحویل', 'تحویل', 'delivery date', 'delivered'] },
    { name: 'notes', label: 'توضیحات', type: 'text', labels: DESCRIPTION },
  ],
};

export const vendors = {
  key: 'vendors',
  example: 'نام تامین کننده تعمیرگاه نگین کد ۱۲ نوع تعمیرگاه شخص مسئول آقای کریمی موبایل ۰۹۱۲۱۲۳۴۵۶۷ تلفن ۰۲۱۴۴۵۵۶۶۷۷ آدرس تهران خیابان آزادی',
  fields: [
    { name: 'vendorName', label: 'نام تامین کننده', type: 'text', labels: ['نام تامین کننده', 'نام فروشگاه', 'نام', 'vendor name', 'name'] },
    { name: 'vendorCode', label: 'کد تامین کننده', type: 'text', labels: ['کد تامین کننده', ...CODE] },
    { name: 'vendorType', label: 'نوع تامین کننده', type: 'choice', options: vendorTypes, labels: ['نوع تامین کننده', 'نوع', 'type'] },
    { name: 'contactPerson', label: 'شخص مسئول', type: 'text', labels: ['شخص مسئول', 'مسئول', 'رابط', 'contact person', 'contact'] },
    { name: 'mobileNumber', label: 'شماره موبایل', type: 'digits', labels: MOBILE },
    { name: 'phoneNumber', label: 'شماره تلفن', type: 'digits', labels: ['شماره تلفن', 'تلفن ثابت', 'تلفن', 'telephone', 'landline'] },
    { name: 'email', label: 'ایمیل', type: 'email', labels: ['ایمیل', 'email'] },
    { name: 'address', label: 'آدرس', type: 'text', labels: ['آدرس', 'نشانی', 'address'] },
  ],
};

export const locations = {
  key: 'locations',
  example: 'نام مکان انبار مرکزی کد ۲۰ آدرس تهران جاده مخصوص کیلومتر ۱۰ توضیحات درب شمالی',
  fields: [
    { name: 'name', label: 'نام مکان', type: 'text', labels: ['نام مکان', 'نام', 'location name', 'name'] },
    { name: 'code', label: 'کد مکان', type: 'text', labels: ['کد مکان', ...CODE] },
    { name: 'address', label: 'آدرس', type: 'text', labels: ['آدرس', 'نشانی', 'address'] },
    { name: 'description', label: 'توضیحات', type: 'text', labels: DESCRIPTION },
  ],
};

export const expensetypes = {
  key: 'expensetypes',
  example: 'عنوان کارواش کد ۱۵ فعال',
  fields: [
    { name: 'title', label: 'عنوان نوع هزینه', type: 'text', labels: ['عنوان نوع هزینه', ...TITLE] },
    { name: 'code', label: 'کد انحصاری', type: 'text', labels: ['کد انحصاری', ...CODE] },
    { name: 'isActive', label: 'فعال', type: 'bool', labels: ACTIVE },
  ],
};

export const servicetypes = {
  key: 'servicetypes',
  example: 'عنوان تعویض روغن کد ۳ هر ده هزار کیلومتر یا هر صد و هشتاد روز',
  fields: [
    { name: 'title', label: 'عنوان سرویس', type: 'text', labels: ['عنوان سرویس', ...TITLE] },
    { name: 'code', label: 'کد', type: 'text', labels: CODE },
    { name: 'serviceIntervalKM', label: 'سرویس دوره ای کیلومتر', type: 'km', labels: ['کیلومتر', 'هر کیلومتر', 'km', 'kilometres', 'kilometers'] },
    { name: 'serviceIntervalDays', label: 'سرویس دوره ای روزانه', type: 'number', labels: ['روز', 'روزه', 'days', 'day'] },
  ],
};

export const users = {
  key: 'users',
  example: 'نام کاربری reza.m نام و نام خانوادگی رضا محمدی موبایل ۰۹۱۲۱۲۳۴۵۶۷ فعال',
  fields: [
    { name: 'userName', label: 'نام کاربری', type: 'text', labels: ['نام کاربری', 'یوزر', 'username', 'user name'] },
    { name: 'fullName', label: 'نام و نام‌خانوادگی', type: 'text', labels: ['نام و نام خانوادگی', 'نام کامل', 'full name', 'name'] },
    { name: 'mobileNumber', label: 'موبایل', type: 'digits', labels: MOBILE },
    { name: 'isActive', label: 'کاربر فعال است', type: 'bool', labels: ACTIVE },
  ],
};
