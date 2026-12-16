// ✅ همان مقادیر enum سمت سرور (Domain/Enums/TrafficFineEnums.cs)
export const TRAFFIC_FINE_STATUS = { UNPAID: 1, PAID: 2, OBJECTED: 3, CANCELLED: 4 };
export const FINE_PAYER = { COMPANY: 1, DRIVER: 2 };

// مقادیر اولیه‌ی فرم جریمه (فرم ایجاد و پایه‌ی فرم ویرایش)
export const defaultFineValues = {
  vehicleId: null,
  driverId: null,
  missionId: null,
  violationType: '',
  violationDate: null,
  violationTime: null,
  location: '',
  amount: '',
  ticketNumber: '',
  negativePoints: '',
  status: TRAFFIC_FINE_STATUS.UNPAID,
  dueDate: null,
  paidDate: null,
  paidBy: null,
  description: '',
};

export const violationTypeOptions = [
  { value: 1, label: 'سرعت غیرمجاز' },
  { value: 2, label: 'عبور از چراغ قرمز' },
  { value: 3, label: 'توقف ممنوع' },
  { value: 4, label: 'نبستن کمربند ایمنی' },
  { value: 5, label: 'استفاده از تلفن همراه' },
  { value: 6, label: 'سبقت غیرمجاز' },
  { value: 7, label: 'حرکت خلاف جهت' },
  { value: 8, label: 'اضافه‌بار' },
  { value: 9, label: 'نقص مدارک (معاینه، بیمه، گواهینامه)' },
  { value: 99, label: 'سایر تخلفات' },
];

export const fineStatusOptions = [
  { value: TRAFFIC_FINE_STATUS.UNPAID, label: 'پرداخت‌نشده' },
  { value: TRAFFIC_FINE_STATUS.PAID, label: 'پرداخت‌شده' },
  { value: TRAFFIC_FINE_STATUS.OBJECTED, label: 'اعتراض‌شده' },
  { value: TRAFFIC_FINE_STATUS.CANCELLED, label: 'ابطال‌شده' },
];

export const finePayerOptions = [
  { value: FINE_PAYER.COMPANY, label: 'شرکت' },
  { value: FINE_PAYER.DRIVER, label: 'راننده (کسر از حقوق)' },
];

// ⚠️ مقادیر همان AttachmentCategory سرور است (۱ تا ۴ معنای بیمه‌نامه/معاینه/سند/گواهینامه دارند)،
// پس برای جریمه فقط «عکس» و «سایر» به کار می‌رود. نوع سند را در نام فایل یا توضیح جریمه مشخص کنید.
export const fineAttachmentCategoryOptions = [
  { value: 5, label: 'تصویر قبض، رسید یا مدرک' },
  { value: 0, label: 'سایر' },
];

const labelOf = (options, value) => options.find((o) => o.value === value)?.label ?? '—';
export const violationTypeLabel = (value) => labelOf(violationTypeOptions, value);
export const fineStatusLabel = (value) => labelOf(fineStatusOptions, value);
export const finePayerLabel = (value) => labelOf(finePayerOptions, value);

// کلید StatusChip؛ «معوق» از سرور می‌آید (پرداخت‌نشده‌ی گذشته از مهلت)
export const fineStatusChipKey = (status, isOverdue) => {
  if (isOverdue) return 'Overdue';
  switch (status) {
    case TRAFFIC_FINE_STATUS.PAID:
      return 'FinePaid';
    case TRAFFIC_FINE_STATUS.OBJECTED:
      return 'FineObjected';
    case TRAFFIC_FINE_STATUS.CANCELLED:
      return 'Cancelled';
    default:
      return 'FineUnpaid';
  }
};
