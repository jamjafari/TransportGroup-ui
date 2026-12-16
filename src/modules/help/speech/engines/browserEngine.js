// ✅ موتور گفتار مرورگر (Web Speech API) — بدون دانلود.
// توجه: در Chrome صدا برای تشخیص به سرورهای Google فرستاده می‌شود؛ Edge از سرویس Microsoft استفاده می‌کند.
// هر موتور دیگری (مثلاً مدل محلی) فقط باید همین قرارداد را پیاده کند:
//   isSupported(): boolean
//   start({ lang, onPartial(text), onFinal(text), onError(code), onEnd() }): () => void   // تابع توقف

const getCtor = () =>
  typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null;

const LANG_TAGS = { fa: 'fa-IR', en: 'en-US' };

const browserEngine = {
  id: 'browser',
  sendsAudioToCloud: true,

  isSupported: () => !!getCtor(),

  start({ lang, onPartial, onFinal, onError, onEnd }) {
    const Ctor = getCtor();
    if (!Ctor) {
      onError?.('not-supported');
      onEnd?.();
      return () => {};
    }

    const recognition = new Ctor();
    recognition.lang = LANG_TAGS[lang] ?? lang;
    recognition.interimResults = true;
    recognition.continuous = false; // یک جمله؛ با سکوت خودش تمام می‌شود
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += text;
        else interim += text;
      }
      if (interim) onPartial?.(interim);
      if (final) onFinal?.(final.trim());
    };
    // کدهای رایج: not-allowed (اجازه‌ی میکروفون)، no-speech، network، audio-capture
    recognition.onerror = (event) => onError?.(event.error || 'unknown');
    recognition.onend = () => onEnd?.();

    try {
      recognition.start();
    } catch {
      onError?.('start-failed');
      onEnd?.();
    }

    return () => {
      try {
        recognition.abort();
      } catch {
        // قبلاً متوقف شده
      }
    };
  },
};

export default browserEngine;
