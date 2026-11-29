import fs from 'node:fs';
import path from 'node:path';

// 读取缓存的 88 篇 issue
const cachePath = path.resolve(process.cwd(), '.cache/posts.json');
if (!fs.existsSync(cachePath)) {
  console.error('.cache/posts.json 不存在');
  process.exit(1);
}

const posts = JSON.parse(fs.readFileSync(cachePath, 'utf-8'));

// 精心设计的 88 篇文章的语义化 Slug 与精准摘要映射表
const metadataMap = {
  91: {
    slug: "why-gemini-and-deepseek-bloat-designs",
    summary: "探讨 Gemini 顶层设计与 DeepSeek 细节审查协同写作时方案冗长膨胀的原因，并提供双模型高效协作流水线。"
  },
  90: {
    slug: "xiamen-pension-medical-insurance-rules",
    summary: "以厦门为例，梳理跨区域工作与低基数缴费背景下，养老保险累计年限与医疗保险待遇享受的核心通用规则。"
  },
  89: {
    slug: "quant-trading-basics-stock-rules",
    summary: "量化交易入门基础：详解主板、创业板等板块交易门槛，一手股数、撮合机制与各项税费扣除规则。"
  },
  88: {
    slug: "understanding-bond-yields",
    summary: "解析国债收益率与债券价格反向变动的底层经济逻辑，以及收益率涨跌所反映的宏观市场信号。"
  },
  87: {
    slug: "register-gmail-on-ios",
    summary: "iOS 设备通过手机 Gmail App 注册谷歌账号的防风控策略，重点关注 IP 环境、设备指纹与时区一致性。"
  },
  86: {
    slug: "fix-codex-cli-anyrouter-401",
    summary: "排查 OpenAI Codex CLI 配置 AnyRouter 等第三方中转网关时报 401 Unauthorized 缺少令牌的原因与解决办法。"
  },
  85: {
    slug: "clickhouse-go-scan-tuple-array-panic",
    summary: "分析 clickhouse-go/v2 扫描嵌套 Tuple 的 Array 列时偶发 reflect.Value.Interface 空指针 panic 的根因与规避策略。"
  },
  84: {
    slug: "pi-integrate-sentry-mcp",
    summary: "介绍在 pi 编程智能体中通过 pi-mcp-adapter 集成 Sentry MCP 插件实现错误日志查询与分析的完整流程。"
  },
  83: {
    slug: "grafana-alert-rule-settings",
    summary: "分享如何合理设置与调试 Grafana 告警规则表达式、聚合函数类型以及报警阈值。"
  },
  82: {
    slug: "cmb-investment-business-model-dividend-guide",
    summary: "系统梳理招商银行的基本面、四大业务板块盈利逻辑，以及分红派息的具体规则与税务处理方法。"
  },
  81: {
    slug: "cloudflare-resend-gmail-custom-email",
    summary: "利用自定义域名 + Cloudflare 邮件路由 + Resend + Gmail 免费搭建专属域名收发邮箱的完整实操教程。"
  },
  80: {
    slug: "quantitative-trading-double-ma",
    summary: "介绍量化交易中最经典的双均线趋势跟踪策略：核心原理、金叉死叉判定及回测注意事项。"
  },
  79: {
    slug: "pi-coding-agent-plugins",
    summary: "整理目前在 pi.dev 编程智能体日常开发中安装和使用的高效 MCP 插件列表。"
  },
  77: {
    slug: "setup-xray-reality-node",
    summary: "使用 Xray 官方安装脚本搭建 REALITY 节点以实现安全加密网络通信的简要记录。"
  },
  76: {
    slug: "mitmproxy-capture-claude-requests",
    summary: "在 macOS 终端利用 mitmproxy 代理抓包并调试 Claude 客户端请求的配置方法与命令记录。"
  },
  75: {
    slug: "setup-hysteria2-node",
    summary: "使用官方脚本快速搭建与配置高性能 Hysteria2 网络协议节点的实操记录。"
  },
  74: {
    slug: "free-ai-api-channels",
    summary: "收集并整理市面上稳定可用的免费 AI 模型接口中转服务与平台渠道列表。"
  },
  73: {
    slug: "pi-agent-cloudflare-workers-ai",
    summary: "记录如何配置 pi 编程助手接入 Cloudflare Workers AI 提供的免费大语言模型接口。"
  },
  72: {
    slug: "self-hosted-ai-gateway",
    summary: "自建 AI API 中转网关的架构思考、部署步骤以及应对模型请求路由与负载均衡的方法。"
  },
  71: {
    slug: "colima-docker-mount-build-failed",
    summary: "排查 macOS 上使用 Colima + docker-cli 构建镜像时使用 --mount 语法失败的原因与解决方案。"
  },
  70: {
    slug: "how-to-organize-ai-prompts-and-designs",
    summary: "总结在团队技术研发中，如何高效组织、版本化管理 AI 提示词（Prompts）与技术设计文档。"
  },
  69: {
    slug: "clickhouse-query-result-consistency-verification",
    summary: "验证 ClickHouse 在不同集群副本、分布式表配置以及并发场景下的查询结果一致性方案。"
  },
  68: {
    slug: "clickhouse-retention-analysis-optimization",
    summary: "深入剖析 ClickHouse 留存分析大数据查询场景下的性能瓶颈，并给出位图与字典等关键优化技巧。"
  },
  67: {
    slug: "fitness-plan-2026",
    summary: "制定 2026 年度个人健身目标、训练日程周期划分与饮食营养摄入追踪计划。"
  },
  66: {
    slug: "thoughts-on-public-services",
    summary: "探讨互联网平台中公共基础服务（认证、鉴权、消息、存储）的设计原则与防腐演进思考。"
  },
  65: {
    slug: "ai-usage-notes",
    summary: "记录日常工作与生活场景中使用各类 AI 大模型辅助思考、代码编写与信息检索的心得体会。"
  },
  64: {
    slug: "postgresql-best-practices",
    summary: "梳理 PostgreSQL 核心高级特性、JSONB 索引优化以及高并发场景下的实用开发技巧。"
  },
  63: {
    slug: "feishu-multi-app-user-binding",
    summary: "解决企业内部多个自建飞书应用场景下，如何通过统一 union_id 实现用户单次免密授权绑定。"
  },
  62: {
    slug: "k8s-business-playbook",
    summary: "整理生产环境 Kubernetes 集群在业务部署、资源配额、弹性伸缩与故障排查时的核心手册。"
  },
  61: {
    slug: "luo-yonghao-crossroads-notes",
    summary: "观看罗永浩创业访谈纪录片《十字路口》的感悟与思考记录：关于创业心力与决策权衡。"
  },
  60: {
    slug: "go-type-switch-common-type-interface",
    summary: "深入理解 Go 语言中 type switch 语法对多类型 case 进行公共类型断言为 interface{} 的机制。"
  },
  59: {
    slug: "gorm-clickhouse-create-in-batches-error",
    summary: "解决 GORM 在对 ClickHouse 批量写入（CreateInBatches）时偶发 SQL 语法构造异常的排查与处理。"
  },
  58: {
    slug: "server-menu-permission-groups-design",
    summary: "分享一种适用于复杂后台管理系统的服务端菜单与功能权限组数据库建模与权限校验方案。"
  },
  57: {
    slug: "mac-os-tips-and-tricks",
    summary: "汇总 macOS 高频高效开发实用快捷键、终端配置优化与系统设置小技巧。"
  },
  56: {
    slug: "developer-tools-collection",
    summary: "汇总平时收藏和深度使用的实用高效率开发者工具、在线平台与命令行利器。"
  },
  55: {
    slug: "scheduled-task-generation-rules",
    summary: "探讨如何基于复杂 Cron 规则与业务时间窗口，稳定可靠地预生成分布式定时调度任务实例。"
  },
  54: {
    slug: "aliyun-fc-async-tasks",
    summary: "基于阿里云函数计算（Function Compute）事件触发器与异步任务模式低成本处理耗时后台任务。"
  },
  53: {
    slug: "cloudflare-tunnels-intranet-http",
    summary: "零公网 IP 环境下，利用 Cloudflare Tunnels（cloudflared）实现安全快捷的内网 HTTP 服务穿透。"
  },
  52: {
    slug: "game-recharge-ad-channel-multi-attribution",
    summary: "针对游戏用户多次广告点击与安装场景，探讨充值收入在不同渠道归因模型下的数据清洗与匹配计算。"
  },
  51: {
    slug: "management-reflections",
    summary: "关于技术团队管理、研发协同效率与团队成员激励的二三事随想与经验沉淀。"
  },
  50: {
    slug: "gorm-postgresql-generated-columns-error",
    summary: "排查 GORM 在 PostgreSQL 包含计算生成列（Generated Columns）时，第二次执行迁移或更新报错的问题。"
  },
  49: {
    slug: "git-cheat-sheet-notes",
    summary: "整理日常开发中频繁使用的 Git 分支管理、Cherry-pick、Rebase 撤销与高级配置备忘录。"
  },
  48: {
    slug: "mysql-business-playbook",
    summary: "企业级 MySQL 核心规范、索引覆盖设计、慢 SQL 排查指南以及常见高可用运维避坑手册。"
  },
  47: {
    slug: "go-gorm-notes-and-practices",
    summary: "Go 语言主流 ORM 库 GORM 在复杂事务、关联查询、自定义类型转换场景下的实践踩坑汇总。"
  },
  46: {
    slug: "speed-up-golang-docker-builds",
    summary: "探讨如何利用 Docker 多阶段构建（Multi-stage）与 Go Module 缓存机制大幅提升容器镜像打包速度。"
  },
  45: {
    slug: "go-single-repo-multi-version-sdk",
    summary: "详解在单个 Git 仓库中通过打 Tag 或目录拆分，同时发布和维护多个语义化大版本 Go SDK 包的规范。"
  },
  44: {
    slug: "gin-swagger-standalone-command",
    summary: "在 Gin Web 框架中将 Swagger API 文档生成逻辑独立成单独命令以避免污染主服务构建流程。"
  },
  43: {
    slug: "markdown-syntax-and-usage",
    summary: "系统整理 GitHub Flavored Markdown 语法、表格对齐、数学公式与任务列表的用法记录。"
  },
  42: {
    slug: "golang-wire-inject-same-type-variables",
    summary: "Google Wire 依赖注入工具中，如何通过声明不同别名类型区分并注入多个相同底层类型变量。"
  },
  41: {
    slug: "how-to-comment-on-code-changes-in-github",
    summary: "介绍在 GitHub Pull Request / Commit 中针对单行或多行代码变更添加审查建议的正确操作方式。"
  },
  40: {
    slug: "aliyun-fc-golang-parameter-deserialization",
    summary: "分析阿里云函数计算在 HTTP 触发与事件触发模式下，Go 语言入参结构体反序列化丢失字段的细节。"
  },
  39: {
    slug: "aliyun-sls-log-service-notes",
    summary: "记录阿里云日志服务（SLS）的 Logtail 采集配置、日志查询语法与告警消费实践。"
  },
  38: {
    slug: "golang-gorm-arbitrary-level-folder-model",
    summary: "基于 Go + GORM 实现支持无限层级嵌套的树状文件夹结构（闭包表与父子指针结合方案）。"
  },
  37: {
    slug: "golang-json-marshal-escape-issue",
    summary: "分析 Go 标准库 json.Marshal 默认转义 HTML 字符（如 &、<、>）的底层原理以及使用 json.Encoder 规避的方法。"
  },
  36: {
    slug: "golang-mysql-interface-scan-byte-slice",
    summary: "Go 查询 MySQL 时使用 interface{} 扫描可变列类型，并将结果内容正确解析为 []byte 的技巧。"
  },
  35: {
    slug: "ad-channel-report-types-hierarchy-mapping",
    summary: "整理腾讯广点通、巨量引擎、快手等主流广告投放渠道报表层级与数据维度的对照规范。"
  },
  34: {
    slug: "clickhouse-interval-analysis-implementation",
    summary: "深入讲解在 ClickHouse 中利用窗口函数与邻行对比计算用户前后两次行为间隔时长的分析思路。"
  },
  33: {
    slug: "clickhouse-arrayjoin-empty-array-filtered",
    summary: "解析 ClickHouse 使用 arrayJoin 展开空数组时整行记录被意外过滤的现象与 LEFT ARRAY JOIN 解决办法。"
  },
  32: {
    slug: "accelerate-backend-dev-with-postgresql-and-postgrest",
    summary: "利用 PostgREST 配合 PostgreSQL 表结构与行级安全（RLS），秒级生成 RESTful API 加速开发。"
  },
  31: {
    slug: "vscode-recommended-plugins-list",
    summary: "分享个人日常用于 Go、前端、Markdown 以及微服务调试的 VS Code 必装插件清单。"
  },
  30: {
    slug: "general-business-playbook",
    summary: "团队通用软件研发规范：涵盖接口幂等设计、分布式唯一 ID 选型与基础错误码体系定义。"
  },
  29: {
    slug: "clickhouse-business-playbook",
    summary: "ClickHouse 业务实战手册：MergeTree 引擎选择、分区键与主键设计原则、高频写入调优秘籍。"
  },
  28: {
    slug: "distribution-analysis-bucket-partitioning",
    summary: "在用户画像与指标分布分析业务中，如何科学合理地划分数值区间（等宽、等频与对数桶划分）。"
  },
  27: {
    slug: "clickhouse-go-cache-read-time-timezone-lost",
    summary: "排查 Go 语言服务从缓存中读取 ClickHouse 时间类型字段时时区丢失变为 UTC 的隐蔽 Bug。"
  },
  26: {
    slug: "go-global-timezone-setting",
    summary: "详解 Go 语言在 Docker 容器化部署环境下如何正确设置应用全局时区（Asia/Shanghai）。"
  },
  25: {
    slug: "postgresql-business-playbook",
    summary: "PostgreSQL 生产使用实战手册：连接池参数调优、Autovacuum 清理策略与表膨胀解决策略。"
  },
  24: {
    slug: "distributed-task-scheduling-design-points",
    summary: "从零设计分布式任务调度系统的核心要点：节点选举、失败重试、防止任务重复执行与监控报警。"
  },
  23: {
    slug: "gorm-query-dynamic-fields-and-update-results",
    summary: "在 GORM 中实现动态字段列表查询并支持对查询后的映射结果数据进行二次回写更新。"
  },
  22: {
    slug: "go-web-application-packages",
    summary: "梳理打造健壮可维护的 Go Web 后端应用时推荐采用的生态库（配置、日志、监控与路由）。"
  },
  21: {
    slug: "golang-viper-mapstructure-array-deserialize-bug",
    summary: "记录使用 Viper + mapstructure 多次反序列化数组配置时，切片元素未能覆盖而是追加导致的异常。"
  },
  20: {
    slug: "postgresql-row-lock-table-alter-failed",
    summary: "解析 PostgreSQL 某个事务持有行级锁（RowLock）期间执行 DDL 修改表字段导致死锁卡死的问题。"
  },
  19: {
    slug: "clickhouse-ltv-analysis-implementation",
    summary: "使用 ClickHouse 高效实现用户生命周期价值（LTV）分析模型的 SQL 构建技巧与性能实测。"
  },
  18: {
    slug: "distributed-task-execution-via-global-db-lock",
    summary: "利用 PostgreSQL 行级悲观锁与事务锁机制，低成本实现分布式环境下定时任务单节点唯一执行。"
  },
  17: {
    slug: "clickhouse-calculate-subject-retention",
    summary: "ClickHouse retention() 数组函数实战：如何优雅高效计算特定行为群体的多天留存表现。"
  },
  16: {
    slug: "clickhouse-calculate-subject-churn",
    summary: "留存分析衍生场景：如何利用 ClickHouse 集合差集高效计算不同时间跨度下的分析主体流失数量。"
  },
  15: {
    slug: "movies-watchlist-and-recommendations",
    summary: "整理个人看过的优秀电影与高分纪录片清单合集，附豆瓣链接与简短观影评价。"
  },
  14: {
    slug: "go-recover-from-panic-best-practice",
    summary: "Go 语言优雅捕获 panic 并打印完整调用堆栈（runtime/debug.Stack）的标准健壮写法模板。"
  },
  13: {
    slug: "go-event-analysis-group-sorting",
    summary: "Go 业务服务中对用户行为事件分析返回的多维分组数据进行自定义多规则排序算法实现。"
  },
  12: {
    slug: "go-mod-replace-forked-package-and-version",
    summary: "使用 go.mod 的 replace 指令优雅替换开源第三方库为你 Fork 的自定义仓库及指定 commit 版本。"
  },
  11: {
    slug: "gorm-first-or-create-upsert-records",
    summary: "记录使用 GORM 实现记录“存在则更新、不存在则创建”（Upsert / FirstOrCreate）的正确姿势。"
  },
  10: {
    slug: "go-clickhouse-query-cache-implementation",
    summary: "利用 Redis 与自定义 sqlcache 缓存驱动，为高频重复的 ClickHouse 聚合查询设计查询缓存队列。"
  },
  9: {
    slug: "go-interesting-code-snippets",
    summary: "收集 Go 语言中一些巧妙有趣的语法特性与代码片段（如对 error 进行类型 switch 判断）。"
  },
  8: {
    slug: "analytics-platform-business-relation-diagrams",
    summary: "梳理大型数据分析平台中用户、应用权限角色、数据看板与数据表属性之间的核心 ER 关系图谱。"
  },
  7: {
    slug: "how-to-install-pokemmo-on-ios",
    summary: "通过 AltStore 在未越狱的 iPhone/iPad 上安装并配置 PokeMMO 客户端及 ROM 资源的步骤指南。"
  },
  6: {
    slug: "clickhouse-go-queries-without-error-return",
    summary: "排查使用 clickhouse-go 时，部分非法查询（如超出 max_execution_time 或 sleep）不返回错误的问题。"
  },
  5: {
    slug: "go-multiline-string-form-submission-with-backticks",
    summary: "解决 Go 语言中如何安全提交包含反引号（`）的多行大字符串表单与转义技巧。"
  },
  2: {
    slug: "frontend-backend-static-resource-separation",
    summary: "记录将平台前端静态资源从 Go embed 内嵌服务中抽离剥离，通过 Nginx/CDN 单独部署降低服务器 IO 的改造方案。"
  },
  1: {
    slug: "how-to-implement-super-admin-login",
    summary: "在 ToC 权限体系下，探讨如何在保留用户使用场景复现能力的前提下安全实现全局超管登录功能。"
  }
};

// 确保目标目录存在
const outDir = path.resolve(process.cwd(), 'src/data');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// 写入 src/data/posts-metadata.json
const outFile = path.join(outDir, 'posts-metadata.json');
fs.writeFileSync(outFile, JSON.stringify(metadataMap, null, 2), 'utf-8');
console.log(`成功生成 ${Object.keys(metadataMap).length} 篇已有文章的 Slug 与 Summary 到 ${outFile}`);
