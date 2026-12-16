import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloudOutlinedIcon from '@mui/icons-material/CloudOutlined';

import { AppDialog } from '@/components';
import { useAuth } from '@/hooks';
import useTenantContext from '@/context/tenant/useTenantContext';
import * as attachmentApi from '@/api/attachmentApi';
import { validateAttachmentFile } from '@/constants/attachmentTypes';

import * as assistantApi from '../api/documentAssistantApi';
import {
  VEHICLE_DOCUMENT_TYPES,
  VEHICLE_UPDATE_FIELDS,
  canUseSection,
  findVehicleFor,
  findVendorFor,
  sectionsFor,
  toVehicleValue,
} from '../constants/sections';
import { setPendingDocument } from '../pendingDocument';
import { gregorianYearToJalali } from '@/utils';
import { RECORD_UPDATE_DONE, RECORD_UPDATE_TITLE, recordChanges, saveRecordChanges } from '../constants/recordUpdates';
import { attachmentDates, fromAssistant, matchValues, toFeedback } from '../utils/fieldValues';

import FieldEditor from './FieldEditor';

// فقط تصویر و PDF خوانده می‌شوند
const READABLE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];

const initialState = {
  step: 'pick', // pick | reading | review | saving | done
  file: null,
  error: null,
  result: null,
  docType: '',
  values: {},
  sectionKey: null,
  records: [],
  recordsLoading: false,
  recordId: null, // انتخاب صریح کاربر؛ null ⇐ رکورد پیشنهادی دستیار
  recordToggles: {}, // کلید تغییر ← تیک کاربر (پیش‌فرض: defaultOn هر تغییر)
  saveError: null,
  saved: null,
  cloudTried: false, // کاربر خواندن با هوش مصنوعی بیرونی را خواسته است
  readingCloud: false,
  cloudError: null,
};

// چرا خواندن بیرونی انجام نشد (cloud.reason دستیار)
const cloudFailureMessage = (reason, t) =>
  ({
    'not-allowed': t('خواندن با هوش مصنوعی بیرونی برای سازمان شما فعال نیست.'),
    disabled: t('خواندن با هوش مصنوعی بیرونی روی سرور خاموش است.'),
    'not-configured': t('کلید هوش مصنوعی بیرونی روی سرور تنظیم نشده است.'),
    'cloud-billing': t('اعتبار حساب هوش مصنوعی بیرونی تمام شده است.'),
    'cloud-timeout': t('هوش مصنوعی بیرونی به‌موقع پاسخ نداد.'),
    'not-needed': t('خوانش داخلی کامل بود؛ به هوش مصنوعی بیرونی نیازی نبود.'),
  })[reason] ?? t('خواندن با هوش مصنوعی بیرونی انجام نشد؛ خوانش داخلی نشان داده شده است.');

// مقدارهای اولیه‌ی فرم برای یک نوع سند: از خوانش دستیار اگر همان نوع باشد، وگرنه مقدارهای فعلی
const valuesFor = (def, result, previous = {}) => {
  const readFields = result?.documentType?.value === def?.key ? result.fields : [];
  const byKey = Object.fromEntries(readFields.map((f) => [f.key, f]));
  return Object.fromEntries(
    (def?.fields ?? []).map((f) => [
      f.key,
      byKey[f.key] ? fromAssistant(f.kind, byKey[f.key].value) : previous[f.key] ?? (f.kind === 'date' ? null : ''),
    ]),
  );
};

