import { useCallback, useEffect, useRef, useState } from 'react';

import { getSpeechEngine } from './engines';

// ✅ وضعیت ضبط گفتار: idle | listening | error
const useSpeechInput = ({ lang, onFinal }) => {
  const engine = getSpeechEngine();
  const supported = engine.isSupported();

  const [status, setStatus] = useState('idle');
  const [partial, setPartial] = useState('');
  const [error, setError] = useState(null);
  const stopRef = useRef(null);
  const onFinalRef = useRef(onFinal);

  useEffect(() => {
    onFinalRef.current = onFinal;
  }, [onFinal]);

  const stop = useCallback(() => {
    stopRef.current?.();
    stopRef.current = null;
    setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
  }, []);

  const start = useCallback(() => {
    if (!supported) {
      setError('not-supported');
      setStatus('error');
      return;
    }
    stopRef.current?.();
    setError(null);
    setPartial('');
    setStatus('listening');
    stopRef.current = engine.start({
      lang,
      onPartial: setPartial,
      onFinal: (text) => {
        setPartial(text);
        onFinalRef.current?.(text);
      },
      onError: (code) => {
        // «صحبتی شنیده نشد» خطای جدی نیست
        setError(code);
        setStatus(code === 'aborted' ? 'idle' : 'error');
      },
      onEnd: () => {
        stopRef.current = null;
        setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
      },
    });
  }, [engine, lang, supported]);

  // بستن دیالوگ یا ترک صفحه، میکروفون را آزاد کند
  useEffect(() => () => stopRef.current?.(), []);

  return { supported, status, partial, error, start, stop, sendsAudioToCloud: engine.sendsAudioToCloud };
};

export default useSpeechInput;
