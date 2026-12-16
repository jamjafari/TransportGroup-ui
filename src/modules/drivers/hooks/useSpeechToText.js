import { useCallback, useEffect, useRef, useState } from 'react';

import i18n from '@/i18n';
import toApiError from '@/services/apiError';
import { getSpeechEngine } from '@/modules/help/speech/engines';
import { driverMessaging } from '@/modules/messaging/api/messagingApi';

// ✅ گفتار به متن برای راننده.
//   «server»: صدا با MediaRecorder ضبط و به سرور فرستاده می‌شود (مدل Whisper محلی/ابری در سرویس AI) — کیفیت بهتر فارسی
//   «browser»: همان موتور گفتار مرورگر جستجوی راهنما (Web Speech API) — وقتی سرویس سرور در دسترس نیست
// میکروفون فقط در HTTPS (یا localhost) کار می‌کند. متن همیشه پیش از ارسال به راننده نشان داده می‌شود.

const RECORDER_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];

const canRecord = () =>
  typeof window !== 'undefined'
  && typeof window.MediaRecorder !== 'undefined'
  && !!navigator.mediaDevices?.getUserMedia;

export const detectSpeechMode = (serverAvailable) => {
  if (typeof window !== 'undefined' && window.isSecureContext === false) return null;
  if (serverAvailable && canRecord()) return 'server';
  if (getSpeechEngine().isSupported()) return 'browser';
  return null;
};

const micErrorText = (name) => {
  if (name === 'NotAllowedError' || name === 'not-allowed' || name === 'service-not-allowed') {
    return i18n.t('اجازه‌ی استفاده از میکروفون داده نشده است. از تنظیمات مرورگر اجازه دهید.');
  }
  if (name === 'NotFoundError' || name === 'audio-capture') return i18n.t('میکروفونی پیدا نشد.');
  if (name === 'no-speech') return i18n.t('صدایی شنیده نشد؛ دوباره تلاش کنید.');
  if (name === 'network') return i18n.t('تشخیص گفتار مرورگر به اینترنت نیاز دارد.');
  return i18n.t('تبدیل گفتار به متن انجام نشد؛ لطفاً متن را تایپ کنید.');
};

// transcribe: تابع ارسال صدا به سرور (اپ راننده یا اپ دیسپچ هر کدام اندپوینت خود را دارند)
const useSpeechToText = ({
  serverAvailable = false, maxSeconds = 60, language = 'fa', onText, transcribe = driverMessaging.transcribe,
} = {}) => {
  const [status, setStatus] = useState('idle'); // idle | listening | processing
  const [error, setError] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  // سرویس گفتار سرور پیکربندی شده ولی پاسخ نداد (۵۰۳/قطع) ⇒ از دفعه‌ی بعد تشخیص گفتار مرورگر
  const [serverDown, setServerDown] = useState(false);

  const onTextRef = useRef(onText);
  const recorderRef = useRef(null);
  const browserStopRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    onTextRef.current = onText;
  }, [onText]);

  const mode = detectSpeechMode(serverAvailable && !serverDown);

  const clearTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const releaseStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const stop = useCallback(() => {
    clearTimer();
    if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
    browserStopRef.current?.();
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimer();
      try {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') recorderRef.current.stop();
        browserStopRef.current?.();
      } catch {
        // نادیده: صفحه در حال بسته شدن است
      }
      releaseStream();
    };
  }, []);

  const startServer = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    const mimeType = RECORDER_TYPES.find((type) => window.MediaRecorder.isTypeSupported?.(type));
    const recorder = new window.MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];
    recorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data?.size) chunks.push(event.data);
    };
    recorder.onstop = async () => {
      releaseStream();
      recorderRef.current = null;
      if (!mountedRef.current) return;
      const blob = new Blob(chunks, { type: recorder.mimeType || mimeType || 'audio/webm' });
      if (!blob.size) {
        setStatus('idle');
        setError(micErrorText('no-speech'));
        return;
      }
      setStatus('processing');
      const response = await transcribe(blob, language);
      if (!mountedRef.current) return;
      setStatus('idle');
      if (response.success && response.data?.text) {
        onTextRef.current?.(response.data.text);
        return;
      }
      const apiError = toApiError(response, 'تبدیل گفتار به متن انجام نشد؛ لطفاً متن را تایپ کنید.');
      const canFallBack = (apiError.status === 503 || apiError.status === 0) && detectSpeechMode(false) === 'browser';
      if (canFallBack) setServerDown(true);
      setError(canFallBack
        ? i18n.t('تبدیل گفتار روی سرور در دسترس نبود؛ دوباره میکروفون را بزنید تا با تشخیص گفتار مرورگر انجام شود.')
        : apiError.message);
    };

    recorder.start();
    setStatus('listening');
    const startedAt = Date.now();
    setElapsed(0);
    timerRef.current = setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAt) / 1000);
      setElapsed(seconds);
      if (seconds >= maxSeconds) stop();
    }, 500);
  }, [language, maxSeconds, stop, transcribe]);

  const startBrowser = useCallback(() => {
    setStatus('listening');
    browserStopRef.current = getSpeechEngine().start({
      lang: language,
      onFinal: (text) => {
        if (text) onTextRef.current?.(text);
      },
      onError: (code) => {
        if (mountedRef.current && code !== 'aborted') setError(micErrorText(code));
      },
      onEnd: () => {
        browserStopRef.current = null;
        if (mountedRef.current) setStatus('idle');
      },
    });
  }, [language]);

  const start = useCallback(async () => {
    setError(null);
    if (!mode) {
      setError(i18n.t('این مرورگر از تبدیل گفتار به متن پشتیبانی نمی‌کند؛ لطفاً متن را تایپ کنید.'));
      return;
    }
    try {
      if (mode === 'server') await startServer();
      else startBrowser();
    } catch (err) {
      releaseStream();
      setStatus('idle');
      setError(micErrorText(err?.name));
    }
  }, [mode, startServer, startBrowser]);

  return { mode, status, error, elapsed, maxSeconds, start, stop, clearError: () => setError(null) };
};

export default useSpeechToText;
