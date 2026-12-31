---
title: "d1-anon-comments：Cloudflare D1 静态博客匿名评论与点赞套件"
seoTitle: "d1-anon-comments：Cloudflare D1 静态博客匿名评论"
description: "把静态博客匿名评论原型抽成基于 Cloudflare Workers 与 D1 的开源套件：单次批处理读取、防孤儿删除、双语规范键、拆分邮件通道与免费额度测算。"
primaryQuery: "Cloudflare D1 静态博客匿名评论"
searchIntent: project
relatedQueries: ["Giscus 替代方案 匿名评论", "Cusdis 归档替代方案", "Cloudflare Workers D1 评论系统", "静态站点评论点赞容量估算"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: maintained
repositoryUrl: https://github.com/Liyuk/d1-anon-comments
websiteUrl: https://liyuk.github.io/d1-anon-comments/
highlight: "开源 · Cloudflare Workers + D1 模板"
hero:
  src: /images/projects/d1-anon-comments/hero.webp
  alt: "d1-anon-comments 在线 Cloudflare 边缘工作坊界面，左侧展示嵌入文章点赞按钮和匿名评论组件的静态博客预览，右侧展示部署指南入口、待审核队列和双语路径归一化检查"
  caption: "Cloudflare 边缘工作坊（v1.2.0）：在浏览器端用模拟 D1 跑通静态博客嵌入、双语规范键与审核通知流程。"
draft: false
tags: [open-source, typescript, static-site, privacy, community, capacity-planning, astro, architecture]
translationKey: 2026/12/d1-anon-comments
---

静态博客想加一个评论区，往往卡在两难里：接 **Giscus** 最省事，不用管数据库，但它把所有没有 GitHub 账号或者不愿授权 OAuth 的读者挡在外面；换成 **Remark42** 或 **Waline** 这类功能齐全的自托管方案，原本只需要静态托管的博客又得重新养一台常驻 VPS、Docker 容器或外部数据库。之前我在[《用 AI 做匿名评论 MVP：先想清楚，再让它实现》](/writing/2026/10/comments-and-likes-for-a-static-blog/)里用 Cloudflare Workers 和 D1 搭过一套免登录评论与点赞原型，当时直接绑在博客仓库的功能开关里，还留着删评论可能产生孤儿数据的隐患，没法直接抽出来放进像 [Fourfold](/projects/2026/08/astro-fourfold/) 这样的其他静态站点。

2026 年下半年再回头整理这段代码时，轻量评论这一块刚好空出位置：长期代表“小体积嵌入、免登录、先审后发”的 **Cusdis**（GitHub 2,773 星）在 2026 年 7 月由作者归档，官网 `cusdis.com` 年底也已下线。我顺手把现有的几个常见方案重新过了一遍：**Disqus** 虽然免运维，但免费版插广告和第三方追踪，访客留言照样得填邮箱；**Waline** 生态丰富，但客户端有大约 `100 KB` 且内置富文本 Markdown 解析（2026 年 12 月刚公开了 `@waline/client <= 3.16.3` 的存储型 XSS 漏洞 `CVE-2026-64671`），加上 GPL-2.0 协议限制，对只需要纯文本讨论的小博客偏重；**Twikoo** 的 `twikoo-cloudflare` 适配版为了塞进 Worker 的 `1 MiB` 包体积限制裁掉了 `jsdom` 和 `nodemailer`，而且默认不做 URL 末尾斜杠归一化，`/post` 和 `/post/` 容易裂成两份评论；至于 **Remark42**（Go + BoltDB）和 **Artalk**（Go + SQLite/Postgres），都更适合手里原本就有常驻 VPS 的站长；如果本来就打算上 Cloudflare 全家桶且不介意接入 KV、Turnstile 和 Workers AI，**Garrul**（Apache-2.0）功能很全；而 **astro-d1-comments** 强绑定 `@astrojs/cloudflare` SSR 适配器，纯静态 `output: 'static'` 的 Astro 站点根本装不上。

于是我把那套原型里的 SQL 模型、约束边界和配额算式抽出来，做成了独立开源的 [d1-anon-comments](https://github.com/Liyuk/d1-anon-comments)（`v1.2.0`，MIT），配套一个跑在纯静态页面上的[Cloudflare 边缘工作坊](https://liyuk.github.io/d1-anon-comments/)。它不引任何第三方运行期 npm 依赖，Web Component `<d1-anon-comments>` gzip 后约 `8.5 KB`，整套项目跑在 Node 24 与严格模式 TypeScript 下。

## 边缘链路与四道必须锁死的工程边界

请求从静态页面落到 Worker 和 D1，再到站主审核与读者异步通知，整条链路故意拆得很薄：

```mermaid
flowchart LR
    StaticSite["Static Site (Astro / Hugo / HTML)"] --> Widget["Web Components (d1-anon-comments + d1-article-like)"]
    Widget -- "GET /api/comments (1V)" --> Worker["Cloudflare Worker API"]
    Widget -- "d1-anon:hydrated (0 extra reads)" --> LikeBtn["Standalone Article Like"]
    Worker -- "1 env.DB.batch([5 queries])" --> D1[("Cloudflare D1 (SQLite)")]
    Worker -- "POST pending alert (free)" --> OwnerMail["OwnerAlertTransport (send_email)"]
    D1 -- "AFTER UPDATE trigger" --> Notices["reply_notices queue"]
    Cron["Cron Trigger (*/5)"] -- "Claims + 5x retry + HMAC unsub" --> ReaderMail["ReaderReplyTransport (Resend / Webhook / None)"]
```

把原型改造成能独立部署的套件时，有四处一旦写松上线就会很快出问题：

第一是**把首屏读取压进单次 `env.DB.batch([5 statements])`（`1V`），而不是指望 Workers Cache API 帮 `3V` 挡流量。** 旧原型一进页面会分别发评论列表、评论区文章赞、独立点赞按钮三次接口调用（`R = 3V + C + L + O`）。我一开始也以为靠边缘缓存就能省掉大部分请求配额，翻完 Cloudflare Workers Free 定价条款才发现，**Workers Cache API 命中依然计入每天 10 万次免费请求限额**——缓存省得了 D1 行读取，省不了 Worker 请求次数。现在 `GET /api/comments` 把根评论游标分页、两层回复（附带 `replyToNickname`）、已审核总数、文章赞数和评论赞聚合全部并进一次 `env.DB.batch` 往返，前端再派发 `d1-anon:hydrated` DOM 事件把文章赞数同步给独立 `<d1-article-like>` 按钮，首屏固定只花 `1V`。

第二是**用加盐 IP 哈希限流和 `.textContent` 守住防刷与 XSS 边界。** 匿名不代表不设防：接口限制单次请求体不超过 `8,192 B`、评论正文 `4,000` 字符、昵称 `40` 字符（留空由服务端生成随机中性昵称），提交接口用 `IP_HASH_SALT` 计算加盐 IP 哈希做短时限流，超出即返回 HTTP `429`。渲染层直接用浏览器原生 `.textContent` 输出纯文本，不接 Markdown 清洗器，既把组件压在 `~8.5 KB`，也从根上避开了类似 `CVE-2026-64671` 的富文本逃逸风险。前后端和 Giscus 导入脚本共用 `normalizeArticleKey(path, locales)`，统一剥掉域名、查询参数、尾部斜杠差异和 `/en/` 前缀，避免中英文双语文章各建各的评论区。

第三是**拆开站主提醒与读者回复邮件，设为 `none` 时前端自动隐藏通知勾选框。** Cloudflare Workers Free 原生的 `send_email` 绑定受 `E_RECIPIENT_PLAN_RESTRICTED` 限制，只能发给账户名下已验证的站主邮箱，不能发给任意读者。把两条流混在一个发送器里，免费版要么直接报错，要么收了读者邮箱却发不出去。`d1-anon-comments` 把站主新评论提醒做成 \$0 的 `OwnerAlertTransport`（`send_email`），把读者回复通知拆成独立配置的 `ReaderReplyTransport`（`none | resend | mailchannels | webhook`）；当后端设为 `none` 时接口返回 `replyNotificationsEnabled: false`，前端直接收起邮箱勾选框，不收兑现不了的联系方式。

第四是**用 `[deleted]` 墓碑和显式批处理清理兜住 SQLite 级联盲区。** SQLite 和 D1 默认关闭 `recursive_triggers`。这意味着父评论触发 `ON DELETE CASCADE` 级联删除子回复时，子回复身上的 `AFTER DELETE` 触发器不会执行，多态 `likes` 表里会留下打不开的孤儿点赞记录。为此 `migrations/0001_init.sql` 补齐了触发器，审核删除接口也分成两条路：如果已审核根评论下面已经挂了已审核回复，默认转成 `[deleted]` 墓碑（清空昵称、正文、通知邮箱与自身点赞，保留子回复对话上下文）；只有管理员显式传入 `cascade=true` 或删除叶子评论时，才在单次 `env.DB.batch([...])` 里把关联的多态 `likes` 和 `reply_notices` 一并清干净。

在在线工作坊里，我预置了一套与真实账号隔离的可复现数据：3 条从 Giscus GraphQL 导出的中英文历史讨论、2 条匿名已审核评论（其中 Alice Lin 勾选了回复通知）、2 条待审核提交（Kenji T. 的正常回复与一条垃圾外链），外加 28 个文章赞和 18 个评论赞。打开右侧 **Moderation（站主审核）** 抽屉批准 Kenji T. 的回复，D1 的 `AFTER UPDATE` 触发器会立刻往 `reply_notices` 写入待发记录；点 **Run Cron Flush (*/5)** 能直接预览带 HMAC-SHA256 退订链接的邮件或 Webhook JSON 载荷，触发模拟退订则会清空该评论的 `notification_email` 并把未发通知标为 `cancelled`。

![d1-anon-comments 站主审核抽屉，展示待审核垃圾评论、send_email 站主提醒预览、带 HMAC 退订链接的读者通知队列与批处理 SQL 追踪](/images/projects/d1-anon-comments/moderation-drawer.webp)

*站主审核抽屉：内容公开状态（`comments.status`）和邮件投递状态（`reply_notices.status`）分开记账，避免发信超时或失败卡住评论审核。*

## 按 65,000 PV/天算一笔 Cloudflare 免费额度账

很多博客评论工具在低流量下什么都看不出来，一篇热门文章突然被转走、单日流量冲高时，免费额度才真正开始算数。工作坊里的 **Free-Tier Capacity** 标签页（对应 CLI 里的 `budget` 命令）就是为了提前把这笔账算清。

假设某天突然冲到 **65,000 PV/天**、评论区滚屏到达率 **60%**（即 `V = 39,000` 次组件加载）、当天新增 `25` 条评论和 `90` 次点赞，Cloudflare Workers Free 每天给 `100,000` 次请求，D1 Free 给 `500` 万行读取和 `10` 万行写入。按未合并的三请求方案（`R = 3V + C + L + O`）算，光页面加载就会发出 `117,431` 次 Worker 请求，占用率达到 `117.43%`，当天就会撞穿 10 万次免费上限；如果数据库表上还没建好复合索引，全表扫描一天要读掉 `4,329` 万行，远超 `500` 万行读取限额。换成 `1V` 批处理和迁移文件自带的三个复合索引后，同一波突发流量只消耗 `39,431` 次 Worker 请求（`39.43%`）和 `146` 万行 D1 读取（`29.27%`），安全留在免费额度之内。

![d1-anon-comments 免费额度测算器，对比 65k PV 突发流量下 1V 批处理与 3V 朴素方案的 Worker 请求与 D1 行读取占用百分比](/images/projects/d1-anon-comments/capacity-calculator.webp)

*容量测算对比：左侧绿色条是 `1V` 批处理加复合索引方案（请求与行读取均留在 40% 以内），右侧红色条是 `3V` 无索引方案（双双爆表）。*

## 用 node:sqlite 本地跑通，再挂进 Fourfold

动手改部署配置之前，可以先打开静态工作坊 `https://liyuk.github.io/d1-anon-comments/` 走一遍完整交互：在模拟文章底下连发评论触发 `IP_HASH_SALT` 的 `429` 限流探测、切换 `/en/` 路由查看 `article_key` 归一化结果、在审核抽屉里跑 Cron 队列和退订，或者点 **Deploy Guide** 复制配置片段。

本地不需要绑定 Cloudflare 账号，就能直接靠 Node 24 内置的 `node:sqlite` 把真实迁移文件 `migrations/0001_init.sql`、SQLite 触发器和 `EXPLAIN QUERY PLAN` 复合索引命中检查全跑一遍，覆盖 `17` 项单元与契约测试：

```bash
# 本地验证严格模式 TypeScript、编译构建、17 项 node:sqlite 契约测试与工作坊打包
npm ci && npm run typecheck && npm run build && npm test && npm run build:demo

# 按 65,000 PV/天与 60% 滚屏率测算 Cloudflare 免费额度占用（1V vs 3V）
node bin/d1-anon-comments.mjs budget --pv 65000 --load-rate 0.6 --comments 25 --likes 90

# 把导出的 Giscus / GitHub Discussions GraphQL JSON 转成归一化 D1 SQL 种子
node bin/d1-anon-comments.mjs migrate:giscus --input giscus-export.json --out seed-giscus.sql
```

要真正推到 Cloudflare Workers + D1 并接入 [Fourfold](/projects/2026/08/astro-fourfold/) 这种 `output: 'static'` 纯静态 Astro 站点，Worker 侧跑下面三步初始化和远程审核命令即可：

```bash
# 1. 创建 D1 数据库并应用迁移（包含 3 个复合索引与触发器）
npx wrangler d1 create d1_anon_comments
npx wrangler d1 migrations apply d1_anon_comments --remote

# 2. 复制 packages/astro/wrangler.jsonc.example 为 wrangler.jsonc 并写入 secrets
npx wrangler secret put ADMIN_TOKEN
npx wrangler secret put IP_HASH_SALT
npx wrangler secret put UNSUBSCRIBE_SECRET

# 3. 通过 CLI 远程审核（也可以用同款管理接口对接后台）
node bin/d1-anon-comments.mjs moderate list --url https://comments.example.com --token "$ADMIN_TOKEN"
node bin/d1-anon-comments.mjs moderate approve --url https://comments.example.com --token "$ADMIN_TOKEN" --id cmt_...
```

静态站这一侧依然保持全静态构建，只需在 Fourfold 的文章详情布局底部挂入 `d1-anon-comments/astro`（`packages/astro/AnonComments.astro`）提供的 `<Comments slug={slug} />` 组件；如果用的是 Hugo 或手写 HTML，直接引入 `d1-anon-comments/web` 的 `<d1-anon-comments>` 和 `<d1-article-like>` 自定义标签就能工作。

## 为什么我自己的主站暂时还没切过来

代码和 CI 都整理到了 `v1.2.0`（MIT，`npm pack --dry-run`、工作坊构建和 `17` 项 `node:sqlite` 测试全部通过），但我自己的 `liyuk.com` 主站目前依然留在 Giscus 上。

原因很实际，跟代码能不能跑通无关。做完十月份那版原型后，我回头核对了站点里已有的 Giscus 记录，确实有读者在用 GitHub 账号正常留言和点赞。以个人博客目前的访问量，根本切不出有统计把握的 A/B 对照组来证明“取消登录门槛一定能换来更多认真讨论”。反过来算切换成本却非常确定：就算用 `migrate:giscus` 按 `article_key` 把历史讨论全导进 D1，老读者原来依托 GitHub 站内通知接续对话的习惯还是会断掉，而且往后每一条匿名评论的人工审核、外部读者发信通道的长期维护，都得由我一个人扛。

所以这套组件适合那些真正被 GitHub 登录门槛挡住的非开发者博客，或者正在找 Cusdis 轻量替代方案的静态站长；同时它把边界划得很死，不打算变成全能评论平台：

- **读者原本就在 GitHub 且不想管任何数据库与审核：** 留在 **Giscus** 省心得多。
- **需要富文本 Markdown、贴图、多管理员后台或跨设备防刷赞：** 本项目评论强制纯文本，点赞只用浏览器本地随机 `visitor_token` 做弱去重（清缓存或换设备就能再点），更适合用 **Garrul**、**Remark42** 或 **Hyvor Talk**。
- **需要中大型 UGC 社区的审核工作台、双区敏感词库和搜索/AI 撤回体系：** 这已经超出了静态博客评论框的定位，属于 [`comment-101-engine`](https://github.com/Liyuk/comment-101-engine) 解决的问题。
