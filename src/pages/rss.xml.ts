import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/github';
import { siteConfig } from '../config';

export async function GET(context: APIContext) {
  const posts = await getPosts();

  return rss({
    title: `${siteConfig.title} - ${siteConfig.subTitle}`,
    description: siteConfig.description,
    site: context.site || siteConfig.siteUrl,
    items: posts.map((post) => ({
      title: post.title,
      pubDate: new Date(post.createdAt),
      description: post.summary,
      link: `/posts/${post.slug}`,
      categories: post.tags.map((t) => t.name),
      author: post.author.name,
    })),
    customData: `<language>zh-CN</language>`,
  });
}
