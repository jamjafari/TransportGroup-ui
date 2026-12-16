import browserEngine from './browserEngine';

// ✅ انتخاب موتور گفتار. برای افزودن موتور محلی (پس از دانلود مدل)، آن را این‌جا ثبت
// و ACTIVE_ENGINE را عوض کنید؛ رابط کاربری تغییری لازم ندارد.
export const SPEECH_ENGINES = {
  browser: browserEngine,
};

const ACTIVE_ENGINE = 'browser';

export const getSpeechEngine = () => SPEECH_ENGINES[ACTIVE_ENGINE];
