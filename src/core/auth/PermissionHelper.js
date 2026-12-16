// ✅ توکنی که فقط یک Permission دارد (مثل راننده یا بازاریاب) آن را به‌صورت رشته می‌دهد، نه آرایه؛
// بدون این تبدیل، includes روی رشته «زیررشته» را بررسی می‌کرد.
export const toList = (value) => (Array.isArray(value) ? value : value ? [value] : []);

export const hasPermission = (user, permission) => {
  if (!user) {
    return false;
  }

  return toList(user.Permission).includes(permission);
};

export const hasAnyPermission = (user, permissions = []) => {
  if (!user) {
    return false;
  }

  const current = toList(user.Permission);

  return permissions.some((item) => current.includes(item));
};

export const hasAllPermissions = (user, permissions = []) => {
  if (!user) {
    return false;
  }

  const current = toList(user.Permission);

  return permissions.every((item) => current.includes(item));
};
