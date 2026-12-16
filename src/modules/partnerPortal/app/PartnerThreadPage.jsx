import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';

import { Box, IconButton, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { partnerMessaging } from '@/modules/messaging/api/messagingApi';
import ConversationPanel from '@/modules/messaging/components/ConversationPanel';

const PARTNER_TEMPLATES = [
  { key: 'followup', label: 'پیگیری', text: 'سلام، برای پیگیری تماس می‌گیرم. اگر سؤالی دارید در خدمتم.' },
  { key: 'renewal', label: 'یادآوری تمدید', text: 'سلام، زمان تمدید اشتراک شما نزدیک است. برای تمدید یا ارتقا در خدمتم.' },
  { key: 'thanks', label: 'تشکر', text: 'از همکاری شما سپاسگزارم.' },
];

// ✅ گفت‌وگوی بازاریاب: با پشتیبانی پلتفرم (/platform) یا با مدیر یک سازمانِ مشتری (/customer/:tenantId)
const PartnerThreadPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { tenantId } = useParams();
  const { refreshUnread } = useOutletContext() ?? {};
  const isPlatform = !tenantId;
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    if (isPlatform) return undefined;
    let active = true;
    partnerMessaging.customers().then((response) => {
      if (active && response.success) {
        setCustomer((response.data ?? []).find((c) => String(c.tenantId) === String(tenantId)) ?? null);
      }
    });
    return () => {
      active = false;
    };
  }, [isPlatform, tenantId]);

  const load = useCallback(
    () => (isPlatform ? partnerMessaging.listPlatform() : partnerMessaging.listCustomer(tenantId)),
    [isPlatform, tenantId],
  );
  const send = useCallback(
    (payload) => (isPlatform ? partnerMessaging.sendPlatform(payload) : partnerMessaging.sendCustomer(tenantId, payload)),
    [isPlatform, tenantId],
  );
  const markRead = useCallback(async () => {
    await (isPlatform ? partnerMessaging.readPlatform() : partnerMessaging.readCustomer(tenantId));
    refreshUnread?.();
  }, [isPlatform, tenantId, refreshUnread]);

  const readOnly = !isPlatform && customer !== null && !customer.canSend;

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto', p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" alignItems="center" spacing={1} mb={1}>
        <IconButton onClick={() => navigate('/partner/app/messages')} aria-label={t('بازگشت')}>
          <ArrowBackIcon sx={{ transform: (theme) => (theme.direction === 'rtl' ? 'scaleX(-1)' : 'none') }} />
        </IconButton>
        <Typography variant="subtitle1" fontWeight={700} noWrap>
          {isPlatform ? t('پشتیبانی پلتفرم') : (customer?.tenantName ?? t('مشتری'))}
        </Typography>
      </Stack>

      <ConversationPanel
        key={tenantId ?? 'platform'}
        load={load}
        send={send}
        markRead={markRead}
        incoming={isPlatform ? 'platform' : 'customer'}
        mine="partner"
        namedFrom={['platform', 'customer']}
        templates={isPlatform ? [] : PARTNER_TEMPLATES}
        readOnly={readOnly}
        readOnlyText={t('همکاری با این سازمان پایان یافته است؛ تاریخچه فقط خواندنی است.')}
        notice={isPlatform
          ? t('پیام شما برای مدیران فروش و سوپرادمین پلتفرم فرستاده می‌شود.')
          : t('پیام فقط برای مدیر این سازمان فرستاده می‌شود. پشتیبانی پلتفرم برای رسیدگی به اختلاف می‌تواند این گفت‌وگو را ببیند.')}
        emptyText={isPlatform ? t('هنوز پیامی با پشتیبانی رد و بدل نشده است.') : t('هنوز پیامی با این سازمان رد و بدل نشده است.')}
        sx={{ flexGrow: 1 }}
      />
    </Box>
  );
};

export default memo(PartnerThreadPage);
