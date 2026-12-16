import { COMMERCIAL_ENABLED } from '@/config/features';

// isFeatureEnabled (اختیاری): آیتم‌هایی با `feature` فقط وقتی قابلیت برای سازمان روشن است نمایش داده می‌شوند
// commercial: true ⇐ فقط نسخه‌ی اینترنت | commercial: false ⇐ فقط نسخه‌ی اینترانت (بدون بخش تجاری)
export const filterMenuByPermission = (items, can, isFeatureEnabled = () => true) => {
  return items
    .filter((item) => {
      if (item.commercial === true && !COMMERCIAL_ENABLED) return false;
      if (item.commercial === false && COMMERCIAL_ENABLED) return false;
      if (item.feature && !isFeatureEnabled(item.feature)) {
        return false;
      }

      if (!item.permission) {
        return true;
      }

      return can(item.permission);
    })
    .map((item) => {
      if (!item.children) {
        return item;
      }

      const children = filterMenuByPermission(item.children, can, isFeatureEnabled);

      if (children.length === 0) {
        return null;
      }

      return {
        ...item,
        children,
      };
    })
    .filter(Boolean);
};
