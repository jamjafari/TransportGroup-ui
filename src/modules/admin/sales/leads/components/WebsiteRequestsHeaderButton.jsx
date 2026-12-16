import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import {
  Badge, Box, Button, CircularProgress, Divider, IconButton, List, ListItemButton, Popover, Stack, Tooltip, Typography,
} from '@mui/material';
import MarkEmailUnreadIcon from '@mui/icons-material/MarkEmailUnread';

import { useAuth } from '@/hooks';
import { isPlatformUser } from '@/utils/authRedirect';
import { formatDateTime, formatNumber } from '@/utils';

import { getLeads, getPartnerApplications } from '../../api/salesApi';
import { TOPIC_LABELS } from '../leadLabels';

export const WEBSITE_REQUESTS_PATH = '/admin/sales/leads?source=Website&status=New';
export const PARTNER_APPLICATIONS_PATH = '/admin/sales/partner-applications';

// ✅ مالک و مدیر فروش: درخواست‌های تازه‌ی فرم تماس سایت + درخواست‌های همکاری در انتظار؛ پیش‌تر فقط سایت:
// درخواست‌های تازه‌ی فرم تماس سایت (سرنخ «جدید» با منبع «فرم سایت») در نوار بالا،
// با عدد خوانده‌نشده؛ هر ۶۰ ثانیه تازه می‌شود. با تغییر وضعیت سرنخ (مثلاً «تماس گرفته شد») از شمارش خارج می‌شود.
const WebsiteRequestsHeaderButton = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can, user } = useAuth();
  const canLeads = can('SalesLeads.View');
  const canApps = can('SalesPartners.View');
  const visible = isPlatformUser(user) && (canLeads || canApps);

  const [items, setItems] = useState([]);
  const [apps, setApps] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [anchor, setAnchor] = useState(null);

  const refresh = useCallback(async () => {
    // هر بخش جدا؛ خطای یکی جلوی دیگری را نمی‌گیرد
    const [leads, applications] = await Promise.allSettled([
      canLeads ? getLeads({ source: 'Website', status: 'New' }) : Promise.resolve([]),
      canApps ? getPartnerApplications({ status: 'Pending' }) : Promise.resolve([]),
    ]);
    if (leads.status === 'fulfilled') setItems(Array.isArray(leads.value) ? leads.value : []);
    if (applications.status === 'fulfilled') setApps(Array.isArray(applications.value) ? applications.value : []);
    setLoaded(true);
  }, [canLeads, canApps]);

  useEffect(() => {
    if (!visible) return undefined;
    let active = true;
    const tick = () => {
      if (active && document.visibilityState === 'visible') refresh();
    };
    tick();
    const timer = setInterval(tick, 60 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [visible, refresh]);

  if (!visible) return null;

  const count = items.length + apps.length;
  const hint = count
    ? t('درخواست‌های در انتظار: {{count}}', { count: formatNumber(count) })
    : t('درخواست‌های در انتظار');

  const go = (path) => {
    setAnchor(null);
    navigate(path);
  };

  return (
    <>
      <Tooltip title={hint}>
        <IconButton color="inherit" aria-label={hint} onClick={(e) => { setAnchor(e.currentTarget); refresh(); }}>
          <Badge color="error" badgeContent={count} max={99} invisible={!count}>
            <MarkEmailUnreadIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { sx: { width: { xs: 'calc(100vw - 32px)', sm: 380 }, p: 1.5, borderRadius: 3 } } }}
      >
        {canLeads && (
          <>
            <Typography variant="subtitle1" fontWeight={700} sx={{ px: 0.5 }}>
              {t('درخواست‌های سایت در انتظار')} ({formatNumber(items.length)})
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ px: 0.5 }}>
              {t('از فرم تماس سایت؛ پس از پیگیری، وضعیت سرنخ را تغییر دهید.')}
            </Typography>
            <Divider sx={{ my: 1 }} />
            {!loaded ? (
              <Box sx={{ textAlign: 'center', py: 2 }}><CircularProgress size={22} /></Box>
            ) : items.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ px: 0.5, py: 1 }}>{t('درخواست تازه‌ای در انتظار نیست.')}</Typography>
            ) : (
              <List dense disablePadding>
                {items.slice(0, 5).map((lead) => (
                  <ListItemButton key={lead.id} onClick={() => go(`/admin/sales/leads/${lead.id}`)} sx={{ borderRadius: 1.5 }}>
                    <Stack sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>{lead.companyName}</Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {[lead.contactName, lead.topic && TOPIC_LABELS[lead.topic] ? t(TOPIC_LABELS[lead.topic]) : null].filter(Boolean).join(' — ')}
                      </Typography>
                      {lead.createdAt && <Typography variant="caption" color="text.disabled">{formatDateTime(lead.createdAt)}</Typography>}
                    </Stack>
                  </ListItemButton>
                ))}
              </List>
            )}
            <Button fullWidth variant="outlined" size="small" sx={{ mt: 1 }} onClick={() => go(WEBSITE_REQUESTS_PATH)}>
              {t('همه‌ی درخواست‌های سایت')}
            </Button>
          </>
        )}
        {canApps && (
          <>
            <Typography variant="subtitle1" fontWeight={700} sx={{ px: 0.5, mt: canLeads ? 2 : 0 }}>
              {t('درخواست‌های همکاری در انتظار')} ({formatNumber(apps.length)})
            </Typography>
            <Divider sx={{ my: 1 }} />
            {!loaded ? (
              <Box sx={{ textAlign: 'center', py: 2 }}><CircularProgress size={22} /></Box>
            ) : apps.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ px: 0.5, py: 1 }}>{t('درخواستی در انتظار نیست.')}</Typography>
            ) : (
              <List dense disablePadding>
                {apps.slice(0, 5).map((a) => (
                  <ListItemButton key={a.id} onClick={() => go(PARTNER_APPLICATIONS_PATH)} sx={{ borderRadius: 1.5 }}>
                    <Stack sx={{ minWidth: 0 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>{a.fullName}</Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {[a.companyName, a.city].filter(Boolean).join(' — ') || a.code}
                      </Typography>
                      {a.createdAt && <Typography variant="caption" color="text.disabled">{formatDateTime(a.createdAt)}</Typography>}
                    </Stack>
                  </ListItemButton>
                ))}
              </List>
            )}
            <Button fullWidth variant="outlined" size="small" sx={{ mt: 1 }} onClick={() => go(PARTNER_APPLICATIONS_PATH)}>
              {t('همه‌ی درخواست‌های همکاری')}
            </Button>
          </>
        )}
      </Popover>
    </>
  );
};

export default memo(WebsiteRequestsHeaderButton);
