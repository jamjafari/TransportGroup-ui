import * as operations from './operations';
import * as registry from './registry';

// ✅ شرح همه‌ی فرم‌های دارای «ورود با گفتگو» (کلیدها همان ConversationalForms سرور)
export const FORM_SPECS = { ...operations, ...registry };

// جمله‌ی نمونه‌ی هر فرم (صفحه‌ی تنظیمات سوپرادمین و راهنما)
export const FORM_EXAMPLES = Object.fromEntries(Object.values(FORM_SPECS).map((spec) => [spec.key, spec.example]));
