// ✅ همان مقادیر enum سمت سرور (Domain/Enums/WaybillEnums.cs؛ به‌صورت متن)
export const WAYBILL_STATUS = { ISSUED: 'Issued', IN_TRANSIT: 'InTransit', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' };

export const waybillStatusOptions = [
  { value: 'Issued', label: 'صادرشده' },
  { value: 'InTransit', label: 'در راه' },
  { value: 'Delivered', label: 'تحویل‌شده' },
  { value: 'Cancelled', label: 'ابطال‌شده' },
];

export const waybillStatusLabel = (value) => waybillStatusOptions.find((o) => o.value === value)?.label ?? '—';

export const WAYBILL_STATUS_COLOR = { Issued: 'info', InTransit: 'warning', Delivered: 'success', Cancelled: 'default' };

export const waybillSourceLabel = (value) => (value === 'DriverApp' ? 'برنامه‌ی راننده' : 'دفتر');

export const defaultWaybillValues = {
  waybillNumber: '',
  serial: '',
  issueDate: null,
  carrierCompany: '',
  senderName: '',
  senderPhone: '',
  receiverName: '',
  receiverPhone: '',
  origin: '',
  destination: '',
  cargoType: '',
  packageCount: '',
  packagingType: '',
  weightKg: '',
  declaredValue: '',
  freightAmount: '',
  vehicleId: null,
  driverId: null,
  missionId: null,
  status: 'Issued',
  deliveredAt: null,
  notes: '',
};

// اعداد خالی ⇐ null (سرور عدد یا null می‌خواهد)
const NUMERIC = ['packageCount', 'weightKg', 'declaredValue', 'freightAmount'];
export const toWaybillPayload = (values) => {
  const payload = { ...values };
  NUMERIC.forEach((key) => {
    const raw = String(payload[key] ?? '')
      .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .replace(/[,٬\s]/g, '');
    payload[key] = raw === '' ? null : Number(raw);
  });
  if (payload.status !== 'Delivered') payload.deliveredAt = null;
  return payload;
};

export const waybillSchema = {
  waybillNumber: [(v) => (String(v ?? '').trim() ? null : 'شماره‌ی بارنامه الزامی است')],
  issueDate: [(v) => (v ? null : 'تاریخ صدور الزامی است')],
  vehicleId: [(v) => (v ? null : 'انتخاب خودرو الزامی است')],
  weightKg: [
    (v) => {
      if (v === '' || v == null) return null;
      const n = Number(String(v).replace(/[,٬]/g, ''));
      return n > 0 && n <= 200000 ? null : 'وزن باید بین ۰ تا ۲۰۰٬۰۰۰ کیلوگرم باشد';
    },
  ],
};
