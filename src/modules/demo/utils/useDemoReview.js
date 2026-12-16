import { useCallback, useMemo, useState } from 'react';

const EMPTY = new Set();

export const DEMO_REVIEW_NOTE = 'در دمو «تکمیل شد» فقط برای شما و تا شروع دوباره‌ی دمو است و ذخیره نمی‌شود.';

// ✅ «تکمیل شد» در دمو: فقط در مرورگر همین بازدیدکننده و تا شروع دوباره‌ی دمو (چیزی در پایگاه داده‌ی دمو عوض نمی‌شود).
// items: فهرست با needsReview؛ keyOf: کلید یکتای هر ردیف (دمو شناسه‌ی پایگاه داده نمی‌فرستد)
const useDemoReview = (items, keyOf, restartToken) => {
  const [state, setState] = useState({ token: restartToken, done: EMPTY });
  const [reviewOnly, setReviewOnly] = useState(false);
  const done = state.token === restartToken ? state.done : EMPTY;

  const isPending = useCallback((item) => !!item.needsReview && !done.has(keyOf(item)), [done, keyOf]);
  const pending = useMemo(() => (items ?? []).filter(isPending), [items, isPending]);
  const filtering = reviewOnly && pending.length > 0;

  const complete = useCallback(
    (item) =>
      setState((current) => {
        const base = current.token === restartToken ? current.done : EMPTY;
        return { token: restartToken, done: new Set(base).add(keyOf(item)) };
      }),
    [keyOf, restartToken],
  );

  return {
    pendingCount: pending.length,
    filtering,
    toggleReviewOnly: () => setReviewOnly((value) => !value),
    visible: filtering ? pending : items ?? [],
    isPending,
    complete,
  };
};

export default useDemoReview;
