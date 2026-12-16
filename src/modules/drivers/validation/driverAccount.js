// ✅ راننده با گوشی خودش وارد می‌شود و رمز دقیقاً مقایسه می‌شود؛ رقم فارسی «۱۲۳» با «123» یکی نیست.
// پس رقم فارسی/عربی همان‌جا به انگلیسی تبدیل می‌شود و بقیه‌ی مشکل‌ها پیام جدا زیر همان فیلد دارند (همان قواعد سرور).
export const toLatinDigits = (value) =>
  value.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));

export const validateDriverAccount = ({ userName, password }) => {
  const errors = {};
  if (!userName) errors.userName = 'نام کاربری را وارد کنید.';
  else if (userName.length < 3) errors.userName = 'نام کاربری باید حداقل ۳ کاراکتر باشد.';
  else if (userName.length > 50) errors.userName = 'نام کاربری نباید بیشتر از ۵۰ کاراکتر باشد.';
  else if (!/^[A-Za-z0-9._-]+$/.test(userName))
    errors.userName = 'نام کاربری فقط می‌تواند حروف و رقم انگلیسی و . _ - داشته باشد (بدون فاصله و بدون حروف یا رقم فارسی).';

  if (!password) errors.password = 'رمز عبور اولیه را وارد کنید.';
  else if (password.length < 6) errors.password = 'رمز عبور باید حداقل ۶ کاراکتر باشد.';
  else if (password.length > 128) errors.password = 'رمز عبور نباید بیشتر از ۱۲۸ کاراکتر باشد.';
  else if (/\s/.test(password)) errors.password = 'رمز عبور نباید فاصله داشته باشد.';
  else if (!/^[!-~]+$/.test(password))
    errors.password = 'رمز عبور فقط می‌تواند حروف و رقم انگلیسی و علامت‌ها را داشته باشد. صفحه‌کلید را انگلیسی کنید؛ رقم یا حرف فارسی در گوشی راننده پذیرفته نمی‌شود.';
  return errors;
};
