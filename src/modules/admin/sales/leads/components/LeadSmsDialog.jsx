import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Chip, Stack, TextField, Typography } from '@mui/material';

import FormDialog from '../../components/FormDialog';
import { sendLeadSms } from '../../api/salesApi';

// متن‌های آماده؛ نام شخص تماس جای‌گذاری می‌شود
const TEMPLATES = [
  'سلام {name}، درخواست شما در باتورو دریافت شد؛ کارشناس ما به‌زودی با شما تماس می‌گیرد.',
  'سلام {name}، برای هماهنگی جلسه‌ی دموی باتورو لطفاً زمان مناسب خود را اعلام کنید.',
  'سلام {name}، پیش‌فاکتور و اطلاعات پلن‌های باتورو برای شما آماده است.',
];

// ✅ پیامک به شماره‌ی تماس سرنخ؛ متن در تاریخچه‌ی همان سرنخ ثبت می‌شود
const LeadSmsDialog = ({ open, lead, onClose, onSent }) => {
  const { t } = useTranslation();
  const [body, setBody] = useState('');
  const fill = (text) => setBody(t(text).replace('{name}', lead?.contactName ?? ''));

  const submit = async () => {
    const result = await sendLeadSms(lead.id, body);
    if (!result.sent) throw new Error(t('پیامک ارسال نشد: {{error}}', { error: result.error ?? '—' }));
    onSent?.(result);
  };

  return (
    <FormDialog open={open} title="ارسال پیامک به سرنخ" submitLabel="ارسال پیامک" onClose={onClose} onSubmit={submit}
      disabled={body.trim().length < 2}>
      <Typography variant="body2">
        {lead?.companyName} — {lead?.contactName} — <span dir="ltr">{lead?.phone}</span>
      </Typography>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {TEMPLATES.map((text, index) => (
          <Chip key={index} size="small" variant="outlined" label={t('متن آماده {{n}}', { n: index + 1 })} onClick={() => fill(text)} />
        ))}
      </Stack>
      <TextField
        autoFocus multiline minRows={3} fullWidth label={t('متن پیامک')} value={body}
        onChange={(e) => setBody(e.target.value)} slotProps={{ htmlInput: { maxLength: 500 } }}
        helperText={t('{{n}} از ۵۰۰ نویسه', { n: body.length })}
      />
      <Alert severity="info" sx={{ py: 0 }}>{t('متن پیامک در تاریخچه‌ی همین سرنخ ثبت می‌شود.')}</Alert>
    </FormDialog>
  );
};

export default LeadSmsDialog;
