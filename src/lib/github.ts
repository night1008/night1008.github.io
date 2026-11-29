import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { siteConfig } from '../config';
import type { Post, PostTag } from './types';
import { renderMarkdown } from './markdown';

const CACHE_DIR = path.resolve(process.cwd(), '.cache');
const CACHE_FILE = path.join(CACHE_DIR, 'posts.json');
const META_FILE = path.resolve(process.cwd(), 'src/data/posts-metadata.json');

// 加载预先为已有 Issue 生成的 Slug 和 Summary 映射
let postsMetadata: Record<string, { slug: string; summary: string }> = {};
try {
  if (fs.existsSync(META_FILE)) {
    postsMetadata = JSON.parse(fs.readFileSync(META_FILE, 'utf-8'));
  }
} catch (e) {
  console.warn('[Metadata] Could not load posts-metadata.json:', e);
}

interface RawGitHubIssue {
  id: number;
  number: number;
  title: string;
  body: string | null;
  state: string;
  created_at: string;
  updated_at: string;
  comments: number;
  html_url: string;
  user: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
  labels: Array<{
    name: string;
    color: string;
  }>;
  pull_request?: unknown;
}

export function parseIssueToPost(raw: RawGitHubIssue): Post {
  const bodyText = raw.body || '';
  const parsed = matter(bodyText);

  // 提取自定义 frontmatter 或已有 issue 预设元数据
  const data = parsed.data || {};
  const meta = postsMetadata[String(raw.number)];

  // 自定义 slug：优先 Issue 正文 Frontmatter，其次预设 metadata，最后回退为 issue 编号
  let slug = data.slug
    ? String(data.slug).trim()
    : meta?.slug
      ? String(meta.slug).trim()
      : String(raw.number);
  slug = slug.replace(/^\/+|\/+$/g, '').trim();

  // 提取摘要：优先 Frontmatter，其次预设 metadata，最后截取正文纯文本
  let summary = data.summary || data.description || meta?.summary;
  if (!summary) {
    summary = parsed.content
      .replace(/!\[.*?\]\(.*?\)/g, '') // 去除图片
      .replace(/\[([^\]]+)\]\(.*?\)/g, '$1') // 去除链接保留文本
      .replace(/[`#*~_>]/g, '') // 去除 markdown 标记
      .replace(/\r?\n+/g, ' ') // 换行转空格
      .trim()
      .slice(0, 160);
    if (summary.length >= 160) summary += '...';
  }

  // 提取标签
  const issueTags: PostTag[] = (raw.labels || []).map((l) => ({
    name: l.name,
    color: l.color ? `#${l.color}` : '#3b82f6',
  }));

  // 合并 frontmatter 中的 tags
  if (Array.isArray(data.tags)) {
    data.tags.forEach((t: string) => {
      const tagName = String(t).trim();
      if (tagName && !issueTags.some((it) => it.name === tagName)) {
        issueTags.push({ name: tagName, color: '#3b82f6' });
      }
    });
  }

  // 判断是否置顶
  const isPinned =
    Boolean(data.pinned) ||
    Boolean(data.top) ||
    issueTags.some((t) => t.name.toLowerCase() === 'pinned' || t.name.toLowerCase() === 'top');

  // 计算字数与阅读时间
  const cleanBody = parsed.content.replace(/[`#*~_>\[\]()!+-]/g, '').trim();
  const cnCount = (cleanBody.match(/[\u4e00-\u9fa5]/g) || []).length;
  const enCount = (cleanBody.replace(/[\u4e00-\u9fa5]/g, ' ').match(/[a-zA-Z0-9_-]+/g) || []).length;
  const wordCount = cnCount + enCount;
  const readingTime = Math.max(1, Math.ceil(wordCount / 300));

  return {
    id: raw.id,
    number: raw.number,
    title: raw.title,
    slug,
    content: parsed.content,
    summary,
    createdAt: data.date ? new Date(data.date).toISOString() : raw.created_at,
    updatedAt: raw.updated_at,
    tags: issueTags,
    isPinned,
    commentsCount: raw.comments,
    wordCount,
    readingTime,
    author: {
      name: raw.user?.login || siteConfig.author,
      avatarUrl: raw.user?.avatar_url || siteConfig.avatarUrl,
      url: raw.user?.html_url || `https://github.com/${siteConfig.author}`,
    },
    issueUrl: raw.html_url,
  };
}

async function fetchAllRawIssues(): Promise<RawGitHubIssue[]> {
  const token = process.env.GITHUB_TOKEN;
  const owner = siteConfig.repoOwner;
  const repo = siteConfig.repoName;

  const headers: Record<string, string> = {
    'User-Agent': 'Night1008-Astro-Blog',
    Accept: 'application/vnd.github.v3+json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const allIssues: RawGitHubIssue[] = [];
  let page = 1;
  const perPage = 100;

  try {
    while (true) {
      const url = `https://api.github.com/repos/${owner}/${repo}/issues?creator=${owner}&state=open&per_page=${perPage}&page=${page}`;
      const response = await fetch(url, { headers });

      if (!response.ok) {
        console.warn(`[GitHub API] Failed to fetch page ${page}: ${response.status} ${response.statusText}`);
        break;
      }

      const issues = (await response.json()) as RawGitHubIssue[];
      if (!Array.isArray(issues) || issues.length === 0) {
        break;
      }

      // 过滤掉 Pull Requests
      const filtered = issues.filter((item) => !item.pull_request);
      allIssues.push(...filtered);

      if (issues.length < perPage) {
        break;
      }
      page++;
    }

    if (allIssues.length > 0) {
      // 写入本地缓存以备离线使用
      try {
        if (!fs.existsSync(CACHE_DIR)) {
          fs.mkdirSync(CACHE_DIR, { recursive: true });
        }
        fs.writeFileSync(CACHE_FILE, JSON.stringify(allIssues, null, 2), 'utf-8');
      } catch (err) {
        console.warn('[Cache] Could not write cache file:', err);
      }
      return allIssues;
    }
  } catch (error) {
    console.error('[GitHub API] Network error while fetching issues:', error);
  }

  // 若网络请求失败，尝试从本地缓存读取
  if (fs.existsSync(CACHE_FILE)) {
    console.log('[Cache] Loading issues from local cache...');
    const content = fs.readFileSync(CACHE_FILE, 'utf-8');
    return JSON.parse(content) as RawGitHubIssue[];
  }

  return [];
}

let cachedPosts: Post[] | null = null;

export async function getPosts(): Promise<Post[]> {
  if (cachedPosts) {
    return cachedPosts;
  }

  const rawIssues = await fetchAllRawIssues();
  const posts = rawIssues.map(parseIssueToPost);

  // 排序：置顶文章排在前面，其余按创建时间降序
  posts.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  cachedPosts = posts;
  return posts;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const posts = await getPosts();
  const post = posts.find((p) => p.slug === slug || String(p.number) === slug);
  if (!post) return null;

  if (!post.htmlContent) {
    post.htmlContent = await renderMarkdown(post.content);
  }

  return post;
}

export async function getAllTags(): Promise<Array<{ name: string; color: string; count: number }>> {
  const posts = await getPosts();
  const tagMap = new Map<string, { name: string; color: string; count: number }>();

  for (const post of posts) {
    for (const tag of post.tags) {
      const existing = tagMap.get(tag.name);
      if (existing) {
        existing.count++;
      } else {
        tagMap.set(tag.name, { name: tag.name, color: tag.color, count: 1 });
      }
    }
  }

  return Array.from(tagMap.values()).sort((a, b) => b.count - a.count);
}
