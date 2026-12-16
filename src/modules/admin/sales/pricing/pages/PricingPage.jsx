import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  Grid,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import LockIcon from '@mui/icons-material/Lock';
import RefreshIcon from '@mui/icons-material/Refresh';

import { formatDate, formatMoneyExact, formatNumber } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import {
  createAddOn,
  createAddOnPrice,
  createPeriod,
  createPlan,
  createPriceVersion,
  getPricingCatalog,
  updateAddOn,
  updatePeriod,
  updatePlan,
} from '../../api/salesApi';
import { AddOnDialog, AddOnPriceDialog } from '../components/AddOnDialogs';
import { PeriodDialog, PlanDialog, PriceVersionDialog } from '../components/PricingDialogs';
import QuotePanel from '../components/QuotePanel';
import { featureLabel, kindLabel, tierLabel } from '../pricingLabels';

const money = (value) => formatMoneyExact(value);

const TiersTable = ({ tiers, t }) => (
  <Box sx={{ overflowX: 'auto' }}>
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>{t('بازه‌ی خودرو')}</TableCell>
          <TableCell>{t('نرخ ماهانه‌ی هر خودرو')}</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {tiers.map((tier) => (
          <TableRow key={`${tier.fromVehicle}-${tier.toVehicle ?? 'inf'}`}>
            <TableCell>{tierLabel(tier, t)}</TableCell>
            <TableCell>{money(tier.unitPrice, t)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </Box>
);

// ✅ پلن‌ها و قیمت: پلن‌ها با پله‌های قیمت و حقوق، نسخه‌ی قیمت تازه، دوره‌های پرداخت، افزونه‌ها و پیش‌فاکتور
const PricingPage = () => {
  const { t } = useTranslation();
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getPricingCatalog(false)
      .then((data) => active && setCatalog(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const open = (kind, props = {}) => setDialog({ kind, key: Date.now(), ...props });
  const reload = (text) => {
    if (text) setMessage({ severity: 'success', text: t(text) });
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  return (
    <SalesPageShell
      title="پلن‌ها و قیمت"
      subtitle="پلن‌های اشتراک، پله‌های قیمت بر اساس تعداد خودرو، دوره‌های پرداخت و افزونه‌ها"
      loading={loading && !catalog}
      error={error}
      actions={
        <>
          <Button startIcon={<RefreshIcon />} onClick={() => reload()} disabled={loading}>
            {t('بازخوانی')}
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => open('plan')}>
            {t('پلن تازه')}
          </Button>
        </>
      }
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      {catalog && (
        <Stack spacing={3}>
          <Grid container spacing={2}>
            {catalog.plans.length === 0 && <Grid size={12}><Typography variant="body2" color="text.secondary">{t('هنوز پلنی تعریف نشده است.')}</Typography></Grid>}
            {catalog.plans.map((plan) => (
              <Grid key={plan.id} size={{ xs: 12, md: 6, lg: 4 }}>
                <Card elevation={0} sx={{ height: '100%', border: '1px solid', borderColor: 'divider' }}>
                  <CardHeader
                    title={
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="cardTitle">{plan.name}</Typography>
                        {!plan.isActive && <Chip size="small" label={t('غیرفعال')} />}
                        {plan.isCustomPriced && <Chip size="small" color="info" label={t('توافقی')} />}
                      </Stack>
                    }
                    subheader={`${plan.code} — ${t('پیش‌فرض')} ${formatNumber(plan.defaultVehicleCount)} ${t('خودرو')}`}
                    action={
                      <Stack direction="row" spacing={0.5}>
                        <Button size="small" onClick={() => open('plan', { plan })}>{t('ویرایش')}</Button>
                        {!plan.isCustomPriced && (
                          <Button size="small" variant="outlined" onClick={() => open('priceVersion', { plan })}>{t('نسخه‌ی قیمت تازه')}</Button>
                        )}
                      </Stack>
                    }
                  />
                  <Divider />
                  <CardContent>
                    <Stack spacing={1.5}>
                      {plan.features.length > 0 && (
                        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                          {plan.features.map((f) => (
                            <Chip key={f.featureKey} size="small" variant="outlined" label={`${t(featureLabel(f.featureKey))}: ${f.value}`} />
                          ))}
                        </Stack>
                      )}
                      {plan.isCustomPriced ? (
                        <Typography variant="body2" color="text.secondary">{t('قیمت این پلن توافقی است و در پیش‌فاکتور دستی تعیین می‌شود.')}</Typography>
                      ) : plan.currentPrice ? (
                        <>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="body2" color="text.secondary">
                              {t('نسخه‌ی جاری از {{date}}', { date: formatDate(plan.currentPrice.effectiveFrom) })}
                            </Typography>
                            {plan.currentPrice.isLocked && (
                              <Tooltip title={t('در سندی استفاده شده و قفل است')}><LockIcon fontSize="small" color="action" /></Tooltip>
                            )}
                          </Stack>
                          <TiersTable tiers={plan.currentPrice.tiers} t={t} />
                        </>
                      ) : (
                        <Alert severity="warning">{t('برای این پلن در این تاریخ قیمتی تعریف نشده است.')}</Alert>
                      )}
                      <details>
                        <summary style={{ cursor: 'pointer' }}>
                          <Typography component="span" variant="body2" color="text.secondary">
                            {t('همه‌ی نسخه‌های قیمت')} ({formatNumber(plan.priceVersions.length)})
                          </Typography>
                        </summary>
                        <Stack spacing={1} sx={{ mt: 1 }}>
                          {plan.priceVersions.map((v) => (
                            <Stack key={v.id} spacing={0.5}>
                              <Typography variant="caption">
                                {formatDate(v.effectiveFrom)} — {v.effectiveTo ? formatDate(v.effectiveTo) : t('بدون تاریخ پایان')}
                                {v.isLocked ? ` — ${t('قفل')}` : ''}
                              </Typography>
                              <TiersTable tiers={v.tiers} t={t} />
                            </Stack>
                          ))}
                        </Stack>
                      </details>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title={<Typography variant="cardTitle">{t('دوره‌های پرداخت')}</Typography>}
              subheader={t('تخفیف هر دوره در پیش‌فاکتور اعمال می‌شود.')}
              action={<Button size="small" startIcon={<AddIcon />} onClick={() => open('period')}>{t('دوره‌ی تازه')}</Button>} />
            <Divider />
            <CardContent>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {catalog.periods.map((p) => (
                  <Chip key={p.id} clickable onClick={() => open('period', { period: p })}
                    color={p.isActive ? 'default' : 'error'} variant={p.isActive ? 'outlined' : 'filled'}
                    label={`${t('{{n}} ماه', { n: p.months })} — ${formatNumber(p.discountPercent)}٪`} />
                ))}
                {catalog.periods.length === 0 && <Typography variant="body2" color="text.secondary">{t('هنوز دوره‌ای تعریف نشده است.')}</Typography>}
              </Stack>
            </CardContent>
          </Card>

          <Grid container spacing={2}>
            {catalog.addOns.map((addOn) => (
              <Grid key={addOn.id} size={{ xs: 12, md: 4 }}>
                <Card elevation={0} sx={{ height: '100%', border: '1px solid', borderColor: 'divider' }}>
                  <CardHeader
                    title={
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="cardTitle">{t(kindLabel(addOn))}</Typography>
                        {!addOn.isActive && <Chip size="small" label={t('غیرفعال')} />}
                      </Stack>
                    }
                    subheader={addOn.description || undefined}
                    action={
                      <Stack direction="row" spacing={0.5}>
                        <Button size="small" onClick={() => open('addOn', { addOn })}>{t('ویرایش')}</Button>
                        <Button size="small" variant="outlined" onClick={() => open('addOnPrice', { addOn })}>{t('قیمت تازه')}</Button>
                      </Stack>
                    }
                  />
                  <Divider />
                  <CardContent>
                    {addOn.currentPrice ? (
                      <Stack spacing={1}>
                        <Typography variant="h6">{money(addOn.currentPrice.monthlyPrice, t)} <Typography component="span" variant="caption">{t('ماهانه')}</Typography></Typography>
                        {addOn.currentPrice.includedQuota && <Typography variant="body2">{t('سهمیه')}: {addOn.currentPrice.includedQuota}</Typography>}
                        {addOn.currentPrice.includedCredits > 0 && (
                          <Typography variant="body2">{t('اعتبار ماهانه')}: {formatNumber(addOn.currentPrice.includedCredits)} {t('اعتبار')}</Typography>
                        )}
                        <Typography variant="caption" color="text.secondary">
                          {t('از {{date}}', { date: formatDate(addOn.currentPrice.effectiveFrom) })}
                          {addOn.currentPrice.effectiveTo ? ` ${t('تا')} ${formatDate(addOn.currentPrice.effectiveTo)}` : ''}
                        </Typography>
                      </Stack>
                    ) : (
                      <Alert severity="warning">{t('قیمت فعلی تعریف نشده است.')}</Alert>
                    )}
                    <details style={{ marginTop: 8 }}>
                      <summary style={{ cursor: 'pointer' }}>
                        <Typography component="span" variant="body2" color="text.secondary">
                          {t('همه‌ی نسخه‌های قیمت')} ({formatNumber(addOn.priceVersions.length)})
                        </Typography>
                      </summary>
                      <Stack spacing={0.5} sx={{ mt: 1 }}>
                        {addOn.priceVersions.map((p) => (
                          <Typography key={p.id} variant="caption">
                            {formatDate(p.effectiveFrom)} — {p.effectiveTo ? formatDate(p.effectiveTo) : t('بدون تاریخ پایان')} — {money(p.monthlyPrice, t)}
                            {p.isLocked ? ` — ${t('قفل')}` : ''}
                          </Typography>
                        ))}
                      </Stack>
                    </details>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {catalog.addOns.length < 3 && (
              <Grid size={{ xs: 12, md: 4 }}>
                <Card elevation={0} sx={{ height: '100%', border: '1px dashed', borderColor: 'divider', display: 'grid', placeItems: 'center' }}>
                  <CardContent>
                    <Button startIcon={<AddIcon />} onClick={() => open('addOn')}>{t('افزونه‌ی تازه')}</Button>
                  </CardContent>
                </Card>
              </Grid>
            )}
          </Grid>

          <QuotePanel catalog={catalog} />

          <Typography variant="caption" color="text.secondary">
            {t('همه‌ی نرخ‌ها از همین صفحه و تنظیمات فروش خوانده می‌شوند؛ هیچ قیمتی در کد ثابت نیست.')}{' '}
            <Link href="/admin/sales/settings">{t('تنظیمات فروش و صورت‌حساب')}</Link>
          </Typography>
        </Stack>
      )}

      {dialog?.kind === 'plan' && (
        <PlanDialog key={dialog.key} open plan={dialog.plan} onClose={() => setDialog(null)}
          onSubmit={async (data) => {
            if (dialog.plan) await updatePlan(dialog.plan.id, data);
            else await createPlan(data);
            reload(dialog.plan ? 'پلن ذخیره شد.' : 'پلن ساخته شد.');
          }} />
      )}
      {dialog?.kind === 'priceVersion' && (
        <PriceVersionDialog key={dialog.key} open plan={dialog.plan} onClose={() => setDialog(null)}
          onSubmit={async (data) => { await createPriceVersion(dialog.plan.id, data); reload('نسخه‌ی قیمت تازه ذخیره شد.'); }} />
      )}
      {dialog?.kind === 'period' && (
        <PeriodDialog key={dialog.key} open period={dialog.period} onClose={() => setDialog(null)}
          onSubmit={async (data) => {
            if (dialog.period) await updatePeriod(dialog.period.id, data);
            else await createPeriod(data);
            reload('دوره ذخیره شد.');
          }} />
      )}
      {dialog?.kind === 'addOn' && (
        <AddOnDialog key={dialog.key} open addOn={dialog.addOn} onClose={() => setDialog(null)}
          onSubmit={async (data) => {
            if (dialog.addOn) await updateAddOn(dialog.addOn.id, data);
            else await createAddOn(data);
            reload('افزونه ذخیره شد.');
          }} />
      )}
      {dialog?.kind === 'addOnPrice' && (
        <AddOnPriceDialog key={dialog.key} open addOn={dialog.addOn} onClose={() => setDialog(null)}
          onSubmit={async (data) => { await createAddOnPrice(dialog.addOn.id, data); reload('قیمت تازه‌ی افزونه ذخیره شد.'); }} />
      )}
    </SalesPageShell>
  );
};

export default PricingPage;
