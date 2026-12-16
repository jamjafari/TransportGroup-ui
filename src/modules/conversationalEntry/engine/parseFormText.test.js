import { describe, expect, it } from 'vitest';

import { parseFormText, toOptions } from './parseFormText';
import { applyAiValues, mergeEngines } from './aiValues';
import { FORM_SPECS, FORM_EXAMPLES } from '../specs';
import en from '@/i18n/locales/en.json';

const NOW = new Date(2026, 11, 13); // ۲۲ آذر ۱۴۰۵
const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString();

const lists = {
  vehicles: [{ value: 7, label: '12ب345-67' }, { value: 8, label: '45ج678-11' }],
  drivers: [{ value: 3, label: 'رضا محمدی' }, { value: 4, label: 'علی رضایی' }, { value: 10, label: 'John Smith' }],
  vendors: [{ value: 5, label: 'تعمیرگاه نگین' }, { value: 6, label: 'بیمه ایران' }],
  locations: [{ value: 1, label: 'دفتر مرکزی' }, { value: 2, label: 'انبار' }],
  expenseTypes: [{ value: 1, label: 'کارواش' }, { value: 2, label: 'پارکینگ' }],
  serviceTypes: [{ value: 1, label: 'تعویض روغن' }, { value: 2, label: 'لنت ترمز' }],
};

const parse = (key, text) => {
  const result = parseFormText(text, FORM_SPECS[key], lists, { now: NOW });
  return { ...result, v: Object.fromEntries(Object.entries(result.values).map(([k, x]) => [k, x instanceof Date ? x.toISOString() : x])) };
};

describe('form specs', () => {
  const SERVER_KEYS = ['missions', 'fuelrecords', 'expenses', 'services', 'insurances', 'inspections', 'vehicles', 'drivers',
    'fuelcards', 'accidents', 'trafficfines', 'tires', 'waybills', 'vendors', 'locations', 'expensetypes', 'servicetypes', 'users'];

  it('cover exactly the server catalogue, each with an example', () => {
    expect(Object.keys(FORM_SPECS).sort()).toEqual([...SERVER_KEYS].sort());
    SERVER_KEYS.forEach((key) => {
      expect(FORM_SPECS[key].key).toBe(key);
      expect(FORM_EXAMPLES[key]).toBeTruthy();
    });
  });

  it.each(SERVER_KEYS)('%s example fills at least three fields and nothing invalid', (key) => {
    const { filled, values } = parse(key, FORM_EXAMPLES[key]);
    expect(filled.length).toBeGreaterThanOrEqual(3);
    const names = new Set(FORM_SPECS[key].fields.map((f) => f.name));
    Object.keys(values).forEach((name) => expect(names.has(name)).toBe(true));
  });
});

