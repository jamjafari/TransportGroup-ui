import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

import { formatDate, formatMoneyExact, formatNumber } from '@/utils';
import { partnerStatus, partnerTypeLabel, referralLink, revenueType } from '@/modules/admin/sales/partners/partnerLabels';

import { getMyPartnerProfile } from '../api/partnerPortalApi';

const Info = ({ label, value, ltr }) => {
  const { t } = useTranslation();
  return (
    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography variant="caption" color="text.secondary">{t(label)}</Typography>
      <Typography variant="body1" dir={ltr ? 'ltr' : undefined}>{value || '—'}</Typography>
    </Grid>
  );
};

// ✅ پنل بازاریاب — «پروفایل من»: مشخصات، قرارداد فعال، نرخ‌های جاری پورسانت و کد/لینک معرفی (فقط خواندنی)
const MyPartnerProfilePage = () => {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    let active = true;
    getMyPartnerProfile()
      .then((d) => active && setData(d))
      .catch((err) => active && setError(err));
    return () => {
      active = false;
    };
  }, []);

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(t('کپی شد.'));
    } catch {
      setCopied(text);
    }
  };

  const status = data ? partnerStatus(data.status) : null;
  const link = data?.referralCode ? referralLink(data.referralCode) : '';

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack spacing={0.5}>
          <Typography variant="pageTitle">{t('پروفایل من')}</Typography>
          <Typography variant="pageSubtitle" color="text.secondary">
            {t('مشخصات همکاری، نرخ پورسانت و کد معرفی شما')}
          </Typography>
        </Stack>

        {!data && !error && <CircularProgress size={28} />}
        {error && <Alert severity="error">{error.message}</Alert>}
        {copied && <Alert severity="success" onClose={() => setCopied(null)}>{copied}</Alert>}

        {data && (
          <>
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <CardHeader
                title={<Typography variant="cardTitle">{data.name}</Typography>}
                subheader={data.companyName || undefined}
                action={
                  <Stack direction="row" spacing={1}>
                    <Chip size="small" color={status.color} label={t(status.label)} />
                    <Chip size="small" variant="outlined" label={t(partnerTypeLabel(data.partnerType))} />
                  </Stack>
                }
              />
              <Divider />
              <CardContent>
                <Grid container spacing={2}>
                  <Info label="شماره تماس" value={data.phone} ltr />
                  <Info label="ایمیل" value={data.email} ltr />
                  <Info label="شهر" value={data.city} />
                  <Info label="منطقه / حوزه‌ی فعالیت" value={data.region} />
                  <Info label="شماره شبا" value={data.shebaMasked} ltr />
                  <Info label="شروع همکاری" value={formatDate(data.joinedAt)} />
                </Grid>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                  {t('برای تغییر مشخصات یا شماره شبا با مدیر فروش تماس بگیرید.')}
                </Typography>
              </CardContent>
            </Card>

            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <CardHeader title={<Typography variant="cardTitle">{t('کد و لینک معرفی')}</Typography>} />
              <Divider />
              <CardContent>
                {data.referralCode ? (
                  <Stack spacing={1.5}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="h6" dir="ltr" sx={{ fontFamily: 'monospace', letterSpacing: 2 }}>{data.referralCode}</Typography>
                      <IconButton size="small" onClick={() => copy(data.referralCode)} aria-label={t('کپی')}>
                        <ContentCopyIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" dir="ltr" sx={{ wordBreak: 'break-all' }}>{link}</Typography>
                      <IconButton size="small" onClick={() => copy(link)} aria-label={t('کپی')}>
                        <ContentCopyIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                    <Typography variant="caption" color="text.secondary">
                      {t('شرکت‌هایی که با این لینک یا کد ثبت شوند به نام شما ثبت می‌شوند.')}
                    </Typography>
                  </Stack>
                ) : (
                  <Typography variant="body2">{t('کد معرفی فعالی ندارید.')}</Typography>
                )}
              </CardContent>
            </Card>

            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <CardHeader
                title={<Typography variant="cardTitle">{t('قرارداد و نرخ پورسانت')}</Typography>}
                subheader={
                  data.agreement
                    ? `${t('نسخه {{v}}', { v: formatNumber(data.agreement.version) })} — ${formatDate(data.agreement.startDate)} — ${
                        data.agreement.endDate ? formatDate(data.agreement.endDate) : t('بدون تاریخ پایان')
                      }`
                    : undefined
                }
              />
              <Divider />
              <CardContent>
                {!data.agreement ? (
                  <Typography variant="body2">{t('قرارداد فعالی ثبت نشده است.')}</Typography>
                ) : (
                  <Stack spacing={2}>
                    {data.agreement.territory && (
                      <Typography variant="body2"><b>{t('محدوده‌ی فعالیت')}:</b> {data.agreement.territory}</Typography>
                    )}
                    {data.agreement.terms && (
                      <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}><b>{t('شرایط قرارداد')}:</b> {data.agreement.terms}</Typography>
                    )}
                    <Box sx={{ overflowX: 'auto' }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>{t('نوع درآمد')}</TableCell>
                            <TableCell>{t('نرخ')}</TableCell>
                            <TableCell>{t('معتبر از')}</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {data.agreement.rules.map((rule) => (
                            <TableRow key={rule.id}>
                              <TableCell>{t(revenueType(rule.revenueType).label)}</TableCell>
                              <TableCell>
                                {rule.fixedAmount != null
                                  ? formatMoneyExact(rule.fixedAmount)
                                  : `${formatNumber(rule.ratePercent)}${t('٪')}${rule.renewalMonths ? ` — ${t('{{n}} ماه', { n: formatNumber(rule.renewalMonths) })}` : ''}`}
                              </TableCell>
                              <TableCell>{formatDate(rule.effectiveFrom)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {t('پورسانت فقط از مبلغ وصول‌شده و پس از کسر تخفیف و استرداد محاسبه می‌شود.')}
                    </Typography>
                  </Stack>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </Stack>
    </Paper>
  );
};

export default MyPartnerProfilePage;
