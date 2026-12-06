export interface SiteConfig {
  title: string;
  subTitle: string;
  description: string;
  author: string;
  avatarUrl: string;
  siteUrl: string;
  repoOwner: string;
  repoName: string;
  postsPerPage: number;
  cloudflareAnalyticsToken?: string;
  giscus: {
    repo: `${string}/${string}`;
    repoId: string;
    category: string;
    categoryId: string;
    mapping: 'pathname' | 'url' | 'title' | 'og:title';
    theme: string;
    lang: string;
  };
}

export const siteConfig: SiteConfig = {
  title: 'Night1008',
  subTitle: '静以修身，俭以养德',
  description: 'Night1008 的个人博客，记录技术架构、开发思路、工具与思考。',
  author: 'night1008',
  avatarUrl: '/favicon.png',
  siteUrl: 'https://night1008.github.io',
  repoOwner: 'night1008',
  repoName: 'night1008.github.io',
  postsPerPage: 15,
  cloudflareAnalyticsToken: '8cdc197c4962460fb3a43cf5c111d68c',
  giscus: {
    // 仓库 Discussions 评论配置：https://giscus.app
    repo: 'night1008/night1008.github.io',
    repoId: 'MDEwOlJlcG9zaXRvcnk3MTAzMzIyNg==', // GitHub GraphQL Node ID for night1008/night1008.github.io
    category: 'Announcements',
    categoryId: 'DIC_kwDOM74Vls4CjT5c',
    mapping: 'pathname',
    theme: 'preferred_color_scheme',
    lang: 'zh-CN',
  },
};