describe('parseFormText (Persian)', () => {
  it('mission: plate, driver, places, date, time, km', () => {
    const { v } = parse('missions', FORM_EXAMPLES.missions);
    expect(v).toMatchObject({
      vehicleId: 7, driverId: 3, originLocationId: 1, destinationLocationId: 2,
      startDate: utc(2026, 12, 13), startTime: '08:30', startOdometerKm: '120000', description: 'تحویل مدارک',
    });
  });

  it('fuel record: litres, unit price, full tank, fuel type found without a label', () => {
    const { v } = parse('fuelrecords', FORM_EXAMPLES.fuelrecords);
    expect(v).toMatchObject({ fuelAmount: '40', unitPrice: '3000', odometerKM: '120000', fullTank: true, fuelType: 1 });
  });

  it('expense and service: list types and money in words', () => {
    expect(parse('expenses', FORM_EXAMPLES.expenses).v).toMatchObject({ expenseTypeId: 1, amount: '200000', expenseDate: utc(2026, 12, 12), invoiceNumber: '4521' });
    expect(parse('services', FORM_EXAMPLES.services).v).toMatchObject({ serviceTypeId: 1, cost: '1200000', odometerKM: '120000' });
  });

  it('one shared word does not pick the wrong vendor', () => {
    expect(parse('services', 'تعمیرگاه ایران پارت').v.vendorId).toBeUndefined();
    expect(parse('services', 'تعمیرگاه نگین').v.vendorId).toBe(5);
    expect(parse('accidents', 'راننده آقای محمدی').v.driverId).toBe(3);
  });

  it('insurance and inspection: Jalali dates and relative expiry', () => {
    expect(parse('insurances', FORM_EXAMPLES.insurances).v).toMatchObject({
      vendorId: 6, insuranceType: 1, startDate: utc(2026, 4, 4), endDate: utc(2027, 4, 4), premiumAmount: '12000000',
    });
    expect(parse('inspections', FORM_EXAMPLES.inspections).v).toMatchObject({ result: 1, expiryDate: utc(2027, 12, 13), cost: '300000' });
  });

  it('vehicle: Latin codes stay whole', () => {
    const { v } = parse('vehicles', FORM_EXAMPLES.vehicles);
    expect(v).toMatchObject({ brand: 'ایران خودرو', model: 'سمند', productionYear: '1398', currentKM: '120000', fuelType: 1, status: 1, chassisNumber: 'NAAM11CA8KK123456' });
    expect(parse('tires', FORM_EXAMPLES.tires).v).toMatchObject({ model: 'P640', size: '205/60R15', purchasePrice: '3500000' });
  });

  it('driver: digits kept with leading zeros', () => {
    expect(parse('drivers', FORM_EXAMPLES.drivers).v).toMatchObject({
      firstName: 'علی', lastName: 'رضایی', nationalCode: '0012345678', mobileNumber: '09121234567', licenseExpireDate: utc(2029, 4, 20),
    });
  });

  it('accident and fine: time of day words, yes/no, relative due date', () => {
    expect(parse('accidents', FORM_EXAMPLES.accidents).v).toMatchObject({ accidentTime: '17:00', severity: 1, thirdPartyInvolved: true, estimatedDamageCost: '5000000' });
    expect(parse('accidents', 'طرف مقابل نداشت').v.thirdPartyInvolved).toBe(false);
    expect(parse('trafficfines', FORM_EXAMPLES.trafficfines).v).toMatchObject({
      violationType: 1, violationTime: '10:00', location: 'اتوبان همت', amount: '500000', negativePoints: '3', dueDate: utc(2027, 1, 13),
    });
  });

  it('waybill: from/to, sender, receiver, weight, freight', () => {
    expect(parse('waybills', FORM_EXAMPLES.waybills).v).toMatchObject({
      waybillNumber: '123456', origin: 'تهران', destination: 'اصفهان', senderName: 'شرکت آلفا', receiverName: 'فروشگاه بتا',
      packageCount: '40', weightKg: '2500', freightAmount: '12000000',
    });
  });

  it('base data: vendors, service intervals, inactive types, users', () => {
    expect(parse('vendors', FORM_EXAMPLES.vendors).v).toMatchObject({ vendorType: 1, contactPerson: 'آقای کریمی', phoneNumber: '02144556677' });
    expect(parse('servicetypes', FORM_EXAMPLES.servicetypes).v).toMatchObject({ title: 'تعویض روغن', code: '3', serviceIntervalKM: '10000', serviceIntervalDays: '180' });
    expect(parse('expensetypes', 'عنوان پارکینگ کد ۴ غیرفعال').v).toMatchObject({ title: 'پارکینگ', code: '4', isActive: false });
    expect(parse('users', FORM_EXAMPLES.users).v).toMatchObject({ userName: 'reza.m', fullName: 'رضا محمدی', isActive: true });
  });

  it('reports fields it could not read', () => {
    const { unread, filled } = parse('missions', 'راننده حسن کاظمی');
    expect(filled).toHaveLength(0);
    expect(unread).toContain('نام راننده');
  });
});

describe('parseFormText (English)', () => {
  it('fuel record in English', () => {
    const { v } = parse('fuelrecords', 'car 12B345-67 driver John Smith today 40 litres petrol odometer 120000 full tank invoice 778');
    expect(v).toMatchObject({ driverId: 10, fuelDate: utc(2026, 12, 13), fuelAmount: '40', fuelType: 1, odometerKM: '120000', fullTank: true, invoiceNumber: '778' });
  });

  it('vendor with e-mail and English date', () => {
    expect(parse('vendors', 'vendor name Negin Garage type garage email info@negin.ir').v).toMatchObject({ vendorName: 'Negin Garage', vendorType: 1, email: 'info@negin.ir' });
    expect(parse('drivers', 'first name Sara last name Ahmadi expiry 5 March 2028').v).toMatchObject({ firstName: 'Sara', lastName: 'Ahmadi', licenseExpireDate: utc(2028, 3, 5) });
  });
});

