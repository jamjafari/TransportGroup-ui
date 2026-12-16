// ✅ بخش تجاری محصول (فقط نسخه‌ی اینترنت): فروش و CRM، بازاریابان، اشتراک و صورت‌حساب، اعتبار هوش مصنوعی،
// دوره‌ی آزمایشی، داشبورد مالک و درگاه پیامک. نسخه‌ی اینترانت: VITE_COMMERCIAL_ENABLED=false (.env.intranet)
// هم‌راستا با Commercial:Enabled=false در appsettings.Intranet.json (API های تجاری آنجا 404 می‌دهند).
export const COMMERCIAL_ENABLED = import.meta.env.VITE_COMMERCIAL_ENABLED !== 'false';
