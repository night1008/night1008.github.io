---
name: github-blog-post
description: 生成脱敏中文技术博客文章，并可发布到可配置 GitHub 仓库的 Issues
argument-hint: "[主题、素材或草稿] [--publish] [--repo owner/name] [--image path]"
allowed-tools:
  - read
  - grep
  - glob
  - exec
---

# GitHub Blog Post

把主题、排障过程或草稿整理成简短、准确、可复制的中文技术文章。默认目标仓库是 `night1008/night1008.github.io`，但发布仓库可以配置。只有用户明确要求发布时才创建 Issue。

## 脱敏硬规则

成品不得暴露真实个人、本机或公司信息，包括公司/内部域名、主机名、设备名、用户名、tailnet 后缀、真实 IP/网段、绝对路径、账号、TOKEN、Cookie、密钥或可组合定位的信息。即使用户上下文已提供，也必须泛化。

统一使用虚构示例：`company-mac`、`home-pc`、`corp.example`、`git.corp.example`、`192.2.0/24`、`company-mac.example-tailnet.ts.net`。真实细节非必需就删除；必需则说明“示例值，实际使用时替换”。

## 文章格式

正文必须以 frontmatter 开头：

```yaml
---
slug: english-kebab-case-slug
tags:
  - 主题标签
summary: "一到两句中文摘要。"
date: "YYYY-MM-DDTHH:mm:ss+08:00"
---
```

要求：

- `slug`：英文小写 kebab-case，不含日期、个人或公司信息；
- `tags`：根据主题自动生成，必须是复数字段和 YAML 数组，1-3 个，不要超过 3 个；不要只写 `tag`；
- `summary`：双引号包裹，约 80-160 个汉字；
- `date`：使用本机当前时间并保留时区；
- Issue title 就是文章标题；frontmatter 后不要重复一级标题；
- 默认简洁表达：问题/目标 -> 原因/步骤 -> 示例 -> 验证 -> 注意事项。

发布前检查：无敏感信息、frontmatter 完整、`tags` 是数组且不超过 3 个、代码围栏配平、命令示例已泛化、图片链接均为公开绝对 URL；本地图片已完成上传/推送，或明确保留为草稿占位。

## 图片规则

正文可以包含图片，统一使用标准 Markdown：

```markdown
![有意义的 alt 文本](https://example.com/image.png)
```

规则：

- 图片内容也必须脱敏；嵌入前先查看图片，确认没有用户名、主机名、公司/内部域名、真实 IP、token、Cookie、密钥或内部系统界面信息；必要时先裁剪或打码；
- 最终正文不接受相对路径或本机路径，只能使用公开可访问的绝对 URL；
- 用户已提供公网图片 URL 时可直接引用，但需检查 URL 本身不含 token、签名密钥或敏感路径；
- `--image` 可重复传入本地图片路径；用户直接在素材中列出本地图片路径时也按同样规则处理；
- 本地图片应放入目标博客仓库 `public/posts/<slug>/`，文件名改成小写 kebab-case，不保留原始个人信息或设备自动命名；
- 若目标仓库是 `<owner>.github.io`，图片 URL 默认使用 `https://<owner>.github.io/posts/<slug>/<filename>`；其他仓库无法确定站点根地址时，使用配置 `siteBaseUrl` 或向用户确认；
- 不要伪造或依赖不稳定的 GitHub Issue 附件上传接口；
- 本地图片复制、提交和推送属于额外仓库写操作；执行前明确列出图片文件并确认，除非用户已明确授权“上传图片并发布”。应先推送图片，再创建 Issue，避免文章发布后图片 404；
- 如果只是起草，正文中保留 `![alt](IMAGE: filename)` 占位，并在回复中列出需要用户提供或确认上传的图片。

配置可选增加：

```json
{
  "repo": "owner/repo",
  "siteBaseUrl": "https://owner.github.io",
  "localRepoPath": "/absolute/path/to/repo"
}
```

`localRepoPath` 缺失时优先使用当前项目；当前项目不是目标仓库时询问，不猜测路径。

## 仓库与配置

按优先级解析发布仓库：

1. 用户显式参数 `--repo owner/name`；
2. 环境变量 `GITHUB_BLOG_POST_REPO`；
3. 当前项目 `.github-blog-post.json`；
4. 全局 `~/.config/github-blog-post.json`；
5. 默认 `night1008/night1008.github.io`。

配置文件最小格式：

```json
{
  "repo": "owner/repo"
}
```

## 发布到 GitHub Issue

约定：

- Issue title = 文章标题；
- Issue body = 带 frontmatter 的正文；
- 默认不指定 GitHub label；
- 默认不指定 assignee；
- 只有用户明确要求某个 label 或 assignee 时才添加；
- frontmatter `tags` 已足够表达文章主题，不依赖 GitHub label。

发布流程：

1. 如果用户本次请求已明确要求发布或“发上去”，视为已授权发布；否则先询问；
2. 用 `gh issue list --repo <owner>/<repo> --search ...` 检查重复；疑似重复时先询问；
3. 用临时 body 文件创建，避免 Markdown 被 shell 引号破坏：

```bash
repo="<owner>/<repo>"
body_file=$(mktemp)
cat > "$body_file" <<'EOF'
<完整文章正文>
EOF

gh issue create \
  --repo "$repo" \
  --title "<文章标题>" \
  --body-file "$body_file"

rm -f "$body_file"
```

仅在用户明确要求时添加 `--label` 或 `--assignee`。

创建后验证：

```bash
gh issue view <issue-number> --repo "$repo" --json number,title,url,labels,assignees,createdAt
```

最终回复：Issue URL、标题、目标仓库、tags，并说明脱敏检查已完成。
