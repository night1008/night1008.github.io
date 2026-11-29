# Night1008 个人技术博客

基于 **GitHub Issues + Astro + Tailwind CSS** 的极简静态博客系统。

- 🌐 **博客地址**：[https://night1008.github.io](https://night1008.github.io)
- 📡 **RSS 订阅**：[https://night1008.github.io/rss.xml](https://night1008.github.io/rss.xml)

---

## ✨ 特性

- 🚀 **极速静态化**：Astro 驱动，构建时间以秒计，默认 0 客户端 JS，首屏秒开。
- 📝 **GitHub Issues 驱动**：在 GitHub 网页或手机客户端直接发 Issue 即是发博文。
- 🔗 **自定义链接地址（Slug）**：支持在 Issue 顶部通过 Frontmatter 自定义美观短链接，无 frontmatter 时自动回退至短编号（如 `/posts/91`），彻底告别中文 URL 转义。
- 🎨 **极简排版与暗黑模式**：基于 Tailwind Typography，支持高颜值明暗主题切换，零白屏闪烁。
- 💻 **Shiki 代码语法高亮**：双主题代码配色（GitHub Light / GitHub Dark），支持多语言高亮。
- 📋 **代码一键复制**：悬浮代码块右上角一键复制按钮与反馈动效。
- 🔍 **毫秒级实时搜索**：`/tags` 页面支持客户端关键词检索（标题、摘要与标签实时过滤）。
- 📑 **分页系统**：每页 15 篇，兼顾浏览体验与页面整洁。
- 💬 **Utterances 评论系统**：基于 GitHub Issues 原生评论区，自动同步跟随深浅色主题。
- 📡 **标准 RSS 订阅源**：自动生成 `/rss.xml`，方便订阅器一键订阅。
- 🔄 **平滑迁移**：自动兼容并 301 重定向旧版 Gmeek 的全部历史文章与分页 URL，保证外链不失效。

---

## ✍️ 日常写作指南

只需要在当前仓库的 **Issues** 中创建一篇新 Issue 即可：

### 1. 标题
直接输入文章中文标题，例如：
> `深入浅出 Clickhouse 性能调优`

### 2. 正文与 Frontmatter（可选）
在 Issue 正文最上方，你可以加入可选的 Frontmatter 配置自定义 URL 和摘要：

```markdown
---
slug: clickhouse-performance-tuning
summary: 本文记录 Clickhouse 在千万级数据下的核心查询优化实践。
---

这里开始输入正文，支持完整的 GitHub Flavored Markdown 语法、图片粘贴与代码块。
```

> **提示**：如果省略 `---` Frontmatter，文章链接将自动使用 Issue 编号（例如 `/posts/92`），同样非常干净整洁。

### 3. 标签（Labels）
为 Issue 打上 Label（如 `开发思路`、`生活`、`投资`），文章会自动在分类和标签页归档。

### 4. 发布与发布状态
- **已发布**：Issue 状态为 `Open`。
- **草稿 / 隐藏**：Issue 状态为 `Closed`。
- 点击 **Submit new issue** 后，GitHub Actions 流水线会自动运行并在 1 分钟内完成部署上线。

---

## 🛠 本地开发与调试

```bash
# 安装依赖
pnpm install

# 启动本地开发服务（访问 http://localhost:4321）
pnpm dev

# 构建生产静态文件（输出至 dist 目录）
pnpm build

# 本地预览构建产物
pnpm preview
```

---

## ⚙️ 配置文件说明

站点通用信息维护在 `src/config.ts`：

- `title` / `subTitle`：博客标题与副标题
- `author`：博主用户名
- `siteUrl`：站点在线访问域名
