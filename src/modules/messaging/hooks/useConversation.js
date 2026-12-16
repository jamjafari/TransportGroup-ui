import { useCallback, useEffect, useRef, useState } from 'react';

import toApiError from '@/services/apiError';

const newMessageId = () =>
  globalThis.crypto?.randomUUID?.() ?? `m-${Date.now()}-${Math.random().toString(16).slice(2)}`;

// ✅ یک گفت‌وگو: بارگذاری، تازه‌سازی دوره‌ای (فقط وقتی برگه دیده می‌شود)، علامت خوانده‌شده و ارسال با شناسه‌ی ثابت.
// incoming: پیام‌هایی که از طرف مقابل آمده‌اند ('driver' برای دیسپچ، 'dispatch' برای راننده)
const useConversation = ({ load, send, markRead, incoming, pollMs = 15000, enabled = true }) => {
  const [messages, setMessages] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);
  const pending = useRef(null);   // { id, body } — تلاش دوباره با همان شناسه

  const refresh = useCallback(async () => {
    const response = await load();
    if (!response.success) {
      setError(toApiError(response, 'پیام‌ها بارگذاری نشد.').message);
      return;
    }
    setError(null);
    setLoaded(true);
    const list = response.data ?? [];
    setMessages(list);
    if (list.some((m) => m.from === incoming && !m.read)) markRead();
  }, [load, markRead, incoming]);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    const tick = () => {
      if (active && document.visibilityState === 'visible') refresh();
    };
    const first = setTimeout(() => active && refresh(), 0);
    const timer = setInterval(tick, pollMs);
    document.addEventListener('visibilitychange', tick);
    return () => {
      active = false;
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [enabled, refresh, pollMs]);

  // نتیجه: true = ارسال شد؛ false = خطا (متن در فرم می‌ماند و تلاش دوباره همان شناسه را دارد)
  const sendMessage = useCallback(async ({ body, templateKey, missionId }) => {
    const id = pending.current?.body === body ? pending.current.id : newMessageId();
    pending.current = { id, body };
    const response = await send({ body, templateKey: templateKey ?? null, missionId: missionId ?? null, clientMessageId: id });
    if (!response.success) {
      setError(toApiError(response, 'پیام ارسال نشد؛ اتصال را بررسی کنید و دوباره بفرستید.').message);
      return false;
    }
    pending.current = null;
    setError(null);
    setMessages((current) => (current.some((m) => m.id === response.data.id) ? current : [...current, response.data]));
    return true;
  }, [send]);

  return { messages, loaded, error, refresh, sendMessage, clearError: () => setError(null) };
};

export default useConversation;
