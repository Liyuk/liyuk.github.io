---
title: "comment-101-engine：把《评论101》写成四场可复现的线上故障实验"
seoTitle: "评论治理与五端撤回故障实验室：comment-101-engine"
description: "《评论101》专栏的交互工程实验仓：纯 TypeScript 内存参考内核，在浏览器和命令行对照复现非布尔审核、双区词表、五端撤回、单飞防击穿与抗刷榜排序四场事故。"
primaryQuery: "评论系统审核状态机与五端撤回架构"
searchIntent: project
relatedQueries: ["评论系统高并发防击穿", "评论删除后搜索与AI摘要撤回", "内容区与评论区双违禁词表", "d1-anon-comments 与 comment-101-engine 区别"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/comment-101-engine
websiteUrl: https://liyuk.github.io/comment-101-engine/
highlight: "开源 · 4 类事故沙盒实验台"
hero:
  src: /images/projects/comment-101-engine/hero.webp
  alt: "comment-101-engine 交互故障实验室工作台，顶部对照 d1-anon-comments 选型边界，下方列出四类生产评论故障演练"
  caption: "4 大生产评论故障实验室（v1.3.0，Seed = 20261214）。纯 TypeScript 内核直接在浏览器端跑通，可切换朴素写法与完整架构的实时对照。"
draft: false
tags: [open-source, typescript, systems-design, governance, metrics, reproducibility]
translationKey: 2026/12/comment-101-engine
---

**想花 10 分钟给静态博客挂一个能用的匿名评论框，直接用 [`d1-anon-comments`](https://github.com/Liyuk/d1-anon-comments)。** [`comment-101-engine`](https://github.com/Liyuk/comment-101-engine)（`v1.3.0`，MIT 协议）则是[《评论101》](/writing/2026/10/comment-101/)、[《评论101（4）：排序、审核与评论治理》](/writing/2026/10/comment-101-governance/)与[《评论101（5）：数据模型、清洗与算法接入》](/writing/2026/10/comment-101-architecture/)配套的交互故障实验室——一套不依赖第三方运行时包的 Node 24 + 纯 TypeScript 内存内核，配了中英切换的[在线实验室](https://liyuk.github.io/comment-101-engine/)，把评论系统放量后的四场事故做成了可点击对照（`💥 Watch Naive Break` vs `🛡️ Run Fixed Engine`）。

## 四场线上事故实录

第一天用一张宽表 `comments(id, target_id, body, approved, likes, reply_count)` 上线很省事，一旦接进并发、异步机审和下游消费，四件事会同时崩：

**事故一：布尔删评加单正则，误杀科普又复活旧垃圾评。**
朴素模式下，全局正则把反诈正文引用“加我微信 wx_refund99，私下给你办理退款”标成 `deleted = true` 整篇误删；食客“等了 50 分钟”的真实差评一遇投诉就置 `hidden = true`；作者改到 `v2` 或删除后，10 秒前发出的 `v1` 回调又写回 `is_deleted = 0`。引擎把元数据留在 `CommentObject`，回复关系拆入 `CommentRelation`（餐饮 POI 限 `depth <= 1` 并保留 `replyToUserId`），审核拆为四维 `ModerationCase`（`lifecycle × visibility × riskTier × appealStatus`）。写入校验 `expectedVersion`，词表拆成 `content_zone` 与 `comment_zone`（配过期白名单与混淆还原），`ModerationClassifier` 可插拔且不依赖 2026-12-31 停服的 Perspective API。结果正文 `0/3` 误杀、评论引流 `100%` 进 `author_only_shadow`、真实差评 `3/3` 保留（商家争议标 `merchant_disputed_visible`），`50/50` 次过期 `v1` 回调全数拒收。

**事故二：主库删改后，4/5 个下游读面还在吐幽灵旧文本。**
只改主表 `is_deleted = true` 而不发事件时，“20分钟”等位评价在热榜缓存、通知预览、搜索索引与 AI 摘要里 `4/5` 仍在泄漏。修复模式下，编辑或删除都在事务内追加单调 `(objectVersion, seq)` Outbox 事件，同步驱动 **Read Cache**、**Sharded Counters**、**Notification Previews**、**Search / Vector Index** 与 **AI Summary & GEO Citations**。删评后搜“20分钟”返回 `0` 条，通知脱敏为 `[Comment retracted — content unavailable]`，AI 摘要剔除旧引用，`50` 次 `v1` 重放全拦下，`p95 < 0.05 ms`（`30` 次撤回 / `435` 次投递 `0` 泄漏）。

![comment-101-engine Outage 2 五投影撤回事故实验视图：朴素写法在 4/5 下游读面泄漏旧文本，Outbox 实现 0/5 泄漏](/images/projects/comment-101-engine/outage-cascade.webp)
*事故二对照：编辑并删除“20分钟”评价后，朴素删评在 4/5 个读面留下幽灵文本，Outbox 五端同步清零。*

**事故三：爆帖 `500 → 1,200 QPS` 穿透行锁与计数漂移。**
冷缓存突发下，朴素实现把 `500` 并发读打进 `SELECT COUNT(*)`，单行 `UPDATE likes = likes + 1` 抢锁把 `p99` 拖到 `1,840 ms`，重试丢写造成 `-37` 漂移，Offset 翻页重复漏条。引擎用 Single-Flight 将 `500` 并发读折成 `1` 次查询（`99.8%` 合并；仿真 `p99 54.3 ms`，Node 基准 `p95 < 10 ms`），`8` 分片加 `idempotencyKey` 承接 `120` 次写（含 `20` 次重试）做到 `0` 漂移，`(sortScore, commentId)` 复合游标消除错位；`MockMLClassifier` 超时熔断（`OPEN`）时，高风险外链进 `pending_manual`，核验低风险评论由规则放行并异步复审。

![comment-101-engine Outage 3 热点并发防击穿与 8 分片计数视图：500 并发读合并为 1 次查询，计数漂移归零](/images/projects/comment-101-engine/hot-thread.webp)
*事故三对照：Single-Flight 合并加 8 分片幂等写，把行锁阻塞与 `-37` 漂移压回零。*

**事故四：早鸟灌水与 180 次协同点踩把干货踩到 #9。**
朴素净赞下，180 次协同点踩把带 `42` 个自然赞的核验回答打到 `#9`（`-138`），灌水短评 `"First! Looks ok"` 凭 `26` 个早鸟赞占住 `#1`，水军把天真 CES 拉高 `+281.5%`。引擎将 SimHash / 3-gram Jaccard 聚簇与互赞环（隔离 `6` 个刷榜账号、剥离 `18` 票）和毒性分开计分，再用 Wilson 置信下界、时间衰减与证据加权稳住 `#1`；非补偿门禁把 CES 虚高阻断在 `Stage 1/4`。

| 故障场景 | 朴素写法哪里崩 | 引擎里的修法 | 对应源码模块 |
| --- | --- | --- | --- |
| 布尔删评 + 单正则 | 误杀科普与差评；`v1` 复活已删评论 | 对象/关系/审核分离 + `expectedVersion` + 双区词表 | `src/governance/{state-machine,risk}.ts` |
| 删改后五端残留 | 只改主表，缓存/通知/搜索/AI `4/5` 泄漏 | `(objectVersion, seq)` Outbox 原子撤回五端 | `src/pipeline/propagation.ts` |
| 爆帖并发锁死 | `500` 并发直击 `COUNT(*)`，`p99 1,840 ms` / `-37` | Single-Flight（`500→1`）+ 8 分片 + 游标 + 熔断 | `src/runtime/hot-thread.ts` |
| 协同点踩刷榜 | 180 次点踩将干货压至 `#9`，CES 虚高 `+281.5%` | 反操纵隔离 + Wilson 证据排序 + `Stage 1/4` 门禁 | `src/metrics/evaluation.ts` |

现有方案没直接拿来改，是因为 `Remark42`、`Artalk`、`Isso`、`Coral` 把审核压成布尔或整数且缺五端 Outbox（`Coral` 还绑在 2026 年底停服的 Perspective API 上），`Discourse` 和 `ROOST Osprey / Coop` 要么过重要么自带六套中间件且无评论深度原语，而 `FastComments`、`Hyvor Talk`、`Checkstep` 等托管层既不开放多投影撤回状态机，也没法用固定种子在本地确定性回放这四场事故。

## 在本地跑一遍压测，以及它不是什么

打开[在线故障实验室](https://liyuk.github.io/comment-101-engine/)（支持 `EN / 中文`）可直接对照四场事故的实时指标；本地 Node 24+ 可跑 `Seed = 20261214` 压测、词表检查或导入 `createSeededEngine()`：

```sh
npx --yes comment-101-engine bench
npx --yes comment-101-engine eval --surface comment_zone --text "加我微信 wx_refund99"
git clone https://github.com/Liyuk/comment-101-engine.git && cd comment-101-engine && npm ci && npm run check
```

需要明确边界：**它是纯 TypeScript 内存参考内核与压测沙盒，不是托管 SaaS，也不是生产 Postgres / Redis 驱动**——跨实例部署仍需把 `ShardedCounterStore` 和 `OutboxPropagator` 接到真实数据库、缓存与搜索引擎（内置搜索为内存倒排，`MockMLClassifier` 仅作离线模拟，生产需接 `BYOKModerationAdapter`）。它不提供给博客直接挂载的评论 UI（简单站点用 [d1-anon-comments](https://github.com/Liyuk/d1-anon-comments)），也不做论坛门户、人工审单平台或音视频 CSAM 哈希比对。欢迎到 [GitHub 仓库](https://github.com/Liyuk/comment-101-engine) 补充误杀或竞态用例。