// ✅ «دستیار هوش مصنوعی»: هر سندی را می‌گیرد، نوع و بخش مربوطش را تشخیص می‌دهد، مقادیرش را برای بازبینی
// پیشنهاد می‌کند و پس از تأیید، آن را به رکورد درست (با پیشنهاد خودکار رکورد) پیوست می‌کند.
// برای کارت و سند خودرو، مشخصات خودرو هم (با تأیید کاربر) به‌روز می‌شود.
const DocumentAssistantDialog = ({ open, onClose }) => {
  const { t, i18n } = useTranslation();
  const english = i18n.language?.startsWith('en');
  const navigate = useNavigate();
  const { can } = useAuth();
  const { tenant } = useTenantContext();

  const [state, setState] = useState(initialState);
  const [typeDefs, setTypeDefs] = useState(null);
  const patch = useCallback((changes) => setState((s) => ({ ...s, ...changes })), []);

  const { step, file, result, docType, values, records, sectionKey } = state;

  // پیش‌نمایش فایل کنار فرم (برای مقایسه‌ی مقادیر با خودِ سند)
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const def = typeDefs?.find((d) => d.key === docType);
  const sections = useMemo(
    () => sectionsFor(docType, values).filter((s) => canUseSection(can, s, tenant)),
    [docType, values, can, tenant],
  );
  const allSectionsForType = sectionsFor(docType, values);
  const section = useMemo(
    () => sections.find((s) => s.key === sectionKey) ?? sections[0] ?? null,
    [sections, sectionKey],
  );

  // ---------------------------------------------------------------- رکوردها

  const loadRecords = useCallback(
    async (nextSection) => {
      if (!nextSection) {
        patch({ records: [], sectionKey: null });
        return;
      }
      patch({ sectionKey: nextSection.key, records: [], recordsLoading: true, recordId: null });
      const response = await nextSection.load();
      patch({ records: response.success && Array.isArray(response.data) ? response.data : [], recordsLoading: false });
    },
    [patch],
  );

  const matchInput = useMemo(() => matchValues(values), [values]);
  // رکوردی که با مقادیر سند جور است (پلاک، کد ملی، شماره فاکتور، …) و دلیلش
  const suggestion = useMemo(() => {
    const record = section ? records.find((r) => section.match(r, matchInput)) : null;
    return record ? { record, reason: section.match(record, matchInput) } : null;
  }, [section, records, matchInput]);

  const orderedRecords = useMemo(
    () => (section?.sort ? section.sort(records, matchInput) : records),
    [section, records, matchInput],
  );
  const selectedRecord =
    state.records.find((r) => r.id === state.recordId) ?? (state.recordId == null ? suggestion?.record : null) ?? null;

  // ---------------------------------------------------------------- خواندن

  const reset = useCallback(() => setState(initialState), []);

  const handleClose = useCallback(() => {
    reset();
    onClose?.();
  }, [reset, onClose]);

  // ✅ همیشه اول OCR داخلی (useCloud=false)؛ هوش مصنوعی بیرونی فقط با کلیک خود کاربر
  const read = async (picked, useCloud) => {
    const [analysis, types] = await Promise.all([
      assistantApi.analyzeDocument(picked, { useCloud }),
      typeDefs ? Promise.resolve({ success: true, data: typeDefs }) : assistantApi.getDocumentTypes(),
    ]);

    if (!analysis.success || !types.success) {
      const message = (analysis.success ? types : analysis).errors?.[0] || t('خواندن سند انجام نشد. دوباره تلاش کنید.');
      // خطای خواندن ابری: خوانش داخلی قبلی سر جایش می‌ماند
      patch(useCloud ? { step: 'review', cloudError: message } : { step: 'pick', error: message });
      return;
    }

    setTypeDefs(types.data);
    const type = analysis.data.documentType?.value;
    const typeDef = types.data.find((d) => d.key === type);
    const nextValues = valuesFor(typeDef, analysis.data);
    const cloudFailed = useCloud && !analysis.data.cloud?.used;
    patch({
      step: 'review',
      result: analysis.data,
      docType: typeDef ? type : '',
      values: nextValues,
      cloudTried: useCloud,
      cloudError: cloudFailed ? cloudFailureMessage(analysis.data.cloud?.reason, t) : null,
    });

    loadRecords(sectionsFor(type, nextValues).find((s) => canUseSection(can, s, tenant)));
  };

  const handleFile = (picked) => {
    if (!picked) return;
    const invalid = validateAttachmentFile(picked, READABLE_EXTENSIONS);
    if (invalid) {
      patch({ error: invalid });
      return;
    }
    patch({ ...initialState, file: picked, step: 'reading' });
    read(picked, false);
  };

  const readWithCloud = () => {
    patch({ step: 'reading', readingCloud: true, cloudError: null });
    read(file, true).finally(() => patch({ readingCloud: false }));
  };

  const changeType = useCallback(
    (type) => {
      const typeDef = typeDefs?.find((d) => d.key === type);
      const nextValues = valuesFor(typeDef, result, values);
      patch({ docType: type, values: nextValues, recordToggles: {} });
      loadRecords(sectionsFor(type, nextValues).find((s) => canUseSection(can, s, tenant)));
    },
    [typeDefs, result, values, patch, loadRecords, can, tenant],
  );

  const setValue = useCallback(
    (key, value) => setState((s) => ({ ...s, values: { ...s.values, [key]: value } })),
    [],
  );

  // ---------------------------------------------------------------- اطلاعات رکورد (خودرو / راننده)

  const changes = useMemo(
    () => recordChanges({ docType, sectionKey: section?.key, def, values, record: selectedRecord, english }),
    [docType, section, def, values, selectedRecord, english],
  );
  const isChecked = (c) => state.recordToggles[c.key] ?? c.defaultOn;

  // ---------------------------------------------------------------- ثبت

  // مقدارهای نهایی برای بازخورد به دستیار (یادگیری)
  const feedbackFields = () => {
    const unit = values.currency || result?.fields?.find((f) => f.kind === 'amount' && f.value?.unit)?.value.unit;
    return Object.fromEntries(def.fields.map((f) => [f.key, toFeedback(f.kind, values[f.key], unit)]));
  };

  // ---------------------------------------------------------------- رکورد جدید از روی سند

  // مقادیر فرم «افزودن خودرو» از کارت / سند خودرو
  const vehiclePrefill = () => {
    const read = Object.fromEntries(
      VEHICLE_UPDATE_FIELDS.map((f) => {
        const field = def.fields.find((x) => x.key === f.key);
        return [f.vehicleField, field ? toVehicleValue(f.key, toFeedback(field.kind, values[f.key])) : null];
      }),
    );
    const vinField = def.fields.find((x) => x.key === 'vin');
    const chassis = read.chassisNumber || (vinField ? toFeedback(vinField.kind, values.vin) : null);
    return {
      plateNumber: read.plateNumber ?? '',
      brand: read.brand ?? '',
      model: read.model ?? '',
      // فرم سال را به تقویم فعال صفحه می‌گیرد
      productionYear: read.productionYear ? gregorianYearToJalali(read.productionYear) : '',
      purchaseDate: null,
      status: '',
      engineNumber: read.engineNumber ?? '',
      chassisNumber: chassis ?? '',
      fuelType: read.fuelType ?? '',
      currentKM: '',
    };
  };

  // مقادیر فرم «افزودن راننده» از گواهینامه. نام: کلمه‌ی اول ⇐ نام، بقیه ⇐ نام خانوادگی
  // (نام مرکب را کاربر در فرم اصلاح می‌کند)
  const driverPrefill = () => {
    const text = (key) => toFeedback('text', values[key]) ?? '';
    const [firstName = '', ...rest] = text('holderName').split(/\s+/).filter(Boolean);
    return {
      personnelCode: '',
      firstName,
      lastName: rest.join(' '),
      nationalCode: text('nationalId'),
      licenseExpireDate: values.expiryDate instanceof Date ? values.expiryDate : null,
      isActive: true,
      mobileNumber: '',
      licenseNumber: text('licenseNumber'),
      description: '',
    };
  };

  // تاریخ میلادی/شمسی فرم ← Date (همان مقدار فرم دستیار)
  const dateOf = (key) => (values[key] instanceof Date ? values[key] : null);

  // مبلغ سند ← تومان (واحد مبالغ برنامه)
  const amountInToman = (key) => {
    const digits = toFeedback('amount', values[key]);
    if (!digits) return '';
    const amount = Number(String(digits).replace(/[^\d]/g, ''));
    const unit = result?.fields?.find((f) => f.key === key)?.value?.unit;
    return String(unit === 'rial' ? Math.round(amount / 10) : amount);
  };

  // بیمه‌نامه: خودرو از روی پلاک / شاسی پیدا می‌شود؛ وضعیت از روی تاریخ پایان
  const insurancePrefill = async () => {
    const vehicle = await findVehicleFor(matchInput);
    const endDate = dateOf('expiryDate');
    return {
      prefill: {
        vehicleId: vehicle?.id ?? null,
        vendorId: null,
        premiumAmount: amountInToman('premium'),
        coverageAmount: '',
        startDate: dateOf('startDate'),
        endDate,
        // InsuranceType: 1 شخص ثالث، 2 بدنه — InsuranceStatus: 1 فعال، 2 منقضی
        insuranceType: { third_party: 1, body: 2 }[values.coverageType] ?? '',
        status: endDate ? (endDate < new Date() ? 2 : 1) : '',
        policyNumber: toFeedback('identifier', values.policyNumber) ?? '',
        description: '',
      },
      vehicleMissing: !vehicle,
    };
  };

  // معاینه فنی — InspectionResult: 1 قبول، 2 رد
  const inspectionPrefill = async () => {
    const vehicle = await findVehicleFor(matchInput);
    return {
      prefill: {
        vehicleId: vehicle?.id ?? null,
        vendorId: null,
        inspectionDate: dateOf('inspectionDate'),
        expiryDate: dateOf('expiryDate'),
        result: { passed: 1, failed: 2 }[values.result] ?? '',
        cost: amountInToman('fee'),
        certificateNumber: toFeedback('identifier', values.certificateNumber) ?? '',
        odometerKM: '',
        description: '',
      },
      vehicleMissing: !vehicle,
    };
  };

  // فاکتور تعمیر / سرویس: خودرو از روی پلاکِ فاکتور (اگر چاپ شده باشد)، وگرنه کاربر انتخاب می‌کند؛
  // تعمیرگاه از روی نام فروشنده پیدا می‌شود
  const servicePrefill = async () => {
    const vendor = await findVendorFor(toFeedback('text', values.seller));
    const vehicle = values.plate ? await findVehicleFor(matchInput) : null;
    return {
      prefill: {
        vehicleId: vehicle?.id ?? null,
        vendorId: vendor?.id ?? null,
        serviceTypeId: null,
        serviceDate: dateOf('invoiceDate'),
        odometerKM: '',
        cost: amountInToman('total'),
        invoiceNumber: toFeedback('identifier', values.invoiceNumber) ?? '',
      },
      vehicleMissing: !vehicle,
      vendorMissing: !vendor,
    };
  };

  // رسید سوخت: خودرو از روی پلاک (اگر چاپ شده باشد)، نوع سوخت از رسید؛ کیلومتر را کاربر وارد می‌کند.
  // اگر نرخ هر لیتر چاپ نشده باشد از «مبلغ ÷ لیتر» به دست می‌آید. هزینه‌ی سوخت فرم هزینه ندارد.
  const fuelPrefill = async () => {
    const vehicle = values.plate ? await findVehicleFor(matchInput) : null;
    const liters = Number(toFeedback('quantity', values.fuelLiters)) || null;
    let unitPrice = amountInToman('unitPrice');
    if (!unitPrice && liters) {
      const total = Number(amountInToman('total'));
      if (total) unitPrice = String(Math.round(total / liters));
    }
    return {
      prefill: {
        vehicleId: vehicle?.id ?? null,
        driverId: null,
        fuelAmount: liters ? String(liters) : '',
        unitPrice,
        fuelDate: dateOf('invoiceDate'),
        fullTank: null,
        odometerKM: '',
        // FuelType برنامه: 1 بنزین، 2 گازوئیل، 3 گاز/دوگانه‌سوز، 4 برقی (همان نگاشت خودرو)
        fuelType: toVehicleValue('fuelType', values.fuelType) ?? '',
        fuelStationName: toFeedback('text', values.seller) ?? '',
        invoiceNumber: toFeedback('identifier', values.invoiceNumber) ?? '',
      },
      vehicleMissing: !vehicle,
    };
  };

  // فاکتور لاستیک: فرم لاستیک فقط تاریخ خرید را از فاکتور می‌گیرد؛ مبلغ کل، تامین‌کننده و
  // شماره‌ی فاکتور برای فرم هزینه‌ی بعدی نگه داشته می‌شود
  const tirePrefill = async () => {
    const vendor = await findVendorFor(toFeedback('text', values.seller));
    return {
      prefill: {
        brand: toFeedback('text', values.tireBrand) ?? '',
        model: '',
        serialNumber: '',
        size: toFeedback('free', values.tireSize) ?? '',
        purchaseDate: dateOf('invoiceDate'),
        // قیمت یک حلقه (فی)؛ مبلغ کل فاکتور برای فرم هزینه می‌ماند
        purchasePrice: amountInToman('unitPrice'),
        isActive: true,
      },
      expenseHint: {
        amount: amountInToman('total'),
        vendorId: vendor?.id ?? null,
        invoiceNumber: toFeedback('identifier', values.invoiceNumber) ?? '',
      },
    };
  };

  // بارنامه: خودرو از روی پلاک، مبالغ به تومان، وزن به کیلوگرم
  const waybillPrefill = async () => {
    const vehicle = values.plate ? await findVehicleFor(matchInput) : null;
    const text = (key) => toFeedback('text', values[key]) ?? '';
    const number = (key) => {
      const raw = toFeedback('count', values[key]);
      return raw ? String(Number(String(raw).replace(/[^\d.]/g, '')) || '') : '';
    };
    return {
      prefill: {
        waybillNumber: toFeedback('identifier', values.waybillNumber) ?? '',
        serial: text('serial'),
        issueDate: dateOf('issueDate'),
        carrierCompany: text('carrierCompany'),
        senderName: text('senderName'),
        senderPhone: toFeedback('identifier', values.senderPhone) ?? '',
        receiverName: text('receiverName'),
        receiverPhone: toFeedback('identifier', values.receiverPhone) ?? '',
        origin: text('origin'),
        destination: text('destination'),
        cargoType: text('cargoType'),
        packageCount: number('packageCount'),
        packagingType: text('packagingType'),
        weightKg: number('weightKg'),
        declaredValue: amountInToman('declaredValue'),
        freightAmount: amountInToman('freightAmount'),
        vehicleId: vehicle?.id ?? null,
        driverId: null,
        missionId: null,
        status: 'Issued',
        deliveredAt: null,
        notes: '',
      },
      vehicleMissing: !vehicle,
    };
  };

  const CREATE_TARGETS = {
    waybills: {
      types: ['waybill'],
      permission: 'Waybill.Create',
      path: '/waybills/create',
      prefill: waybillPrefill,
      button: 'ثبت بارنامه‌ی جدید',
      notFound: 'این بارنامه در برنامه ثبت نشده است. از روی این سند بارنامه‌ی جدید ثبت کنید، یا اگر ثبت شده آن را از فهرست زیر انتخاب کنید.',
      exists: 'این بارنامه قبلاً ثبت شده است ({{reason}}): {{record}}. سند به همین بارنامه پیوست می‌شود.',
    },
    vehicles: {
      types: VEHICLE_DOCUMENT_TYPES,
      permission: 'Vehicle.Create',
      path: '/fleet/vehicles/create',
      prefill: vehiclePrefill,
      button: 'ایجاد خودروی جدید',
      notFound: 'این خودرو در برنامه ثبت نشده است. از روی این سند خودروی جدید بسازید، یا اگر ثبت شده آن را از فهرست زیر انتخاب کنید.',
      exists: 'این خودرو قبلاً ثبت شده است ({{reason}}): {{record}}. سند به همین خودرو پیوست می‌شود.',
    },
    drivers: {
      types: ['driver_license'],
      permission: 'Driver.Create',
      path: '/drivers/create',
      prefill: driverPrefill,
      button: 'ایجاد راننده‌ی جدید',
      notFound: 'این راننده در برنامه ثبت نشده است. از روی این گواهینامه راننده‌ی جدید بسازید، یا اگر ثبت شده او را از فهرست زیر انتخاب کنید.',
      exists: 'این راننده قبلاً ثبت شده است ({{reason}}): {{record}}. سند به همین راننده پیوست می‌شود.',
    },
    insurances: {
      types: ['insurance_policy'],
      permission: 'Accident.Create',
      path: '/insurances/create',
      prefill: insurancePrefill,
      button: 'ثبت بیمه‌نامه‌ی جدید',
      notFound: 'این بیمه‌نامه در برنامه ثبت نشده است. از روی این سند بیمه‌نامه‌ی جدید ثبت کنید، یا اگر ثبت شده آن را از فهرست زیر انتخاب کنید.',
      exists: 'این بیمه‌نامه قبلاً ثبت شده است ({{reason}}): {{record}}. سند به همین بیمه‌نامه پیوست می‌شود.',
    },
    inspections: {
      types: ['technical_inspection'],
      permission: 'Accident.Create',
      path: '/inspections/create',
      prefill: inspectionPrefill,
      button: 'ثبت معاینه‌ی فنی جدید',
      notFound: 'این معاینه‌ی فنی در برنامه ثبت نشده است. از روی این برگ معاینه‌ی جدید ثبت کنید، یا اگر ثبت شده آن را از فهرست زیر انتخاب کنید.',
      exists: 'این معاینه‌ی فنی قبلاً ثبت شده است ({{reason}}): {{record}}. سند به همین معاینه پیوست می‌شود.',
    },
    services: {
      types: ['invoice'],
      permission: 'VehicleService.Create',
      path: '/services/create',
      prefill: servicePrefill,
      button: 'ثبت سرویس جدید',
      notFound: 'این فاکتور در سرویس‌ها ثبت نشده است. از روی آن سرویس جدید ثبت کنید، یا اگر ثبت شده آن را از فهرست زیر انتخاب کنید.',
      exists: 'این فاکتور قبلاً ثبت شده است ({{reason}}): {{record}}. سند به همین سرویس پیوست می‌شود.',
    },
    tires: {
      types: ['invoice'],
      permission: 'Tire.Create',
      path: '/tires/create',
      prefill: tirePrefill,
      button: 'ثبت لاستیک جدید',
      notFound: 'از روی این فاکتور لاستیک جدید ثبت کنید؛ پس از آن فرم هزینه‌ی همین فاکتور باز می‌شود. اگر لاستیک ثبت شده، آن را از فهرست زیر انتخاب کنید.',
      exists: '',
    },
    fuelRecords: {
      types: ['invoice'],
      permission: 'FuelRecord.Create',
      path: '/fuelrecords/create',
      prefill: fuelPrefill,
      button: 'ثبت سوخت‌گیری جدید',
      notFound: 'این رسید در سوخت‌گیری‌ها ثبت نشده است. از روی آن سوخت‌گیری جدید ثبت کنید، یا اگر ثبت شده آن را از فهرست زیر انتخاب کنید.',
      exists: 'این رسید قبلاً ثبت شده است ({{reason}}): {{record}}. سند به همین سوخت‌گیری پیوست می‌شود.',
    },
  };
  const createTarget = CREATE_TARGETS[section?.key];
  const canCreate = !!createTarget && createTarget.types.includes(docType) && can(createTarget.permission);

  // ✅ فرم «افزودن …» با مقادیر سند باز می‌شود؛ کاربر بقیه را کامل و ذخیره می‌کند و همان‌جا
  // سند به رکورد تازه پیوست می‌شود (VehicleCreatePage / DriverCreatePage)
  const createFromDocument = async () => {
    // خودرو / راننده: مقادیر مستقیم؛ بیمه‌نامه / معاینه: { prefill, vehicleMissing } (پس از یافتن خودرو)
    const built = await createTarget.prefill();
    const { prefill, vehicleMissing = false, vendorMissing = false, expenseHint = null } = built.prefill
      ? built
      : { prefill: built };
    setPendingDocument({
      section: section.key,
      prefill,
      vehicleMissing,
      vendorMissing,
      expenseHint,
      file,
      category: section.category,
      ...attachmentDates(values),
      analysisId: result?.analysisId,
      documentType: docType,
      feedbackFields: feedbackFields(),
    });
    handleClose();
    navigate(createTarget.path);
  };

  const handleSave = async () => {
    if (!section || !selectedRecord || !def) return;
    patch({ step: 'saving', saveError: null });

    try {
      await attachmentApi.uploadAttachment({
        ownerType: section.ownerType,
        ownerId: selectedRecord.id,
        category: section.category,
        ...attachmentDates(values),
        file,
      });
    } catch (error) {
      patch({ step: 'review', saveError: error.response?.data?.message || t('ثبت سند انجام نشد.') });
      return;
    }

    // اطلاعات خودرو / راننده (فقط موارد تیک‌خورده)
    const applied = changes.filter((c) => state.recordToggles[c.key] ?? c.defaultOn);
    let recordResult = null;
    if (applied.length) {
      const update = await saveRecordChanges(section.key, selectedRecord.id, applied);
      recordResult = update.success ? 'updated' : update.errors?.[0] || t(RECORD_UPDATE_DONE[section.key].fail);
    }

    // بازخورد برای یادگیری دستیار (اگر نرسد، سند ثبت شده و مشکلی نیست)
    if (result?.analysisId) {
      await assistantApi.sendFeedback({
        analysisId: result.analysisId,
        documentType: docType,
        fields: feedbackFields(),
      });
    }

    patch({ step: 'done', saved: { section, record: selectedRecord, recordResult } });
  };

  // ---------------------------------------------------------------- نمایش

  // خوانش داخلی کامل نبود (کمکِ بیرونی لازم بود) و سوپرادمین آن را برای این سازمان مجاز کرده
  const canOfferCloud =
    !state.cloudTried && result?.cloud?.reason === 'not-allowed' && !!tenant?.documentCloudReadingEnabled;

  const notices = (result?.questions ?? []).filter((q) => ['documentQuality', 'documentSide'].includes(q.field));
  const questionFor = (key) => result?.questions?.find((q) => q.field === key);
  const resultField = (key) => (result?.documentType?.value === docType ? result.fields.find((f) => f.key === key) : null);
  const typeLabel = (d) => (english ? d.labelEn : d.label);

  const renderPick = () => (
    <Stack spacing={2} alignItems="center" sx={{ py: 4, textAlign: 'center' }}>
      <AutoAwesomeIcon color="primary" sx={{ fontSize: 48 }} />
      <Typography variant="sectionTitle">{t('سند را به دستیار بدهید')}</Typography>
      <Typography variant="bodyText" color="text.secondary" sx={{ maxWidth: 520 }}>
        {t(
          'گواهینامه، کارت یا سند خودرو، بیمه‌نامه، برگ معاینه فنی یا فاکتور؛ دستیار نوع سند و بخش مربوطش را تشخیص می‌دهد و اطلاعاتش را برای بررسی شما پیشنهاد می‌کند.',
        )}
      </Typography>
      <Button variant="contained" component="label" startIcon={<UploadFileIcon />} size="large">
        {t('انتخاب فایل')}
        <input
          hidden
          type="file"
          accept={READABLE_EXTENSIONS.join(',')}
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </Button>
      <Typography variant="meta" color="text.secondary">
        {t('تصویر (JPG، PNG، WebP) یا PDF')}
      </Typography>
      {state.error && <Alert severity="error">{state.error}</Alert>}
    </Stack>
  );

  const renderReading = () => (
    <Stack spacing={2} alignItems="center" sx={{ py: 6, textAlign: 'center' }}>
      <CircularProgress />
      <Typography variant="bodyText">
        {state.readingCloud
          ? t('هوش مصنوعی بیرونی در حال خواندن سند است…')
          : t('دستیار در حال خواندن سند است…')}
      </Typography>
      <Typography variant="meta" color="text.secondary">
        {t('ممکن است تا یک دقیقه طول بکشد.')}
      </Typography>
    </Stack>
  );

  const renderPreview = () =>
    file?.type === 'application/pdf' ? (
      <Box component="iframe" src={previewUrl} title={file.name} sx={{ width: '100%', height: 520, border: 0 }} />
    ) : (
      <Box
        component="img"
        src={previewUrl}
        alt={file?.name}
        sx={{ width: '100%', maxHeight: 520, objectFit: 'contain', borderRadius: 1, bgcolor: 'action.hover' }}
      />
    );

  const renderReview = () => (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 5 }}>
        <Box sx={{ position: { md: 'sticky' }, top: 0 }}>{renderPreview()}</Box>
      </Grid>

      <Grid size={{ xs: 12, md: 7 }}>
        <Stack spacing={2}>
          {canOfferCloud && (
            <Alert
              severity="info"
              icon={<CloudOutlinedIcon />}
              action={
                <Button color="inherit" size="small" onClick={readWithCloud}>
                  {t('خواندن با هوش مصنوعی بیرونی')}
                </Button>
              }
            >
              {t('خوانش داخلی همه‌ی اطلاعات را با اطمینان پیدا نکرد. سند برای خواندن دقیق‌تر به هوش مصنوعی بیرونی فرستاده شود؟')}
            </Alert>
          )}
          {state.cloudError && <Alert severity="warning">{state.cloudError}</Alert>}
          {notices.map((q) => (
            <Alert key={q.field} severity="warning">
              {english ? q.textEn : q.text}
            </Alert>
          ))}

          <Stack direction="row" spacing={1} alignItems="center" useFlexGap flexWrap="wrap">
            <TextField
              select
              size="small"
              label={t('نوع سند')}
              value={docType}
              onChange={(e) => changeType(e.target.value)}
              color={result?.documentType?.needsReview || !docType ? 'warning' : undefined}
              focused={result?.documentType?.needsReview || !docType || undefined}
              sx={{ minWidth: 240 }}
            >
              {(typeDefs ?? []).map((d) => (
                <MenuItem key={d.key} value={d.key}>
                  {typeLabel(d)}
                </MenuItem>
              ))}
            </TextField>
            {result?.cloud?.used && (
              <Chip size="small" variant="outlined" icon={<CloudOutlinedIcon />} label={t('خوانش ابری')} />
            )}
          </Stack>

          {!docType && (
            <Alert severity="info">{t('دستیار نوع این سند را تشخیص نداد؛ لطفاً نوع آن را انتخاب کنید.')}</Alert>
          )}

          {def && (
            <Grid container spacing={1}>
              {def.fields.map((f) => (
                <Grid key={f.key} size={{ xs: 12, sm: 6 }}>
                  <FieldEditor
                    field={f}
                    result={resultField(f.key)}
                    question={questionFor(f.key)}
                    value={values[f.key]}
                    onChange={(v) => setValue(f.key, v)}
                  />
                </Grid>
              ))}
            </Grid>
          )}

          {docType && renderFiling()}

          {state.saveError && <Alert severity="error">{state.saveError}</Alert>}
        </Stack>
      </Grid>
    </Grid>
  );

  const renderFiling = () => {
    if (!allSectionsForType.length) return null;
    if (!sections.length)
      return <Alert severity="warning">{t('شما اجازه‌ی ثبت سند در بخش مربوط به این سند را ندارید.')}</Alert>;

    return (
      <Stack spacing={1.5} sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography variant="cardTitle">{t('ثبت در برنامه')}</Typography>

        {canCreate && suggestion && (
          <Alert severity="warning">
            {t(createTarget.exists, {
              reason: t(suggestion.reason),
              record: section.recordLabel(suggestion.record),
            })}
          </Alert>
        )}
        {canCreate && !suggestion && !state.recordsLoading && (
          <Alert
            severity="info"
            action={
              <Button color="inherit" size="small" onClick={createFromDocument}>
                {t(createTarget.button)}
              </Button>
            }
          >
            {t(createTarget.notFound)}
          </Alert>
        )}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <TextField
            select
            size="small"
            label={t('بخش')}
            value={section?.key ?? ''}
            onChange={(e) => loadRecords(sections.find((s) => s.key === e.target.value))}
            sx={{ minWidth: 200 }}
            disabled={sections.length < 2}
          >
            {sections.map((s) => (
              <MenuItem key={s.key} value={s.key}>
                {t(s.label)}
              </MenuItem>
            ))}
          </TextField>

          <Autocomplete
            fullWidth
            size="small"
            loading={state.recordsLoading}
            options={orderedRecords}
            value={selectedRecord}
            onChange={(_, record) => patch({ recordId: record?.id ?? -1 })}
            getOptionLabel={(r) => section?.recordLabel(r) || `#${r.id}`}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            renderInput={(params) => (
              <TextField
                {...params}
                label={t('رکورد')}
                helperText={
                  suggestion && selectedRecord?.id === suggestion.record.id
                    ? t('پیشنهاد دستیار بر اساس {{reason}}', { reason: t(suggestion.reason) })
                    : undefined
                }
              />
            )}
          />
        </Stack>

        {changes.length > 0 && (
          <Box>
            <Typography variant="meta" color="text.secondary">
              {t(RECORD_UPDATE_TITLE[section.key])}
            </Typography>
            {changes.map((c) => (
              <FormControlLabel
                key={c.key}
                sx={{ display: 'flex' }}
                control={
                  <Checkbox
                    size="small"
                    checked={isChecked(c)}
                    onChange={(e) => patch({ recordToggles: { ...state.recordToggles, [c.key]: e.target.checked } })}
                  />
                }
                label={t('{{field}}: {{from}} ← {{to}}', {
                  field: t(c.label),
                  from: c.from || '—',
                  to: c.to,
                })}
              />
            ))}
          </Box>
        )}
      </Stack>
    );
  };

  const renderDone = () => {
    const { saved } = state;
    return (
      <Stack spacing={2} sx={{ py: 2 }}>
        <Alert severity="success">
          {t('سند در «{{section}}» برای «{{record}}» ثبت شد.', {
            section: t(saved.section.label),
            record: saved.section.recordLabel(saved.record),
          })}
        </Alert>
        {saved.recordResult === 'updated' && (
          <Alert severity="success">{t(RECORD_UPDATE_DONE[saved.section.key].ok)}</Alert>
        )}
        {saved.recordResult && saved.recordResult !== 'updated' && (
          <Alert severity="warning">{saved.recordResult}</Alert>
        )}
      </Stack>
    );
  };

  const actions = {
    review: (
      <>
        <Button onClick={reset}>{t('سند دیگر')}</Button>
        <Button variant="contained" onClick={handleSave} disabled={!def || !section || !selectedRecord}>
          {t('تأیید و ثبت سند')}
        </Button>
      </>
    ),
    saving: (
      <Button variant="contained" disabled startIcon={<CircularProgress size={16} />}>
        {t('در حال ثبت…')}
      </Button>
    ),
    done: state.saved && (
      <>
        <Button
          onClick={() => {
            const path = state.saved.section.editPath(state.saved.record.id);
            handleClose();
            navigate(path);
          }}
        >
          {t('مشاهده رکورد')}
        </Button>
        <Button onClick={reset}>{t('سند دیگر')}</Button>
        <Button variant="contained" onClick={handleClose}>
          {t('بستن')}
        </Button>
      </>
    ),
  }[step];

  return (
    <AppDialog
      open={open}
      onClose={step === 'reading' || step === 'saving' ? undefined : handleClose}
      title="دستیار هوش مصنوعی"
      maxWidth={step === 'review' || step === 'saving' ? 'lg' : 'sm'}
      actions={actions}
    >
      {step === 'pick' && renderPick()}
      {step === 'reading' && renderReading()}
      {(step === 'review' || step === 'saving') && renderReview()}
      {step === 'done' && renderDone()}
    </AppDialog>
  );
};

export default memo(DocumentAssistantDialog);
