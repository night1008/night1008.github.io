import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';

// 读取旧版 Gmeek 的历史 URL 映射，生成 301/meta 自动跳转，保证 SEO 与旧链接不失效
const legacyRedirects = {
  '/tag.html': '/tags',
  '/page1.html': '/',
  '/page2.html': '/page/2',
  '/page3.html': '/page/3',
  '/page4.html': '/page/4',
  '/page5.html': '/page/5',
  '/page6.html': '/page/6',
};
try {
  if (fs.existsSync('./blogBase.json')) {
    const blogBase = JSON.parse(fs.readFileSync('./blogBase.json', 'utf-8'));
    for (const [key, item] of Object.entries(blogBase.postListJson || {})) {
      const issueNumber = key.replace(/^P/, '');
      if (item.postUrl) {
        // 将旧链接 /post/xxx.html 重定向到新文章地址 /posts/{number}
        const cleanOldUrl = item.postUrl.startsWith('/') ? item.postUrl : `/${item.postUrl}`;
        legacyRedirects[cleanOldUrl] = `/posts/${issueNumber}`;
      }
    }
  }
} catch (e) {
  console.warn('Could not load legacy redirects:', e);
}

// https://astro.build/config
export default defineConfig({
  site: 'https://night1008.github.io',
  redirects: legacyRedirects,
  vite: {
    plugins: [tailwindcss()],
  },
});

