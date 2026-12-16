import { useEffect, useState } from 'react';

import { getConversationalConfig } from '../api/conversationalEntryApi';

// ✅ تنظیم مؤثر «ورود با گفتگو» برای کاربر واردشده (یک درخواست برای همه‌ی فرم‌ها؛ ۵ دقیقه در حافظه)
const TTL_MS = 5 * 60 * 1000;
let cached = null;
let cachedAt = 0;
let inflight = null;

const OFF = { enabled: false, engine: 'Local', forms: [] };

export const loadConversationalConfig = () => {
  if (cached && Date.now() - cachedAt < TTL_MS) return Promise.resolve(cached);
  if (!inflight) {
    inflight = getConversationalConfig()
      .then((config) => {
        cached = { ...OFF, ...config };
        cachedAt = Date.now();
        return cached;
      })
      .catch(() => OFF)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
};

// پس از تغییر تنظیمات (سوپرادمین یا مدیر سازمان) تا فرم‌ها فوراً وضعیت تازه را بگیرند
export const invalidateConversationalConfig = () => {
  cached = null;
  cachedAt = 0;
};

const useConversationalEntry = (formKey) => {
  const [config, setConfig] = useState(cached ?? null);

  useEffect(() => {
    let active = true;
    loadConversationalConfig().then((value) => active && setConfig(value));
    return () => {
      active = false;
    };
  }, []);

  return {
    ready: !!config,
    enabled: !!config?.enabled && (config.forms ?? []).includes(formKey),
    engine: config?.engine ?? 'Local',
  };
};

export default useConversationalEntry;
