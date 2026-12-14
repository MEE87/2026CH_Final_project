// @ts-check
import { defineConfig } from 'astro/config';

// 部署到 GitHub Pages 時，workflow 會帶入 SITE 與 BASE_PATH。
// 本機開發不用設定。
export default defineConfig({
  site: process.env.SITE || undefined,
  base: process.env.BASE_PATH || '/',
});
