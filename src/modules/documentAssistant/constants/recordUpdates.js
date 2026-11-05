// ✅ به‌روزرسانی اطلاعات رکورد از روی سند تأییدشده:
//   کارت / سند خودرو ← مشخصات خودرو      گواهینامه ← اطلاعات راننده
// هر تغییر جدا نشان داده می‌شود و کاربر با تیک انتخاب می‌کند کدام اعمال شود.

import { getVehicleById, updateVehicle } from '@/modules/fleet/vehicles/api/vehicleApi';
import { getDriverById, updateDriver } from '@/modules/drivers/api/driverApi';
import { formatDate } from '@/utils';

import { VEHICLE_DOCUMENT_TYPES, VEHICLE_UPDATE_FIELDS, squash, toVehicleValue } from './sections';
import { dateToIso, toFeedback } from '../utils/fieldValues';

const optionLabel = (field, value, english) => {
  const option = field?.kind === 'enum' ? field.options?.find((o) => o.value === value) : null;
  return option ? (english ? option.labelEn : option.label) : String(value);
};

const vehicleChanges = (def, values, record, english) =>
  VEHICLE_UPDATE_FIELDS.map((f) => {
    const field = def.fields.find((x) => x.key === f.key);
    const next = field ? toVehicleValue(f.key, toFeedback(field.kind, values[f.key])) : null;
    const current = record[f.vehicleField];
    if (next == null || squash(next) === squash(current)) return null;
    return {
      key: f.key,
      label: f.label,
      from: current,
      to: optionLabel(field, values[f.key], english),
      apply: { [f.vehicleField]: next },
      defaultOn: true,
    };
  }).filter(Boolean);

// گواهینامه ← راننده: کد ملی، شماره گواهینامه، تاریخ اعتبار گواهینامه، نام
const driverChanges = (values, record) => {
  const changes = [];
  const text = (key) => toFeedback('text', values[key]);

  const nationalId = text('nationalId');
  if (nationalId && squash(nationalId) !== squash(record.nationalCode))
    changes.push({ key: 'nationalId', label: 'کد ملی', from: record.nationalCode, to: nationalId, apply: { nationalCode: nationalId }, defaultOn: true });

  const licenseNumber = text('licenseNumber');
  if (licenseNumber && squash(licenseNumber) !== squash(record.licenseNumber))
    changes.push({ key: 'licenseNumber', label: 'شماره گواهینامه', from: record.licenseNumber, to: licenseNumber, apply: { licenseNumber }, defaultOn: true });

  const expiry = values.expiryDate instanceof Date ? values.expiryDate : null;
  if (expiry && dateToIso(expiry) !== String(record.licenseExpireDate ?? '').slice(0, 10))
    changes.push({
      key: 'expiryDate',
      label: 'تاریخ اعتبار گواهینامه',
      from: record.licenseExpireDate ? formatDate(record.licenseExpireDate) : null,
      to: formatDate(expiry),
      apply: { licenseExpireDate: expiry.toISOString() },
      defaultOn: true,
    });

  // نام: کلمه‌ی اول ⇐ نام، بقیه ⇐ نام خانوادگی. نام‌های مرکب («محمد علی …») را درست جدا نمی‌کند،
  // پس پیش‌فرض خاموش است و کاربر خودش تیک می‌زند
  const holder = text('holderName');
  if (holder && squash(holder) !== squash(record.fullName)) {
    const [firstName, ...rest] = holder.split(/\s+/);
    if (rest.length)
      changes.push({
        key: 'holderName',
        label: 'نام و نام خانوادگی',
        from: record.fullName,
        to: `${firstName} | ${rest.join(' ')}`,
        apply: { firstName, lastName: rest.join(' ') },
        defaultOn: false,
      });
  }
  return changes;
};

// تغییرهای پیشنهادی برای رکورد انتخاب‌شده
export const recordChanges = ({ docType, sectionKey, def, values, record, english }) => {
  if (!def || !record) return [];
  if (sectionKey === 'vehicles' && VEHICLE_DOCUMENT_TYPES.includes(docType)) return vehicleChanges(def, values, record, english);
  if (sectionKey === 'drivers' && docType === 'driver_license') return driverChanges(values, record);
  return [];
};

export const RECORD_UPDATE_TITLE = {
  vehicles: 'به‌روزرسانی مشخصات خودرو از روی این سند:',
  drivers: 'به‌روزرسانی اطلاعات راننده از روی این گواهینامه:',
};

export const RECORD_UPDATE_DONE = {
  vehicles: { ok: 'مشخصات خودرو به‌روز شد.', fail: 'مشخصات خودرو به‌روز نشد.' },
  drivers: { ok: 'اطلاعات راننده به‌روز شد.', fail: 'اطلاعات راننده به‌روز نشد.' },
};

// رکورد کامل را می‌خواند و فقط فیلدهای انتخاب‌شده را رویش می‌گذارد (بقیه دست‌نخورده)
export const saveRecordChanges = async (sectionKey, id, changes) => {
  const apply = Object.assign({}, ...changes.map((c) => c.apply));
  if (sectionKey === 'vehicles') {
    const current = await getVehicleById(id);
    return current.success ? updateVehicle(id, { ...current.data, ...apply }) : current;
  }
  const current = await getDriverById(id);
  return current.success ? updateDriver({ ...current.data, ...apply, id }) : current;
};
