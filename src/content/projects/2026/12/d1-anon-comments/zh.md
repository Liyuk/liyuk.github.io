---
title: "d1-anon-comments：面向静态博客的 Cloudflare Workers + D1 匿名评论与点赞套件"
seoTitle: "d1-anon-comments：Cloudflare D1 静态博客匿名评论"
description: "把静态博客匿名评论原型抽成零运行时依赖的 Cloudflare Workers + D1 开源套件：1V 批处理读取、防孤儿删除、双语规范键、拆分邮件通道与免费额度测算。"
primaryQuery: "Cloudflare D1 静态博客匿名评论"
searchIntent: project
relatedQueries: ["Giscus 替代方案 匿名评论", "Cusdis 归档替代方案", "Cloudflare Workers D1 评论系统", "静态站点评论点赞容量估算"]
createdAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/d1-anon-comments
hero:
  src: /images/projects/d1-anon-comments/hero.webp
  alt: "d1-anon-comments 在线 Cloudflare 边缘工作坊界面，左侧展示嵌入文章点赞按钮和匿名评论组件的静态博客预览，右侧展示部署指南入口、待审核队列和双语路径归一化检查"
  caption: "Cloudflare 边缘工作坊（v1.2.0）：在浏览器端用模拟 D1 跑通静态博客嵌入、双语规范键与审核通知流程。"
draft: true
tags: [open-source, typescript, static-site, privacy, community, capacity-planning, astro, architecture]
translationKey: 2026/12/d1-anon-comments
---

在[《用 AI 做匿名评论 MVP：先想清楚，再让它实现》](/writing/2026/10/comments-and-likes-for-a-static-blog/)里，我用 Cloudflare Workers 和 D1 给静态博客做过一套免登录评论与点赞原型，最后把生产站留在了 Giscus 上。那套原型当时直接写死在博客仓库的功能开关里，还留着一个删评论可能产生孤儿数据的已知隐患，也没整理成别人能直接拿去接入静态博客（比如 [Fourfold](/projects/2026/08/astro-fourfold/)）的独立工具包。

