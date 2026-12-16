import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  LinearProgress,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DownloadIcon from '@mui/icons-material/Download';

import { ConfirmDialog } from '@/components';
import { formatNumber } from '@/utils';

import { cancelModelPull, deleteEngineModel, getModelPulls, startModelPull } from '../api/aiAnalyticsApi';

// نمونه‌هایی از کتابخانه‌ی Ollama بر اساس توان سرور (هر نام دیگری از ollama.com/library هم قابل نوشتن است)
const SUGGESTIONS = [
  { size: 'کوچک (بدون GPU)', names: ['qwen2.5:3b', 'llama3.2:3b'] },
  { size: 'متوسط', names: ['qwen2.5:7b', 'llama3.1:8b'] },
  { size: 'بزرگ (GPU)', names: ['qwen2.5:14b', 'qwen2.5:32b'] },
];

const STATUS = {
  queued: { label: 'در صف', color: 'default' },
  downloading: { label: 'در حال دانلود', color: 'info' },
  verifying: { label: 'در حال بررسی فایل', color: 'info' },
  done: { label: 'دانلود شد', color: 'success' },
  failed: { label: 'ناموفق', color: 'error' },
  cancelled: { label: 'لغو شد', color: 'default' },
};
const ACTIVE = new Set(['queued', 'downloading', 'verifying']);
const POLL_MS = 2000;

const gb = (bytes) => formatNumber(Math.round((bytes / 1024 ** 3) * 100) / 100);