describe('English examples (shown in the English interface)', () => {
  it.each(Object.keys(FORM_EXAMPLES))('%s example is translated and fills at least three fields', (key) => {
    const english = en[FORM_EXAMPLES[key]];
    expect(english).toBeTruthy();
    const { filled } = parseFormText(english, FORM_SPECS[key], { ...lists, vehicles: [{ value: 7, label: '12B345-67' }] }, { now: NOW });
    expect(filled.length).toBeGreaterThanOrEqual(3);
  });
});

describe('date display follows the interface calendar', () => {
  it('shows Gregorian in English and Jalali in Persian', () => {
    const en = parseFormText('today 40 litres', FORM_SPECS.fuelrecords, lists, { now: NOW, language: 'en' });
    expect(en.filled.find((f) => f.name === 'fuelDate').display).toBe('2026-12-13');
    const fa = parseFormText('امروز چهل لیتر', FORM_SPECS.fuelrecords, lists, { now: NOW });
    expect(fa.filled.find((f) => f.name === 'fuelDate').display).toBe('1405/09/22');
  });
});

describe('form fixes found in the browser check', () => {
  it('reads a new vehicle plate spoken, typed or with a Latin letter', () => {
    expect(parse('vehicles', 'پلاک ۱۲ب۳۴۵ ایران ۶۷ برند سایپا').v).toMatchObject({ plateNumber: '12ب345-67', brand: 'سایپا' });
    expect(parse('vehicles', 'پلاک دوازده ب سیصد و چهل و پنج ایران شصت و هفت').v.plateNumber).toBe('12ب345-67');
    expect(parse('vehicles', 'plate 12B345-67 brand Saipa').v.plateNumber).toBe('12ب345-67');
    expect(parse('vehicles', 'پلاک نامعلوم').v.plateNumber).toBeUndefined();
  });

  it('matches a list value that starts with the field name', () => {
    const local = { ...lists, vendors: [...lists.vendors, { value: 11, label: 'مرکز معاینه فنی شماره ۳' }] };
    const { values } = parseFormText('مرکز معاینه فنی شماره ۳ تاریخ امروز', FORM_SPECS.inspections, local, { now: NOW });
    expect(values.vendorId).toBe(11);
  });

  it('AI plate number is checked against the plate format', () => {
    expect(applyAiValues({ plateNumber: '12ب345-67' }, FORM_SPECS.vehicles, {}).values.plateNumber).toBe('12ب345-67');
    expect(applyAiValues({ plateNumber: 'abc' }, FORM_SPECS.vehicles, {}).values.plateNumber).toBeUndefined();
  });
});

describe('AI + on-device merge', () => {
  it('keeps on-device values and lets the AI fill only what was not read', () => {
    const spec = FORM_SPECS.fuelrecords;
    const local = parseFormText('خودرو ۱۲ب۳۴۵ ایران ۶۷ آقای محمدی چهل لیتر', spec, lists, { now: NOW });
    expect(local.values.driverId).toBeUndefined();
    // مدل پلاک اشتباه و راننده‌ی درست داده است
    const ai = applyAiValues({ vehicleId: '8', driverId: '3', fuelAmount: '45' }, spec, { ...lists, vehicles: [...lists.vehicles] });
    const merged = mergeEngines(local, ai, spec);
    expect(merged.values).toMatchObject({ vehicleId: 7, driverId: 3, fuelAmount: '40' });
    expect(merged.aiFilled).toEqual(['driverId']);
  });
});

describe('helpers', () => {
  it('toOptions maps entities', () => {
    expect(toOptions([{ id: 1, plateNumber: 'x' }], 'id', (v) => v.plateNumber)).toEqual([{ value: 1, label: 'x' }]);
  });

  it('applyAiValues converts typed strings and rejects unknown options', () => {
    const { values, filled } = applyAiValues(
      { vehicleId: '7', fuelDate: '2026-12-13', fuelAmount: '40', fullTank: 'true', driverId: '999', fuelType: '2' },
      FORM_SPECS.fuelrecords, lists,
    );
    expect(values.vehicleId).toBe(7);
    expect(values.fuelDate.toISOString()).toBe(utc(2026, 12, 13));
    expect(values).toMatchObject({ fuelAmount: '40', fullTank: true, fuelType: 2 });
    expect(values.driverId).toBeUndefined();
    expect(filled.map((f) => f.name)).toContain('fuelType');
  });
});
