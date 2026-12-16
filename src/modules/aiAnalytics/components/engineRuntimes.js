import { formatNumber } from '@/utils';

// اجراکننده‌های مدل محلی که موتور گفتگو پشتیبانی می‌کند
export const RUNTIMES = [
  { id: 'ollama', label: 'Ollama', defaultUrl: 'http://127.0.0.1:11434' },
  { id: 'vllm', label: 'vLLM', defaultUrl: 'http://127.0.0.1:8000/v1' },
  { id: 'openai-compatible', label: 'OpenAI-compatible (LM Studio, LocalAI, …)', defaultUrl: 'http://127.0.0.1:1234/v1' },
];

export const formatSize = (bytes) => (bytes ? `${formatNumber(Math.round((bytes / 1024 ** 3) * 10) / 10)} GB` : null);

// ✅ سرویس‌دهنده‌های ابری که سوپرادمین می‌تواند از صفحه انتخاب کند
export const CLOUD_RUNTIMES = [
  { id: 'anthropic', label: 'Claude (Anthropic)', modelHint: 'claude-sonnet-5-5', urlHint: 'https://api.anthropic.com' },
  { id: 'openai-compatible', label: 'سازگار با OpenAI', modelHint: 'gpt-4.1', urlHint: 'https://api.openai.com/v1' },
];
