import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { LargerTextScope } from '@/components/common/utility';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { ConfirmDialog } from '@/components';
import { useTenantContext } from '@/context';

import * as api from '../api/excelAssistantApi';
import { SESSION_STATUS, STEP, STEPS } from '../constants';
import { isClosed, mappingReady, newIdempotencyKey, stepForStatus, toMappingPayload } from '../utils/assistant';
import UploadFilesStep from '../components/UploadFilesStep';
import InspectStep from '../components/InspectStep';
import IdentifyStep from '../components/IdentifyStep';
import MapColumnsStep from '../components/MapColumnsStep';
import RelationshipsStep from '../components/RelationshipsStep';
import ValidateStep from '../components/ValidateStep';
import PreviewStep from '../components/PreviewStep';
import ConfirmStep from '../components/ConfirmStep';
import ResultStep from '../components/ResultStep';
import HistoryPanel from '../components/HistoryPanel';

// ✅ دستیار هوشمند ورود اطلاعات از اکسل: چند فایل ⇐ بررسی ⇐ پیشنهاد نگاشت ⇐ روابط ⇐ بررسی ⇐ پیش‌نمایش ⇐ تأیید ⇐ نتیجه
const ExcelAssistantPage = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const compact = useMediaQuery(theme.breakpoints.down('md'));
  const { tenant } = useTenantContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const [tab, setTab] = useState('assistant');
  const [step, setStep] = useState(STEP.UPLOAD);
  const [session, setSession] = useState(null);
  const [sheets, setSheets] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [validation, setValidation] = useState(null);
  const [result, setResult] = useState(null);
  const [useCloud, setUseCloud] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(null);

  const sessionId = searchParams.get('session');

  useEffect(() => {
    api.getFieldCatalog().then(setCatalog).catch((err) => setError(err.message));
  }, []);

  // جلسه‌ای که همین صفحه ساخته یا بارگذاری کرده (تا تغییر ?session= آن را دوباره بارگذاری نکند)
  const currentId = useRef(null);

  const applySession = useCallback((next) => {
    currentId.current = String(next.id);
    setSession(next);
    setSheets(next.mapping?.sheets ?? []);
  }, []);

  // ادامه‌ی جلسه‌ی ذخیره‌شده (?session=ID)
  useEffect(() => {
    if (!sessionId || sessionId === currentId.current) return undefined;
    let active = true;
    (async () => {
      try {
        const loaded = await api.getSession(sessionId);
        if (!active) return;
        applySession(loaded);
        setUseCloud(loaded.useCloudAi);
        const resumeStep = stepForStatus(loaded.status);
        if (resumeStep === STEP.CONFIRM) setValidation(await api.validateSession(loaded.id));
        if (resumeStep === STEP.RESULT) setResult(await api.getResult(loaded.id));
        if (active) setStep(resumeStep);
      } catch (err) {
        if (active) setError(err.message);
      }
    })();
    return () => {
      active = false;
    };
  }, [sessionId, applySession]);

  const run = async (action) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
    } catch (err) {
      setError(err.message);
      if (err.validation) {
        setValidation(err.validation);
        setStep(STEP.VALIDATE);
      }
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    currentId.current = null;
    setSession(null);
    setSheets([]);
    setValidation(null);
    setResult(null);
    setIdempotencyKey(null);
    setError(null);
    setNotice(null);
    setStep(STEP.UPLOAD);
    setSearchParams({}, { replace: true });
  };

  // ------------------------------------------------------------------ اقدام‌های هر مرحله

  const upload = (files) =>
    run(async () => {
      let current = session;
      if (!current) {
        current = await api.createSession(useCloud);
        currentId.current = String(current.id);
        setSearchParams({ session: String(current.id) }, { replace: true });
      }
      applySession(await api.uploadFiles(current.id, files));
    });

  const removeFile = (fileId) => run(async () => applySession(await api.removeFile(session.id, fileId)));

  const changeHeaderRow = (fileId, sheetIndex, headerRow) =>
    run(async () => applySession(await api.inspect(session.id, [{ fileId, sheetIndex, headerRow }])));

  const saveSheets = async () => {
    const saved = await api.saveMappings(session.id, toMappingPayload(sheets));
    applySession(saved);
    return saved;
  };

  const saveTemplate = (sheet, name) =>
    run(async () => {
      await saveSheets();
      await api.saveTemplate(session.id, { fileId: sheet.fileId, sheetIndex: sheet.sheetIndex, name });
      setNotice(t('قالب «{{name}}» ذخیره شد.', { name }));
    });

  const editRow = (edit) =>
    run(async () => {
      await api.updateRows(session.id, { edits: [edit] });
      setValidation(await api.validateSession(session.id));
    });

  const skipRow = (skip) =>
    run(async () => {
      await api.updateRows(session.id, { skips: [skip] });
      setValidation(await api.validateSession(session.id));
    });

  const openConfirm = () => {
    // یک کلید برای این تأیید؛ تکرار همین درخواست (مثلاً قطع شبکه) ورود دوباره انجام نمی‌دهد
    setIdempotencyKey((key) => key ?? newIdempotencyKey());
    setConfirmOpen(true);
  };

  const confirm = () => {
    setConfirmOpen(false);
    run(async () => {
      const outcome = await api.confirmImport(session.id, idempotencyKey);
      setResult(outcome);
      setStep(STEP.RESULT);
      if (outcome.status !== SESSION_STATUS.COMMITTED) setIdempotencyKey(null);
    });
  };

  const cancel = () => {
    setCancelOpen(false);
    run(async () => {
      await api.cancelSession(session.id);
      reset();
      setNotice(t('ورود اطلاعات لغو شد؛ هیچ اطلاعاتی ذخیره نشد.'));
    });
  };

  const next = () => {
    switch (step) {
      case STEP.UPLOAD:
        return setStep(STEP.INSPECT);
      case STEP.INSPECT:
        return run(async () => {
          applySession(await api.suggestMappings(session.id));
          setStep(STEP.IDENTIFY);
        });
      case STEP.IDENTIFY:
        return run(async () => {
          await saveSheets();
          setStep(STEP.MAP);
        });
      case STEP.MAP:
        return run(async () => {
          await saveSheets();
          applySession(await api.mapRelationships(session.id));
          setStep(STEP.RELATIONSHIPS);
        });
      case STEP.RELATIONSHIPS:
        return run(async () => {
          setValidation(await api.validateSession(session.id));
          setStep(STEP.VALIDATE);
        });
      case STEP.VALIDATE:
        return setStep(STEP.PREVIEW);
      case STEP.PREVIEW:
        return run(async () => {
          const fresh = await api.validateSession(session.id);
          setValidation(fresh);
          if (fresh.canConfirm) setStep(STEP.CONFIRM);
          else setError(t('هنوز ردیف نامعتبر، تکراری یا نیازمند بررسی وجود دارد.'));
        });
      default:
        return undefined;
    }
  };

  const included = sheets.filter((s) => s.included);
  const canNext = (() => {
    if (busy) return false;
    switch (step) {
      case STEP.UPLOAD:
        return !!session && session.files.length > 0;
      case STEP.INSPECT:
        return session?.summary.totalSheets > 0;
      case STEP.IDENTIFY:
        return included.length > 0 && included.every((s) => s.entityType && s.entityConfirmed);
      case STEP.MAP:
        return mappingReady(sheets, catalog);
      case STEP.PREVIEW:
        return true;
      default:
        return step < STEP.CONFIRM;
    }
  })();

  const nextLabel = {
    [STEP.UPLOAD]: 'بررسی فایل‌ها',
    [STEP.INSPECT]: 'پیشنهاد نگاشت',
    [STEP.IDENTIFY]: 'نگاشت ستون‌ها',
    [STEP.MAP]: 'بررسی روابط',
    [STEP.RELATIONSHIPS]: 'بررسی اطلاعات',
    [STEP.VALIDATE]: 'پیش‌نمایش ردیف‌ها',
    [STEP.PREVIEW]: 'ادامه به تأیید',
  }[step];

  const open = session && !isClosed(session.status) && step !== STEP.RESULT;

  const renderStep = () => {
    switch (step) {
      case STEP.UPLOAD:
        return (
          <UploadFilesStep
            files={session?.files ?? []}
            busy={busy}
            onUpload={upload}
            onRemove={removeFile}
            cloudAllowed={session ? session.cloudAvailable : !!tenant?.excelCloudAiEnabled}
            useCloud={useCloud}
            onUseCloudChange={setUseCloud}
            sessionStarted={!!session}
          />
        );
      case STEP.INSPECT:
        return <InspectStep files={session.files} busy={busy} onHeaderRowChange={changeHeaderRow} />;
      case STEP.IDENTIFY:
        return (
          <IdentifyStep
            sheets={sheets}
            catalog={catalog}
            provider={session.aiProvider}
            warnings={session.mapping?.warnings}
            threshold={session.reviewThreshold}
            onChange={setSheets}
          />
        );
      case STEP.MAP:
        return (
          <MapColumnsStep
            sheets={sheets}
            catalog={catalog}
            files={session.files}
            threshold={session.reviewThreshold}
            onChange={setSheets}
            onSaveTemplate={saveTemplate}
            busy={busy}
          />
        );
      case STEP.RELATIONSHIPS:
        return <RelationshipsStep relationships={session.relationships} />;
      case STEP.VALIDATE:
        return <ValidateStep validation={validation} busy={busy} onDownloadErrors={() => run(() => api.downloadErrorReport(session.id))} />;
      case STEP.PREVIEW:
        return <PreviewStep sessionId={session.id} sheets={validation?.sheets ?? []} busy={busy} onEditRow={editRow} onSkipRow={skipRow} />;
      case STEP.CONFIRM:
        return <ConfirmStep validation={validation} relationships={session.relationships} provider={session.aiProvider} busy={busy} />;
      default:
        return <ResultStep result={result} />;
    }
  };

  return (
    <LargerTextScope>
      <Box sx={{ maxWidth: 1200, mx: 'auto', py: 3 }}>
        <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
          {t('دستیار هوشمند ورود اطلاعات')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t('فایل‌های اکسل با هر ساختاری را بارگذاری کنید؛ دستیار ستون‌ها و روابط را تشخیص می‌دهد و پس از تأیید شما ذخیره می‌کند.')}
        </Typography>

        <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 2 }}>
          <Tab value="assistant" label={t('ورود اطلاعات')} />
          <Tab value="history" label={t('سابقه')} />
        </Tabs>

        {tab === 'history' ? (
          <HistoryPanel
            onResume={(id) => {
              setTab('assistant');
              setSearchParams({ session: String(id) }, { replace: true });
            }}
          />
        ) : (
          <Card variant="outlined">
            <CardContent>
              <Stepper activeStep={step} alternativeLabel={!compact} orientation={compact ? 'vertical' : 'horizontal'} sx={{ mb: 3 }}>
                {STEPS.map((label, index) => (
                  <Step key={label} completed={step > index || (step === STEP.RESULT && result?.status === SESSION_STATUS.COMMITTED)}>
                    <StepLabel>{compact && index !== step ? '' : t(label)}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              {notice && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  {notice}
                </Alert>
              )}

              {renderStep()}

              <Stack direction="row" spacing={1} justifyContent="space-between" flexWrap="wrap" useFlexGap sx={{ mt: 3 }}>
                <Stack direction="row" spacing={1}>
                  {step > STEP.UPLOAD && step < STEP.RESULT && (
                    <Button disabled={busy} onClick={() => setStep((s) => s - 1)}>
                      {t('قبلی')}
                    </Button>
                  )}
                  {open && (
                    <Button color="error" disabled={busy} onClick={() => setCancelOpen(true)}>
                      {t('لغو ورود')}
                    </Button>
                  )}
                </Stack>

                {step < STEP.CONFIRM && (
                  <Button variant="contained" onClick={next} disabled={!canNext}>
                    {busy ? <CircularProgress size={22} color="inherit" /> : t(nextLabel)}
                  </Button>
                )}
                {step === STEP.CONFIRM && (
                  <Button variant="contained" color="success" onClick={openConfirm} disabled={busy || !validation?.canConfirm}>
                    {busy ? <CircularProgress size={22} color="inherit" /> : t('تأیید و ذخیره')}
                  </Button>
                )}
                {step === STEP.RESULT && (
                  <Button variant="contained" onClick={reset}>
                    {t('ورود جدید')}
                  </Button>
                )}
              </Stack>
            </CardContent>
          </Card>
        )}

        <ConfirmDialog
          open={confirmOpen}
          title="تأیید ورود اطلاعات"
          message={t('{{count}} رکورد در یک مرحله ذخیره می‌شود. این کار قابل بازگشت خودکار نیست. ادامه می‌دهید؟', {
            count: validation?.summary.validRecords ?? 0,
          })}
          confirmText="تأیید و ذخیره"
          cancelText="انصراف"
          severity="info"
          onConfirm={confirm}
          onCancel={() => setConfirmOpen(false)}
        />

        <ConfirmDialog
          open={cancelOpen}
          title="لغو ورود اطلاعات"
          message={t('جلسه بسته و فایل‌های بارگذاری‌شده حذف می‌شوند. هیچ اطلاعاتی ذخیره نشده است.')}
          confirmText="لغو ورود"
          cancelText="بازگشت"
          severity="error"
          onConfirm={cancel}
          onCancel={() => setCancelOpen(false)}
        />
      </Box>
    </LargerTextScope>
  );
};

export default memo(ExcelAssistantPage);
