import { COMMERCIAL_ENABLED } from '@/config/features';

import { topicText } from '../utils/helpSearch';

// ✅ همه‌ی فایل‌های محتوای راهنما در همین پوشه خودکار جمع می‌شوند؛
// برای افزودن بخش تازه، فقط یک فایل جدید با `export default [...]` بسازید.
const modules = import.meta.glob(['./*.js', '!./index.js', '!./groups.js', '!./*.test.js'], { eager: true });

// ✅ نسخه‌ی اینترانت (بدون بخش تجاری): موضوعات فروش، بازاریاب، صورت‌حساب، مالک و درگاه پیامک نمایش داده نمی‌شوند
const COMMERCIAL_TOPIC_IDS = new Set(['sms-gateway']);
const isCommercialTopic = (file, topic) =>
  (file === './sales.js' && topic.id !== 'sales-audit-log') || COMMERCIAL_TOPIC_IDS.has(topic.id);

export const HELP_TOPICS = Object.entries(modules)
  .flatMap(([file, module]) => (module.default ?? []).map((topic) => ({ file, topic })))
  .filter(({ file, topic }) => COMMERCIAL_ENABLED || !isCommercialTopic(file, topic))
  .map(({ topic }) => ({ ...topic, _text: topicText(topic) }));

export { HELP_GROUPS } from './groups';
