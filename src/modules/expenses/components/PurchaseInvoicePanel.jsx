import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, Box, Button, Chip, Grid, Paper, Stack, Tab, Tabs, TextField, Typography,
} from '@mui/material';
import ChatOutlinedIcon from '@mui/icons-material/ChatOutlined';
import EditNoteIcon from '@mui/icons-material/EditNote';
import MicNoneIcon from '@mui/icons-material/MicNone';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SendIcon from '@mui/icons-material/Send';

import { AppAutocompleteform, AppJalaliDatePicker } from '@/components';
import VoiceInputButton from '@/modules/drivers/components/VoiceInputButton';
import useSpeechToText from '@/modules/drivers/hooks/useSpeechToText';
import { formatMoneyExact, formatNumber } from '@/utils';

import { transcribeExpenseSpeech } from '../api/expenseApi';
import useExpense from '../hooks/useExpense';
import useExpenseExpenseTypes from '../hooks/useExpenseExpenseTypes';
import useExpenseVehicles from '../hooks/useExpenseVehicles';
import useExpenseVendors from '../hooks/useExpenseVendors';
import { invoiceTotal, parseChatCommand, parseInvoiceText } from '../utils/invoiceSpeech';

import ExpenseItemsEditor from './ExpenseItemsEditor';

// ✅ زیر جدول هزینه‌ها: ورود فاکتور خرید با ریز اقلام (قطعات موتوری، لوازم جانبی، روغن و فیلتر، اجرت و ...)
// از سه راه: فرم (جدول ویرایشی)، صدا (میکروفون ⇒ متن ⇒ ردیف‌ها) و چت (پیام متنی ⇒ ردیف‌ها، با دستور حذف).
// برداشت متن در مرورگر انجام می‌شود؛ اپراتور جدول را پیش از ثبت می‌بیند. مبلغ هزینه = جمع ردیف‌ها (سرور).
const VOICE_SAMPLE = 'فاکتور شماره ۴۵۲، دو تا فیلتر روغن هر کدوم سیصد و پنجاه هزار تومن، لنت ترمز جلو یک میلیون و دویست، اجرت پانصد تومن';

const toNumber = (value) => (value === '' || value === null || value === undefined ? 0 : Number(value));

