import { required, phone, email } from '@/validation';

const landline = (message) => (value) => {
  if (!value) return null;
  const digits = String(value).replace(/[\s-]/g, '');
  return /^0\d{10}$/.test(digits) || /^\d{8}$/.test(digits) ? null : message;
};

export const vendorSchema = {
  vendorName: [required(' نام تامین کننده الزامی است')],
  mobileNumber: [
    required('شماره موبایل الزامی است'),
    phone('شماره موبایل صحیح نیست'),
  ],
  // تلفن ثابت: با کد شهر (۰۲۱۴۴۵۵۶۶۷۷) یا ۸ رقمی محلی؛ موبایل هم پذیرفته است
  phoneNumber: [landline('شماره تلفن صحیح نیست')],

  email: [email('ایمیل صحیح نیست')],
};

export default vendorSchema;
