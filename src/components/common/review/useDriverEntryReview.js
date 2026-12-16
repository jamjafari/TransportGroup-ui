import { useCallback, useMemo, useState } from 'react';

import { apiClient } from '@/services';
import toApiError from '@/services/apiError';

// ✅ رکوردهای ثبت‌شده توسط راننده (سوخت‌گیری/بارنامه) که اپراتور هنوز «تکمیل شد» نزده (needsReview):
// شمارش، فیلتر «فقط همین‌ها»، رنگ برجسته‌ی ردیف و ثبت «تکمیل شد».
// completeUrl: تابع ثابت (بیرون از کامپوننت) id ⇒ آدرس POST؛ reload: بارگذاری دوباره‌ی فهرست
// initialReviewOnly: باز شدن از اعلان («?review=1») ⇒ از اول فقط موارد نیازمند تکمیل
const useDriverEntryReview = (rows, completeUrl, reload, initialReviewOnly = false) => {
  const [reviewOnly, setReviewOnly] = useState(initialReviewOnly);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const pendingCount = useMemo(() => (rows ?? []).filter((row) => row.needsReview).length, [rows]);

  // وقتی چیزی برای بررسی نمانده، فیلتر خودبه‌خود همه را نشان می‌دهد
  const filtering = reviewOnly && pendingCount > 0;
  const visibleRows = useMemo(
    () => (filtering ? rows.filter((row) => row.needsReview) : rows ?? []),
    [rows, filtering],
  );

  const complete = useCallback(
    async (id) => {
      setBusyId(id);
      setError(null);
      try {
        const response = await apiClient.post(completeUrl(id));
        if (!response.success) throw toApiError(response, 'ثبت «تکمیل شد» انجام نشد.');
        await reload();
      } catch (err) {
        setError(err?.message || 'ثبت «تکمیل شد» انجام نشد.');
      } finally {
        setBusyId(null);
      }
    },
    [completeUrl, reload],
  );

  const getRowHighlight = useCallback((row) => (row.needsReview ? 'warning' : null), []);
  const toggleReviewOnly = useCallback(() => setReviewOnly((value) => !value), []);

  return { pendingCount, filtering, toggleReviewOnly, visibleRows, complete, busyId, error, getRowHighlight };
};

export default useDriverEntryReview;