const PurchaseInvoicePanel = ({ onSaved }) => {
  const { t, i18n } = useTranslation();
  const { createExpense } = useExpense();
  const { vehicles, loading: vehiclesLoading, getVehicles } = useExpenseVehicles();
  const { expenseTypes, loading: typesLoading, getExpenseTypes } = useExpenseExpenseTypes();
  const { vendors, loading: vendorsLoading, getVendors } = useExpenseVendors();

  const [tab, setTab] = useState('form');
  const [header, setHeader] = useState(() => ({
    vehicleId: null, expenseTypeId: null, vendorId: null, expenseDate: new Date(), invoiceNumber: '',
  }));
  const [items, setItems] = useState([]);
  const [transcript, setTranscript] = useState('');
  const [note, setNote] = useState(null);
  const [chat, setChat] = useState([]);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const chatEnd = useRef(null);

  useEffect(() => {
    getVehicles();
    getExpenseTypes();
    getVendors();
  }, [getVehicles, getExpenseTypes, getVendors]);

  // نوع هزینه‌ی پیش‌فرض: «قطعات/لوازم/تعمیر» اگر تعریف شده باشد
  const defaultTypeId = useMemo(() => {
    const preferred = expenseTypes.find((type) => /قطع|لوازم|یدک|تعمیر|part|repair/i.test(type.title ?? ''));
    return (preferred ?? expenseTypes[0])?.id ?? null;
  }, [expenseTypes]);
  const expenseTypeId = header.expenseTypeId ?? defaultTypeId;

  useEffect(() => {
    chatEnd.current?.scrollIntoView?.({ block: 'nearest' });
  }, [chat]);

  // متن (گفتار یا چت) ⇒ ردیف‌های تازه + شماره‌ی فاکتور؛ پیام خلاصه برمی‌گرداند
  const applyText = useCallback((text) => {
    const parsed = parseInvoiceText(text);
    if (parsed.invoiceNumber) setHeader((h) => (h.invoiceNumber ? h : { ...h, invoiceNumber: parsed.invoiceNumber }));
    if (parsed.items.length > 0) setItems((current) => [...current, ...parsed.items]);
    return parsed;
  }, []);

  const speech = useSpeechToText({
    serverAvailable: true,
    language: i18n.language?.startsWith('en') ? 'en' : 'fa',
    transcribe: transcribeExpenseSpeech,
    onText: (text) => setTranscript((current) => (current ? `${current}، ${text}` : text)),
  });

  const addTranscript = () => {
    const parsed = applyText(transcript);
    setNote({
      severity: parsed.items.length ? 'success' : 'warning',
      text: parsed.items.length
        ? t('{{n}} ردیف به جدول اضافه شد؛ پیش از ثبت بررسی کنید.', { n: formatNumber(parsed.items.length) })
          + (parsed.assumedThousands ? ` ${t('عدد کوچک بدون «هزار» به هزار تومان فرض شد.')}` : '')
        : t('ردیفی برداشت نشد؛ نام کالا و مبلغ را بگویید یا تایپ کنید.'),
    });
    if (parsed.items.length) setTranscript('');
  };

  const sendChat = () => {
    const text = message.trim();
    if (!text) return;
    const command = parseChatCommand(text);
    let reply;
    if (command?.type === 'clear') {
      setItems([]);
      reply = t('همه‌ی ردیف‌ها پاک شد.');
    } else if (command?.type === 'removeLast' || command?.type === 'remove') {
      const index = command.type === 'removeLast' ? items.length - 1 : command.index;
      if (index >= 0 && index < items.length) {
        reply = t('ردیف {{n}} («{{name}}») حذف شد.', { n: formatNumber(index + 1), name: items[index].name });
        setItems(items.filter((_, i) => i !== index));
      } else {
        reply = t('ردیف {{n}} وجود ندارد.', { n: formatNumber(index + 1) });
      }
    } else {
      const parsed = applyText(text);
      const total = invoiceTotal([...items, ...parsed.items]);
      reply = parsed.items.length
        ? `${parsed.items.map((item) => `${item.name} × ${formatNumber(item.quantity)} — ${formatMoneyExact(item.unitPrice)}`).join('؛ ')}. `
          + t('جمع فاکتور تا اینجا: {{total}}', { total: formatMoneyExact(total) })
          + (parsed.assumedThousands ? ` (${t('عدد کوچک بدون «هزار» به هزار تومان فرض شد.')})` : '')
        : parsed.invoiceNumber
          ? t('شماره‌ی فاکتور {{n}} ثبت شد.', { n: parsed.invoiceNumber })
          : t('متوجه نشدم؛ مثلاً بنویسید «دو تا فیلتر روغن هر کدوم ۳۵۰ هزار» یا «حذف ردیف ۲».');
    }
    setChat((c) => [...c, { from: 'user', text }, { from: 'bot', text: reply }]);
    setMessage('');
  };

  const total = invoiceTotal(items);
  const validItems = items.filter((item) => String(item.name ?? '').trim() && toNumber(item.quantity) > 0);
  const canSave = !!header.vehicleId && !!expenseTypeId && !!header.expenseDate && header.invoiceNumber.trim()
    && validItems.length > 0 && validItems.length === items.length && !saving;

  const save = async () => {
    setSaving(true);
    setResult(null);
    try {
      await createExpense({
        vehicleId: header.vehicleId,
        expenseTypeId,
        vendorId: header.vendorId ?? 0,
        expenseDate: new Date(header.expenseDate).toISOString(),
        invoiceNumber: header.invoiceNumber.trim(),
        amount: total,
        items: items.map((item) => ({
          name: String(item.name).trim(),
          category: item.category || 'Other',
          quantity: toNumber(item.quantity),
          unit: item.unit || null,
          unitPrice: toNumber(item.unitPrice),
        })),
      });
      setResult({ severity: 'success', text: t('فاکتور {{number}} با {{n}} ردیف و جمع {{total}} ثبت شد.', {
        number: header.invoiceNumber.trim(), n: formatNumber(items.length), total: formatMoneyExact(total),
      }) });
      setItems([]);
      setChat([]);
      setNote(null);
      setHeader((h) => ({ ...h, invoiceNumber: '', vendorId: null }));
      onSaved?.();
    } catch (error) {
      setResult({ severity: 'error', text: error?.message || t('ثبت فاکتور انجام نشد.') });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper variant="outlined" sx={{ mt: 3, p: { xs: 2, md: 3 } }} component="section" aria-labelledby="purchase-invoice-title">
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
        <ReceiptLongIcon color="primary" />
        <Typography id="purchase-invoice-title" variant="h6" fontWeight={700}>{t('فاکتور خرید با ریز اقلام')}</Typography>
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {t('قطعات موتوری، لوازم جانبی، روغن و فیلتر، لاستیک و اجرت را ردیف‌به‌ردیف با فرم، صدا یا چت وارد کنید؛ جمع ردیف‌ها مبلغ هزینه می‌شود.')}
      </Typography>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <AppAutocompleteform plate fullWidth required label="پلاک خودرو" name="invoiceVehicleId"
            options={vehicles} loading={vehiclesLoading}
            value={vehicles.find((v) => v.id === header.vehicleId) || null}
            getOptionLabel={(option) => option?.plateNumber || ''}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            onChange={(event, value) => setHeader((h) => ({ ...h, vehicleId: value?.id || null }))} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <AppAutocompleteform fullWidth required label="نوع هزینه" name="invoiceExpenseTypeId"
            options={expenseTypes} loading={typesLoading}
            value={expenseTypes.find((type) => type.id === expenseTypeId) || null}
            getOptionLabel={(option) => option?.title || ''}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            onChange={(event, value) => setHeader((h) => ({ ...h, expenseTypeId: value?.id || null }))} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <AppAutocompleteform fullWidth label="فروشنده / تعمیرگاه" name="invoiceVendorId"
            options={vendors} loading={vendorsLoading}
            value={vendors.find((v) => v.id === header.vendorId) || null}
            getOptionLabel={(option) => option?.vendorName || ''}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            onChange={(event, value) => setHeader((h) => ({ ...h, vendorId: value?.id || null }))} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <AppJalaliDatePicker required label="تاریخ فاکتور" name="invoiceDate" value={header.expenseDate}
            onChange={(value) => setHeader((h) => ({ ...h, expenseDate: value }))} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth required label={t('شماره فاکتور')} value={header.invoiceNumber}
            inputProps={{ maxLength: 20 }}
            onChange={(e) => setHeader((h) => ({ ...h, invoiceNumber: e.target.value }))} />
        </Grid>
      </Grid>

      <Tabs value={tab} onChange={(e, value) => setTab(value)} variant="scrollable" allowScrollButtonsMobile
        sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }} aria-label={t('روش ورود ریز فاکتور')}>
        <Tab value="form" icon={<EditNoteIcon />} iconPosition="start" label={t('فرم')} />
        <Tab value="voice" icon={<MicNoneIcon />} iconPosition="start" label={t('صدا')} />
        <Tab value="chat" icon={<ChatOutlinedIcon />} iconPosition="start" label={t('چت')} />
      </Tabs>

      {tab === 'voice' && (
        <Box sx={{ mb: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
            <VoiceInputButton speech={speech} />
            {!speech.mode && (
              <Typography variant="body2" color="text.secondary">
                {t('میکروفون در این مرورگر در دسترس نیست؛ متن را در کادر زیر تایپ یا جای‌گذاری کنید.')}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary">
              {t('مثال: «{{sample}}»', { sample: t(VOICE_SAMPLE) })}
            </Typography>
          </Stack>
          {speech.error && <Alert severity="warning" sx={{ mt: 1 }} onClose={speech.clearError}>{speech.error}</Alert>}
          <TextField fullWidth multiline minRows={2} sx={{ mt: 1.5 }} label={t('متن گفته‌شده (قابل ویرایش)')}
            value={transcript} onChange={(e) => setTranscript(e.target.value)} />
          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
            <Button variant="contained" onClick={addTranscript} disabled={!transcript.trim()}>{t('افزودن به جدول')}</Button>
            <Button onClick={() => setTranscript('')} disabled={!transcript}>{t('پاک کردن متن')}</Button>
          </Stack>
          <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
            {t('مبلغ را با هر ضریبی بگویید («سیصد و پنجاه هزار»، «یک میلیون و دویست»، «یک و نیم میلیون»، ریال)؛ «هر کدوم» یعنی قیمت واحد و مبلغ بدون نشانه جمع ردیف است.')}
          </Typography>
        </Box>
      )}

      {tab === 'chat' && (
        <Box sx={{ mb: 2 }}>
          <Box role="log" aria-live="polite" sx={{
            height: 220, overflowY: 'auto', p: 1.5, mb: 1, borderRadius: 1, border: 1, borderColor: 'divider', bgcolor: 'action.hover',
          }}>
            {chat.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                {t('ردیف‌ها را مثل پیام بنویسید، مثلاً «دو تا فیلتر روغن هر کدوم ۳۵۰ هزار، کفپوش ۱٫۵ میلیون». برای اصلاح: «حذف ردیف ۲»، «حذف آخری»، «پاک کن همه».')}
              </Typography>
            )}
            {chat.map((entry, index) => (
              <Box key={index} sx={{ display: 'flex', justifyContent: entry.from === 'user' ? 'flex-start' : 'flex-end', mb: 0.75 }}>
                <Chip
                  color={entry.from === 'user' ? 'primary' : 'default'}
                  variant={entry.from === 'user' ? 'filled' : 'outlined'}
                  label={entry.text}
                  sx={{ height: 'auto', maxWidth: '85%', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.75 } }}
                />
              </Box>
            ))}
            <span ref={chatEnd} />
          </Box>
          <Stack direction="row" spacing={1}>
            <TextField fullWidth size="small" value={message} placeholder={t('پیام…')}
              inputProps={{ 'aria-label': t('پیام چت فاکتور') }}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } }} />
            <Button variant="contained" endIcon={<SendIcon />} onClick={sendChat} disabled={!message.trim()}>{t('ارسال')}</Button>
          </Stack>
        </Box>
      )}

      {note && tab === 'voice' && <Alert severity={note.severity} sx={{ mb: 2 }} onClose={() => setNote(null)}>{note.text}</Alert>}

      <ExpenseItemsEditor items={items} onChange={setItems} disabled={saving} />

      {result && <Alert severity={result.severity} sx={{ mt: 2 }} onClose={() => setResult(null)}>{result.text}</Alert>}

      <Stack direction="row" spacing={1} sx={{ mt: 2 }} alignItems="center" flexWrap="wrap" useFlexGap>
        <Button variant="contained" onClick={save} disabled={!canSave}>{t('ثبت فاکتور به‌عنوان هزینه')}</Button>
        <Typography variant="body2" color="text.secondary">
          {t('{{n}} ردیف — جمع {{total}}', { n: formatNumber(items.length), total: formatMoneyExact(total) })}
        </Typography>
      </Stack>
    </Paper>
  );
};

export default memo(PurchaseInvoicePanel);
