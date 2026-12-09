// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE_URL } from './src/site.config.ts';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // 感謝頁與各語言的 404 不列入
      filter: (page) => !page.includes('/thanks/') && !page.includes('/404/'),
      // 讓 sitemap 標出同一頁的各語言版本；語言清單要和 src/i18n/index.ts 一致
      i18n: {
        defaultLocale: 'zh',
        locales: { zh: 'zh-Hant-TW', en: 'en', ja: 'ja', ko: 'ko' },
      },
    }),
  ],
  devToolbar: { enabled: false },
});
