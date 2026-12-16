import fs from 'fs';
import path from 'path';

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// ✅ نسخه‌ی بدون صفحه‌ی تجاری (اینترانت، VITE_MARKETING_ENABLED=false): تصاویر public/marketing در خروجی نمی‌مانند.
// کد صفحه‌ی تجاری در این نسخه هرگز نمایش داده نمی‌شود (AppRouter)، پس تصاویرش فقط حجم بسته را زیاد می‌کنند.
const dropMarketingAssets = (enabled) => {
  let outDir = 'dist';
  return {
    name: 'drop-marketing-assets',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (enabled) return;
      fs.rmSync(path.join(outDir, 'marketing'), { recursive: true, force: true });
    },
  };
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const marketingEnabled = env.VITE_MARKETING_ENABLED !== 'false';

  return {
    plugins: [react(), dropMarketingAssets(marketingEnabled)],

    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },

    server: {
      proxy: {
        '/api': {
          target: process.env.VITE_PROXY_TARGET || 'http://localhost:5119',
          changeOrigin: true,
        },
      },
    },
  };
});
