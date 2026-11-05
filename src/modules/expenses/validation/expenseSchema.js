import { required, minLength, maxLength, nonNegative } from '@/validation';

export const expenseSchema = {
  vehicleId: [required(' نام خودرو الزامی است')],

  expenseTypeId: [required('نوع هزینه الزامی  ')],

  amount: [
    required('مقدار هزینه  الزامی است'),
    minLength(0, ' مقدار معتبر نیست'),
    nonNegative('مقدار هزینه نمی‌تواند منفی باشد'),
  ],

  expenseDate: [required('تاریخ   هزینه الزامی است')],

  // ✅ در پایگاه داده الزامی است (حداکثر ۲۰ کاراکتر)
  invoiceNumber: [
    required('شماره فاکتور الزامی است.'),
    maxLength(20, 'شماره فاکتور حداکثر ۲۰ کاراکتر است.'),
  ],
};

export default expenseSchema;