2026 年下半年回头整理这段代码时，外部生态刚好空了一块：长期代表“小体积嵌入、免登录、先审后发”的 **Cusdis**（GitHub 2,773 星）在 2026 年 7 月归档，官网 `cusdis.com` 年底也已下线。如果不想为静态博客单独租一台 VPS 跑容器，又不想逼每个读者先授权 GitHub OAuth，趁手的选择不多。于是我把当时那套设计约束、SQL 模型和容量公式抽出来，做成了独立的 MIT 开源仓库 [d1-anon-comments](https://github.com/Liyuk/d1-anon-comments)（`v1.2.0`），并配了一个纯静态的[在线 Cloudflare 边缘工作坊](https://liyuk.github.io/d1-anon-comments/)。

## 架构与四个关键取舍

整个仓库运行期零第三方 npm 依赖（Node 24 + 严格模式 TypeScript），Web Component `<d1-anon-comments>` gzip 后约 `8.5 KB`，强制纯文本渲染，单次请求体上限 `8,192 B`、正文 `4,000` 字符、昵称 `40` 字符（留空由服务端生成随机中性昵称）。本地测试用 Node 内置 `node:sqlite` 直接跑真实迁移文件、触发器和 `EXPLAIN QUERY PLAN`，不用绑 Cloudflare 账号也能测通整条链路：

```mermaid
flowchart LR
    StaticSite["Static Site (Astro / Hugo / HTML)"] --> Widget["Web Components (d1-anon-comments + d1-article-like)"]
    Widget -- "GET /api/comments (1V)" --> Worker["Cloudflare Worker API"]
    Widget -- "d1-anon:hydrated (0 extra reads)" --> LikeBtn["Standalone Article Like"]
    Worker -- "1 env.DB.batch([5 queries])" --> D1[("Cloudflare D1 (SQLite)")]
    Worker -- "POST pending alert ($0)" --> OwnerMail["OwnerAlertTransport (send_email)"]
    D1 -- "AFTER UPDATE trigger" --> Notices["reply_notices queue"]
    Cron["Cron Trigger (*/5)"] -- "Claims + 5x retry + HMAC unsub" --> ReaderMail["ReaderReplyTransport (Resend / Webhook / None)"]
```

把原型改造成独立组件时，有四个决定一旦写错，上线后很快就会撞墙：

**把首屏读取压进 1 次 `env.DB.batch([...])`（`1V`），而不是靠 Cache API 硬抗 `3V`。** 当初原型拆成了评论列表、评论区文章赞、独立点赞按钮三次接口调用（`R = 3V + C + L + O`）。核对 Cloudflare Workers Free 定价规则时会发现，**Workers Cache 命中依然计入每天 10 万次免费请求限额**——只靠边缘缓存省得了数据库扫描，省不了 Worker 请求次数。所以 `GET /api/comments` 把根评论游标分页、两层回复（附带 `replyToNickname`）、已审核总数、文章赞数和评论赞聚合全部合并进单次 `env.DB.batch([5 statements])`，前端再通过 `d1-anon:hydrated` DOM 事件把文章赞数同步给独立 `<d1-article-like>` 按钮，把每日请求开销压到 `1V`。

**拆开站主提醒和读者回复通知，为 `none` 自动隐藏邮箱勾选框。** Cloudflare Workers Free 原生的 `send_email` 绑定受限于 `E_RECIPIENT_PLAN_RESTRICTED`，只能发往账户下已验证的站主邮箱，不能给任意评论读者发信。如果把两条路写进同一个发送器，要么免费版一发就报错，要么前端收了读者邮箱却发不出去。`d1-anon-comments` 把站主提醒做成 `$0` 的 `OwnerAlertTransport`（`send_email`），读者通知做成显式配置的 `ReaderReplyTransport`（`none | resend | mailchannels | webhook`）；后端设为 `none` 时接口返回 `replyNotificationsEnabled: false`，前端直接隐藏通知勾选框，不收集兑现不了的邮箱。

**删评论时用 `[deleted]` 墓碑和显式批处理清理兜住 SQLite 级联盲区。** SQLite 和 D1 默认关闭 `recursive_triggers`。这意味着当父评论触发 `ON DELETE CASCADE` 级联删除子回复时，子回复身上的 `AFTER DELETE` 触发器不会跟着触发，多态 `likes` 表里就会留下打不开的僵尸点赞行。为此 `migrations/0001_init.sql` 补了触发器，审核删除接口同时分两种情况处理：若已审核根评论下面已经挂了已审核回复，默认转成 `[deleted]` 墓碑（清空昵称、正文、通知邮箱和自身点赞，保住子回复上下文）；若管理员显式传 `cascade=true` 或删叶子评论，就在一次 `env.DB.batch([...])` 里显式清光对应多态 `likes` 和 `reply_notices`。

**用 `.textContent` 锁定纯文本，不接入 Markdown HTML 清洗器。** 2026 年 12 月 Waline 客户端刚刚公开了 `@waline/client <= 3.16.3` 的存储型 XSS 漏洞（`CVE-2026-64671`）。对个人博客的轻量讨论而言，直接用浏览器原生 `.textContent` 渲染不仅把组件压在 `~8.5 KB` gzipped，也整块绕开了富文本清洗器的逃逸面。另外，前后端和 Giscus 迁移脚本共用 `normalizeArticleKey(path, locales)`，统一去掉域名、参数、尾部斜杠差异和 `/en/` 前缀，避免中英文同一篇文章裂成两套评论区。

## 审核流与免费额度测算

在线工作坊内置了一套与浏览器 `localStorage` 隔离的可复现数据：3 条从 Giscus GraphQL 导出的中英文历史讨论、2 条匿名已审核评论（其中 Alice Lin 勾选了回复提醒）、2 条待审核提交（Kenji T. 的正常回复和一条垃圾外链），以及 28 个文章赞和 18 个评论赞。打开右侧 **Moderation（站主审核）** 抽屉批准 Kenji T. 的回复，D1 的 `AFTER UPDATE` 触发器会立刻把待发记录写入 `reply_notices`；点 **Run Cron Flush (*/5)** 可以看到带 HMAC-SHA256 退订链接的邮件或 Webhook JSON 载荷，点模拟退订则会清除目标评论的 `notification_email` 并把未发送通知标记为 `cancelled`。

![d1-anon-comments 站主审核抽屉，展示待审核垃圾评论、send_email 站主提醒预览、带 HMAC 退订链接的读者通知队列与批处理 SQL 追踪](/images/projects/d1-anon-comments/moderation-drawer.webp)

*站主审核抽屉：内容公开状态（`comments.status`）和邮件投递状态（`reply_notices.status`）分开维护，避免发送失败拖累审核流。*

切换到 **Free-Tier Capacity（免费额度测算）** 标签页（对应 CLI 的 `budget` 子命令），可以按日均 PV、滚屏到达率、每日新评论、点赞数和 Cron 间隔提前看清额度边界。在默认预设的 **65,000 PV/天、60% 滚屏到达率**（`V = 39,000` 次组件加载）下，未合并的 `3V` 方案每天会发出 `117,431` 次 Worker 请求（`117.43%`，直接撞穿 10 万免费限额），没有复合索引时的全表扫描更会读取 `4,329` 万行（远超 `500` 万上限）；换成 `1V` 批处理和三个复合索引后，同一波流量只占请求限额的 `39.43%`（`39,431` 次）和 D1 行读取限额的 `29.27%`（`146` 万行）。

![d1-anon-comments 免费额度测算器，对比 65k PV 突发流量下 1V 批处理与 3V 朴素方案的 Worker 请求与 D1 行读取占用百分比](/images/projects/d1-anon-comments/capacity-calculator.webp)

*容量测算对比：左侧绿色条是 `1V` 批处理加复合索引方案（安全留在免费额度内），右侧红色条是 `3V` 朴素方案（请求数与行读取双双超标）。*

## 怎么上手用

想用 30 秒看清全部机制，可以直接打开静态工作坊 `https://liyuk.github.io/d1-anon-comments/`：在左侧文章底下提交评论测试限流（带加盐 IP 哈希的 429 探测）、切到 `/en/` 路由观察 `article_key` 归一化、打开右上角审核抽屉模拟 Cron 投递与退订，或者点 **Deploy Guide** 一键复制集成配置。

不需要 Cloudflare 账号就能在本地跑完验证、容量测算与 Giscus 迁移转换：

```bash
# 本地验证全套 TypeScript、构建、17 项 node:sqlite 契约测试与工作坊打包
npm ci && npm run typecheck && npm run build && npm test && npm run build:demo

# 测算 Cloudflare Free-Tier 每日配额占用（1V vs 3V）
node bin/d1-anon-comments.mjs budget --pv 65000 --load-rate 0.6 --comments 25 --likes 90

# 把导出的 Giscus / GitHub Discussions GraphQL JSON 转成归一化 D1 SQL 种子
node bin/d1-anon-comments.mjs migrate:giscus --input giscus-export.json --out seed-giscus.sql
```

真实部署到 Cloudflare Workers + D1 并接入静态 Astro 站点（比如 [Fourfold](/projects/2026/08/astro-fourfold/) 这种 `output: 'static'` 站点），Worker 侧只需三步命令，再在页面布局挂一个组件：

```bash
# 1. 创建 D1 数据库并执行迁移（含 3 个复合索引与触发器）
npx wrangler d1 create d1_anon_comments
npx wrangler d1 migrations apply d1_anon_comments --remote

# 2. 复制 packages/astro/wrangler.jsonc.example 为 wrangler.jsonc 并写入 secrets
npx wrangler secret put ADMIN_TOKEN
npx wrangler secret put IP_HASH_SALT
npx wrangler secret put UNSUBSCRIBE_SECRET

# 3. 命令行远程审核（也可以用工作坊同款接口做后台调用）
node bin/d1-anon-comments.mjs moderate list --url https://comments.example.com --token "$ADMIN_TOKEN"
node bin/d1-anon-comments.mjs moderate approve --url https://comments.example.com --token "$ADMIN_TOKEN" --id cmt_...
```

静态页面侧只需把 `d1-anon-comments/astro`（`packages/astro/AnonComments.astro`）以 `<Comments slug={slug} />` 挂到文章布局底部，或者在 Hugo / 原生 HTML 里引入 `d1-anon-comments/web` 的 `<d1-anon-comments>` 与 `<d1-article-like>` 标签即可，整站依然保持纯静态构建。

## 与常见评论方案怎么选

2026 年 12 月重写这个项目时，我按托管成本、匿名门槛、XSS 攻击面和静态站点兼容性重新比了一遍主流方案：

| 方案 | 运行条件与成本（2026-12） | 擅长场景 | 放到静态博客上的现实代价 |
| --- | --- | --- | --- |
| **Giscus** | MIT / 免费（GitHub Discussions） | 读者群本来就在 GitHub、想要零数据库运维 | 强迫非开发者读者先授权 GitHub OAuth；仓库路径改动容易丢讨论映射 |
| **Cusdis** | GPL-3.0 / 已归档且官网下线 | 曾是极简、免登录、先审后发的代表 | 仓库已于 2026 年 7 月归档，`cusdis.com` 下线，无安全更新与 D1 支持 |
| **Remark42** | MIT / 免费自托管（Go + BoltDB） | 需要多 OAuth 登录、成熟反垃圾和完整迁移导入 | 必须维护常驻 VPS 或 Docker 容器及卷备份，无法跑在纯 Workers + D1 上 |
| **Waline** | GPL-2.0 / 自托管或 Vercel + 外部库 | 需要表情反应、阅读量与成熟中文插件生态 | 客户端约 `100 KB` 且含富文本 Markdown 解析（2026 年 12 月披露 `CVE-2026-64671` 存储型 XSS）；GPL-2.0 协议限制商用闭源组合 |
| **Twikoo（含 `twikoo-cloudflare`）** | MIT / 免费自托管或 Worker 适配 | 中文博客常见生态、需要 R2 贴图 | Worker 适配版为了塞进 `1 MiB` 包体积裁掉了 `jsdom`/`nodemailer`；默认不归一化路径末尾斜杠（`/post` 与 `/post/` 会分裂） |
| **Disqus** | 商业闭源（免费含广告 / 付费按 PV 计档） | 想彻底外包运维、接受商业广告与平台规则 | 免费版插广告和第三方追踪，且访客仍需填邮箱 |
| **`d1-anon-comments`** | MIT / 免费开源（单 Worker + D1） | 静态站免登录纯文本评论、先审后发、免费额度可算清 | 刻意不做用户资料、Markdown 富文本、多管理员权限和全能反垃圾 |

此外，如果本来就有 VPS 也可以看 **Artalk**（MIT，Go + SQLite/Postgres）；如果希望直接用一套功能全齐的 Cloudflare D1 评论平台且不介意接入 KV、Turnstile 和 Workers AI，**Garrul**（Apache-2.0）已经做得很完整；而纯静态 Astro 站点用不了强绑定 `@astrojs/cloudflare` SSR 适配器的 `astro-d1-comments`。

## 边界、现状与为什么主站还没切过来

`d1-anon-comments` 目前发布到 `v1.2.0`（MIT），跑在 Node 24 下：全部 17 项基于 `node:sqlite` 的单元与端到端契约测试（含 `EXPLAIN QUERY PLAN` 复合索引命中检查）、双语工作坊构建和 `npm pack --dry-run` 都在 CI 里正常通过。

但把仓库整理开源，不代表我自己已经把 `liyuk.com` 从 Giscus 切了过去。正如之前文章末尾记下的判断：预览原型验证完之后，我回头看了站里的 Giscus 统计，确实有读者在上面用 GitHub 账号留了言、点了赞；而本站目前的流量规模，根本切不出有统计把握的 A/B 对照样本，也就无法证明“改成匿名就一定能多换来有效讨论”。反过来算切换账很实在：一旦切过来，就算有 `migrate:giscus` 导回旧评论，老读者原本依赖 GitHub 站内提醒的习惯也会断掉，每条匿名评论的人工审核、外部邮件通道的长期维护全都要我自己扛。

所以这个仓库适合真正被 GitHub 登录门槛挡住的静态博客作者，但它刻意不做下面这些事：

- **读者群原本就活跃在 GitHub、不想管任何数据库和垃圾清理：** 留在 **Giscus** 更省事。
- **需要富文本 Markdown、贴图、多管理员后台或跨设备强防刷赞：** 本项目点赞靠浏览器本地随机 `visitor_token` 弱去重（清缓存或换设备就能再点），评论只支持纯文本；这类场景更适合 **Garrul**、**Remark42** 或 **Hyvor Talk**。
- **需要中大型 UGC 社区的审核工作台、双区词库和搜索/AI 撤回架构：** 这超出了轻量博客组件的边界，可以参考 [`comment-101-engine`](https://github.com/Liyuk/comment-101-engine)。
