import AnalyticsPageShell from '../components/AnalyticsPageShell';
import Stack from '@mui/material/Stack';

import ConversationalEntryOrganizationCard from '@/modules/conversationalEntry/components/ConversationalEntryOrganizationCard';

import AIOrganizationSwitchCard from '../components/AIOrganizationSwitchCard';

// ✅ نسخه‌ی اینترانت: صفحه‌ی مستقل کلید هوش مصنوعی سازمان (مدیر سازمان)
const AIOrganizationPage = () => (
  <AnalyticsPageShell title="هوش مصنوعی سازمان" subtitle="روشن یا خاموش کردن هوش مصنوعی برای سازمان شما" hidePeriod>
    <Stack spacing={3}>
      <AIOrganizationSwitchCard />
      <ConversationalEntryOrganizationCard />
    </Stack>
  </AnalyticsPageShell>
);

export default AIOrganizationPage;