// ✅ دانلود مدل جدید روی Ollama با نمایش پیشرفت، لغو، و حذف مدل‌های دانلودشده (سوپرادمین).
// مدلِ در حال استفاده‌ی دستیار حذف نمی‌شود (سرور هم بررسی می‌کند).
const AIModelDownloads = ({ target = 'primary', providerType, baseUrl, models, inUseModel, onModelsChanged, onUse, onMessage }) => {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [starting, setStarting] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [cancelling, setCancelling] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const activeIds = useRef(new Set());

  const applyJobs = (list) => {
    // دانلودی که تمام شد ⇐ فهرست مدل‌ها تازه می‌شود
    const finished = list.filter((j) => activeIds.current.has(j.id) && j.status === 'done');
    activeIds.current = new Set(list.filter((j) => ACTIVE.has(j.status)).map((j) => j.id));
    setJobs(list);
    if (finished.length) {
      onModelsChanged();
      onMessage({ severity: 'success', text: t('مدل «{{model}}» دانلود شد و در فهرست آمد.', { model: finished[0].model }) });
    }
  };

  const refreshJobs = () => getModelPulls().then((data) => applyJobs(data.jobs ?? []), () => {});

  useEffect(() => {
    refreshJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const anyActive = jobs.some((j) => ACTIVE.has(j.status));
  useEffect(() => {
    if (!anyActive) return undefined;
    const timer = setInterval(refreshJobs, POLL_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anyActive]);

  const start = async (model = name) => {
    const value = model.trim();
    if (!value) return;
    setStarting(true);
    onMessage(null);
    try {
      const result = await startModelPull({ model: value, providerType, baseUrl, target });
      if (result.result === 'started' || result.result === 'existing') {
        setName('');
        await refreshJobs();
      } else if (result.result === 'busy') {
        onMessage({ severity: 'warning', text: t('دانلود «{{model}}» در جریان است؛ هر بار فقط یک مدل دانلود می‌شود.', { model: result.job?.model }) });
      } else if (result.result === 'not-supported') {
        onMessage({ severity: 'warning', text: t('دانلود از داخل برنامه فقط برای Ollama ممکن است.') });
      } else {
        onMessage({ severity: 'warning', text: t('اجراکننده‌ی مدل محلی تنظیم نشده است؛ نوع و آدرس آن را وارد کنید.') });
      }
    } catch (error) {
      onMessage({ severity: 'error', text: error.message });
    } finally {
      setStarting(false);
    }
  };

  const cancel = async (job) => {
    setCancelling(job.id);
    try {
      await cancelModelPull(job.id);
      await refreshJobs();
    } catch (error) {
      onMessage({ severity: 'error', text: error.message });
    } finally {
      setCancelling(null);
    }
  };

  const confirmDelete = async () => {
    const model = deleteTarget;
    setDeleting(true);
    onMessage(null);
    try {
      const result = await deleteEngineModel({ model, providerType, baseUrl, target });
      if (result.result === 'deleted' || result.result === 'not-found') {
        onMessage({ severity: 'success', text: t('مدل «{{model}}» حذف شد.', { model }) });
        onModelsChanged();
      } else if (result.result === 'auth-failed') {
        onMessage({ severity: 'error', text: t('سرور کلید دسترسی را نپذیرفت؛ کلید را بررسی و ذخیره کنید.') });
      } else if (result.result === 'in-use') {
        onMessage({ severity: 'warning', text: result.detail === 'downloading'
          ? t('مدل «{{model}}» در حال دانلود است؛ ابتدا دانلود را لغو کنید.', { model })
          : t('مدل «{{model}}» اکنون موتور گفتگو است و حذف نمی‌شود. ابتدا مدل دیگری را ذخیره کنید.', { model }) });
      } else {
        onMessage({ severity: 'error', text: t('حذف مدل انجام نشد ({{reason}}).', { reason: result.detail || result.result }) });
      }
    } catch (error) {
      onMessage({ severity: 'error', text: error.message });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const recent = jobs.slice(0, 5);

  return (
    <Stack spacing={2}>
      <Typography variant="body2" fontWeight={600}>{t('مدل‌های دانلودشده')}</Typography>
      {models.length === 0 && (
        <Typography variant="body2" color="text.secondary">{t('هنوز مدلی دانلود نشده است.')}</Typography>
      )}
      {models.map((m) => {
        const inUse = !!inUseModel && (m.name === inUseModel || m.name === `${inUseModel}:latest`);
        return (
          <Stack key={m.name} direction="row" spacing={1} alignItems="center" sx={{ py: 0.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" dir="ltr" sx={{ textAlign: 'start', overflowWrap: 'anywhere' }}>{m.name}</Typography>
              <Typography variant="meta" color="text.secondary" dir="ltr" sx={{ display: 'block', textAlign: 'start' }}>
                {[m.parameterSize, m.quantization, m.sizeBytes ? `${gb(m.sizeBytes)} GB` : null].filter(Boolean).join(' · ')}
              </Typography>
            </Box>
            {inUse
              ? <Chip size="small" color="success" label={t('در حال استفاده')} />
              : <Button size="small" onClick={() => onUse(m.name)}>{t('استفاده')}</Button>}
            <Tooltip title={inUse ? t('مدل در حال استفاده حذف نمی‌شود') : t('حذف مدل')}>
              <span>
                <IconButton size="small" color="error" disabled={inUse} onClick={() => setDeleteTarget(m.name)} aria-label={t('حذف مدل')}>
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        );
      })}

      <Typography variant="body2" fontWeight={600} sx={{ pt: 1 }}>{t('دانلود مدل جدید')}</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'flex-start' }}>
        <TextField fullWidth size="small" label={t('نام مدل در Ollama')} value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') start(); }}
          placeholder="qwen2.5:7b"
          helperText={t('نام و برچسب مدل از ollama.com/library. دانلود چند دقیقه تا چند ساعت طول می‌کشد و چند گیگابایت فضا می‌گیرد.')}
          slotProps={{ htmlInput: { dir: 'ltr', maxLength: 200 } }} />
        <Button variant="outlined" sx={{ flexShrink: 0 }} disabled={starting || !name.trim() || anyActive}
          startIcon={starting ? <CircularProgress size={16} /> : <DownloadIcon />} onClick={() => start()}>
          {t('دانلود')}
        </Button>
      </Stack>
      <Stack spacing={0.5}>
        {SUGGESTIONS.map((s) => (
          <Stack key={s.size} direction="row" spacing={0.5} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="meta" color="text.secondary" sx={{ minWidth: 110 }}>{t(s.size)}:</Typography>
            {s.names.map((n) => (
              <Chip key={n} size="small" variant="outlined" label={n} sx={{ direction: 'ltr' }} onClick={() => setName(n)} />
            ))}
          </Stack>
        ))}
      </Stack>

      {recent.map((job) => {
        const status = STATUS[job.status] ?? STATUS.queued;
        const active = ACTIVE.has(job.status);
        return (
          <Box key={job.id} sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" dir="ltr" sx={{ textAlign: 'start', overflowWrap: 'anywhere' }}>{job.model}</Typography>
                <Typography variant="meta" color="text.secondary" dir="ltr" sx={{ display: 'block', textAlign: 'start', overflowWrap: 'anywhere' }}>{job.baseUrl}</Typography>
              </Box>
              <Chip size="small" color={status.color} label={t(status.label)} />
              {active && (
                <Tooltip title={t('لغو دانلود')}>
                  <span>
                    <IconButton size="small" disabled={cancelling === job.id} onClick={() => cancel(job)} aria-label={t('لغو دانلود')}>
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              )}
              {job.status === 'done' && job.model !== inUseModel && (
                <Button size="small" onClick={() => onUse(job.model)}>{t('استفاده از این مدل')}</Button>
              )}
            </Stack>
            {active && (
              <LinearProgress sx={{ mt: 1 }} variant={job.total ? 'determinate' : 'indeterminate'} value={job.percent ?? 0} />
            )}
            <Typography variant="meta" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
              {job.total
                ? t('{{done}} از {{total}} گیگابایت ({{percent}}٪)', { done: gb(job.completed), total: gb(job.total), percent: formatNumber(job.percent ?? 0) })
                : active ? t('در حال آماده‌سازی…') : ''}
              {job.status === 'failed' && job.detail ? ` — ${job.detail}` : ''}
            </Typography>
          </Box>
        );
      })}
      {anyActive && (
        <Alert severity="info">{t('دانلود در سرور ادامه دارد؛ می‌توانید صفحه را ببندید و بعداً برگردید.')}</Alert>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف مدل"
        message={t('مدل «{{model}}» از اجراکننده حذف شود؟ برای استفاده‌ی دوباره باید دوباره دانلود شود.', { model: deleteTarget })}
        confirmText="حذف"
        cancelText="انصراف"
        severity="error"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Stack>
  );
};

export default AIModelDownloads;
