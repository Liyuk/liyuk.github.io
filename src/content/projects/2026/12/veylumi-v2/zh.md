---
title: "Veylumi V2：从 AI 美妆原型重写成双区色号库与平替工作台"
seoTitle: "Veylumi V2：双区彩妆色号库、CIELAB 平替与化妆包复用工具"
description: "记录 Veylumi 从 V1 三端原型重写为 V2（v2.0.0–v2.4.0）的过程：收敛 80% 美妆实用与 20% 面周协调、68 品牌 477 SKU 双轨商品库、CIELAB 平替、化妆包复用与 PAO 体检，以及尚未强化的三块 AI 能力。"
locale: zh-CN
translationStatus: original
translationKey: 2026/12/veylumi-v2
createdAt: 2026-12-14
publishedAt: 2026-12-14
status: active
repositoryUrl: https://github.com/Liyuk/veylumi
paperUrl: https://liyuk.github.io/veylumi/
hero:
  src: /images/projects/veylumi-v2/home-hero.webp
  alt: "Veylumi V2 公开官网首页截图，展示浅粉冰白首屏、三步演示入口、日韩试色预览卡以及顶部的双区与语言切换栏。"
  caption: "Veylumi V2 L1 首页（摄于 v2.2.0 阶段）：把逛色号库、查平替和一图上手搬到登录墙之前。"
draft: false
tags: [product, beauty, ai, privacy, seo, static-site]
primaryQuery: "Veylumi V2 彩妆色号库 平替工具"
searchIntent: project
relatedQueries: ["CIELAB 色差彩妆平替", "中美双区彩妆色号对比", "化妆包复用与 PAO 保质期管理", "程序化彩妆平替页静态生成"]
---

[GitHub 仓库](https://github.com/Liyuk/veylumi) · [在线体验站](https://liyuk.github.io/veylumi/) · [v2.4.0 发布说明](https://github.com/Liyuk/veylumi/releases/tag/v2.4.0) · [V1 原型记录](/projects/2026/08/veylumi/)

回看 8 月做的那版 [Veylumi V1](/projects/2026/08/veylumi/)，问题挺明显的：一打开页面先挡一道登录框，仓库里拖着 Web、iOS 和 Android 三端骨架，还顺手预留了全身穿搭和尺码表单；可真点进去看，商品只有几条写死的静态样例，用户看完一次模拟 AI 分析报告，就想不起来第二天为什么还要再点开它。

这次从 `v2.0.0` 改到 `v2.4.0`，我把顺序彻底倒了过来，先盯住两个具体问题：从每天化妆或帮伴侣挑化妆品的人来看，到底什么功能真的用得上、会反复回来用？如果先把真实商品和色号库立住，顺着它能长出哪些不用靠模型碰运气就能用得稳的工具？

做到后面我也更确定了一件事：妆容生成和妆容教学，最后还是得落回到具体商品上。如果推荐的眼影、腮红或唇釉在手边化妆包里找不到对应件，也不知道自己所在市场（中国大陆或美国）的官方渠道有没有卖、多少钱、哪支平替最接近，那整套妆容步骤还是停在“给你几张好看参考图”，照着画依然无从下手。

## 先做减法：把范围收进 80% 美妆实用与 20% 面周协调

动手重写 V2 时，最先改的是入口门槛和产品边界，还没轮到模型。

第一刀是把“必须先登录”的前置门槛拆掉，改成 **L1 / L2 / L3 公开站点 + 登录态个人工作台**。现在访客不登录就能逛官网首页 `/`、一图上手指南 `/how-it-works`、双区产品库 `/catalog`、CIELAB 平替实验室 `/shade-lab`、平替全库 `/dupes` 以及全量单品和妆风详情页；只有需要保存个人化妆包、手账历史或本地试色结果时，才免密进入打上 `noindex` 的 `/workspace` 或 `/studio`。

第二刀是砍掉全身穿搭和体型表单，把产品重心收成 **80% 美妆实用 + 20% 面周协调**。日常上完底妆和唇颊后，真正贴着脸影响整体观感的，主要是上衣领口颜色、耳饰、项链、发饰、镜框和随身包袋，而不是裤长或鞋码。所以 V2 在 `v2.4.0` 把面周配饰重构成了互斥且穷尽（MECE）的 5 个空间区、13 个正交子类（`earring`、`necklace`、`hairwear`、`eyewear`、`bag`），配合工作台里的 7 色上衣领口实时布片切换，联动调整唇颊饱和度与金属冷暖建议。

视觉上也从 V1 偏沉的暖米陶土换成了浅粉冰白的清透色调，不过在平替实验室和双色拼接框里故意留了一条死规矩：所有色块对比卡片内部强制垫 `#ffffff` 纯中性白底与纯平色块，防止页面整体偏粉的背景把人眼带偏。

![Veylumi V2 双区真实产品与平替库页面，展示 9 类彩妆筛选、产地与本地官旗过滤以及产品适配度卡片](/images/projects/veylumi-v2/catalog.webp)
*双区产品库支持按彩妆大类与细分品类、品牌产地、肤质和「只看本地官方在售」实时筛选；到 `v2.4.0` 已扩容至 213 个系列、477 个在售色号。*

## 顺着 477 SKU 真实商品库长出来的四块能力

当底层数据不再是几条测试 JSON，而是有真实官方图、变体 ID、价格、渠道状态和 CIELAB 坐标的商品目录时，很多原本要硬写规则或让模型猜的功能，都可以变成确定性计算：

```mermaid
flowchart LR
    S["Dual-Track Catalog Scripts (Shopify 434 + Curated 43)"] --> DB["Verified Catalog (68 Brands / 213 SPUs / 477 SKUs)"]
    DB --> ENG["Domain Engine (CIELAB Delta E76, Vanity-First, PAO, MECE 5-Zone)"]
    DB --> SEO["Static SEO / GEO / AEO Build (385 Routes, 157 /dupes, llms.txt)"]
    ENG --> WEB["Static Web Workbench (Zero-Upload Canvas & localStorage)"]
    ENG -. "Optional Local Full-Stack" .-> API["Local Node API & BYOK Vision / Image Edit"]
```

### 双轨采集的 477 个中美真实色号

`scripts/catalog/` 下保留了可复现的数据抓取与校验管线：Track 1 直接拉取各品牌官方 Shopify `/products.json`（目前 434 个 SKU，增量拉取时按 `--only-missing` 保留既有 ID `1..191` 兼容深链，并处理韩元等币种的 `priceScale` 换算）；Track 2 补齐官网专柜核验条目（43 个 SKU，涵盖 Estée Lauder Double Wear、Giorgio Armani Luminous Silk、NARS 大白饼、Dior、YSL、Charlotte Tilbury 等）。截至 `v2.4.0`，全库一共 **68 个品牌、213 个系列（157 个彩妆 + 56 个面周配饰）、477 个在售色号（410 彩妆 + 67 配饰）和 16 篇跟练教程**，官网实拍图覆盖率 100%，美国区 477 项全量支持本地官方直购，中国大陆区有 224 项支持本地官旗现货、其余标出跨境参考价。

### CIELAB $\Delta E_{76}$ 同细分平替与 157 个对比矩阵页

410 个彩妆色号全部算出了 CIELAB（`L*, a*, b*`）坐标并补齐了 `subCategory` 细分标签。在 `/shade-lab` 找平替时，眼线只匹配眼线、散粉只匹配散粉、定妆喷雾只匹配定妆喷雾（只有同细分池为空时才回退同大类），并在纯白底上用零缝隙拼接框直接对照。到 `v2.2.0`–`v2.4.0`，系统把这层数据直接静态预渲染成了 `/dupes` 全库和 **157 个独立的 `/dupes/[spuId]` 平替矩阵页**，顶部用两句话直接给出最接近色号、$\Delta E_{76}$ 数值和本区差价，配合 `sitemap.xml`（381 条公开 URL）、8 类 JSON-LD Schema 以及 `llms.txt` / `llms-full.txt`，让搜索引擎和 AI 回答都能直接读到结构化结论。

![fwee 唇颊两用布丁膏的程序化平替对比矩阵页，顶部展示直接结论卡片与 ΔE76 跨品牌对比表](/images/projects/veylumi-v2/dupes-matrix.webp)
*157 个程序化平替对比矩阵页之一：顶部直接给出最接近跨品牌替代色号与价差，下方支持按系列内原色号与本地直购条件筛选。*

![CIELAB 平替实验室页面，展示基准色号选择、ΔE76 计算结果与日韩/欧美跨品牌替代对比](/images/projects/veylumi-v2/shade-lab.webp)
*CIELAB 平替实验室：按色差 ΔE76、明度与红黄倾向拆解差距，并支持从其他页面通过 URL 参数直接带入比对色号。*

### Vanity-First 化妆包复用与补购预算

很多人不愿再打开美妆推荐工具，是因为它每次都恨不得让你重新买一整套新化妆品。`v2.1.0` 起，我在 [`packages/domain/look-engine.ts`](https://github.com/Liyuk/veylumi/blob/main/packages/domain/look-engine.ts) 里加入了 `prioritizeVanity`：用户可在「我的空间」的化妆包管理里即时搜索全库 477 个色号（或自行录入库外自用单品），标记为「真爱空瓶（`holy-grail`）」和「手边已有（`owned`）」的单品在生成整套妆容时会获得 `+180` 与 `+150` 的高权重，同时保留之前标过的避雷标签（例如 `too-yellow` 会继续降权同方向高黄调色号）。生成结果直接标出哪些步骤可以拿手边现有件直接用、哪些需要新买，把预算从“整套原价”拆成 **“已有 N 件 · 仅需补购多少钱”**，并支持极速 3 步与完整 8 步切换、单槽位换款和 `1080×1350` PNG 妆卡导出。

![AI 妆造台界面，展示无图直出、示例模特与拍照三种入口、七色领口选择、化妆包复用开关及生成的完整妆容卡](/images/projects/veylumi-v2/studio.webp)
*AI 妆造台：支持开启「优先用化妆包已有单品」，按 7 种上衣领口和 3/8 步模式实时重算搭配清单与补购预算。*

### PAO 开封卫生期体检与本地 Canvas 试色取色器

`v2.3.0` 补上了日常化妆包真正会用到、但很少在在线工具里见到的两个小功能。一个是按品类区分的 PAO（开封后保质期）评估：眼周液体类（睫毛膏、眼线、打底）按 `6M` 算，底妆、遮瑕、液体腮红、唇蜜、润唇膏和定妆喷雾按 `12M` 算，固体唇膏 `18M`，干粉类 `24M`；一旦记入开封年月，临期或过期时可以直接点按钮跳转找同细分平替补货。另一个是浏览器本地 Canvas 试色取色器：选一张自己的手臂试色图，在内存 `<canvas>` 上点选 `7×7` 像素均值抓出 Hex 和底调倾向，马上反查库里最接近的可购色号；图片绘入画布后立刻 `URL.revokeObjectURL` 释放，原图既不写入 `localStorage` 也不上传服务器。

## 几处本来可以走另一条路的工程取舍

回顾整个 V2 重写，有三个地方本来可以做别的选择，当时也各自撞上了很具体的约束。

三端和单端之间，我把 V1 搭起来的 iOS 和 Android 骨架直接退役，收敛回了 Web-first。个人维护三端 UI 加上各自的状态同步测试，很快就会把精力耗在多端兼容上。更现实的是美妆选色和平替查询高度依赖链接直达和搜索入口：用户在小红书或搜索引擎里查一支口红的平替，点开网页就能看清色差和渠道价格，装一个 App 反而把转化卡在第一步。代价也很明确：Web 端做不到原生系统级相机管线，也没法用原生推送做 PAO 到期提醒，后面只能考虑导成 `.ics` 日历提醒来补。

商品数据选在构建期生成静态 `catalog.json`，没有上实时电商比价爬虫，也没让大模型直接报色号。实时抓各家电商和专柜价，受限于反爬和 GitHub Pages 纯静态托管架构，延迟和失效率都扛不住；而把选品直接交给大语言模型口头推荐，只要提示词稍松，模型就会把已停产色号、编造出来的中文译名和根本买不到的跨境单品混在一起。把真实抓取和坐标计算锁进构建期的 `catalog.json`，前端只从这份经过核验的列表里确定性取数，就能把模型编造色号的问题挡在外面；代价是 477 个 SKU 仍然覆盖不到大量长尾或季节限定新品，价格也会随着时间推移和电商促销慢慢漂移，所以才必须在 `v2.3.0` 里补上“库外自定义单品”作为逃生口。

优先级上先把确定性商品工具做实，而不是先押注更重的 AI 视觉能力。市面上大部分“AI 测脸型/测肤色”工具第一次玩很新鲜，但测完一次几乎不会回来第二次；而像 Findation、Temptalia 这类传统色号数据库虽然复访稳定，却主要停在单点查询，很少同时解决“中国大陆和美国各自哪个官方店能买到”“能不能先复用我化妆包里已有的那几支”以及“开封半年多的睫毛膏该换哪支”。先把复访的底盘搭在商品库和化妆包工作流上，工具才真正立得住。

## 现在跑到了哪一步，以及没强化的三块 AI 能力

截至 `v2.4.0` 和最近的品牌视觉收尾，这套方案已经跑通了静态发布链路：仓库里有 **466 条** 中英双语词条（顺手修掉了 V1 遗留的 Web 端语言切换覆盖回弹问题，以及 `v2.1.0` 巡检发现的美国英文视图残留中文和人民币换算的问题），构建期输出 **385 个静态预渲染路由** 与 **381 条**公开 `sitemap.xml` URL，本地通过了 **21 组 74 项** `node --test` 单元与 SSR 集成测试，GitHub Actions 负责自动构建和部署到 GitHub Pages。

不过这版并没有在 AI 本身的能力上下重手，有三块至今还是薄弱环节：

1. AI 妆容分析还停在像素均值阶段。线上纯静态模式下的 [`canvas-color.ts`](https://github.com/Liyuk/veylumi/blob/main/apps/web/app/lib/canvas-color.ts) 只是把图片缩到 `160px`，对画面中央矩形区域（横向 `34%–66%`、纵向 `28%–62%`）过滤极端过暗过亮像素后求 sRGB 均值，再转成 CIELAB 估算冷暖底调和 `1–6` 深浅档位。它没有人脸关键点检测，也不分析眼型、眉形、面部留白或 T 区和两颊的肤质分区，更不能诊断你当前化好的妆容哪里出了问题；本地服务端保留的 [`openai-vision-provider.mjs`](https://github.com/Liyuk/veylumi/blob/main/services/api/server/openai-vision-provider.mjs) 也还是 V1 延续的基础结构化 Prompt。
2. AI 妆容教学还是静态规则挂载。现在库里有 16 篇结构化教程和 3 步/8 步手法文案，练后打卡（顺手、眼影晕不开、底妆卡粉、色号偏黄）只会在下一轮推荐里调整规则权重，既没有结合具体用户的五官比例生成因人而异的落笔范围，也没有“化完拍一张自查，再由 AI 指出哪边晕染过重或眉尾偏低”的互动纠偏。
3. AI 妆容效果预览几乎还没落地。线上 Look Studio 里那张预览图，目前只是 [`look-preview-svg.ts`](https://github.com/Liyuk/veylumi/blob/main/apps/web/app/lib/look-preview-svg.ts) 画出来的抽象矢量轮廓和四色圆点示意图，明确标了“非照片级试妆”。虽然本地后端代码里留了 [`image-edit-provider.mjs`](https://github.com/Liyuk/veylumi/blob/main/services/api/server/image-edit-provider.mjs) 调 `gpt-image-2` 接口，但它还停在 V1 阶段，没有跟当前步骤选中的具体 SKU 色号、CIELAB 坐标和质地（水光、柔雾、细闪）做绑定，也还没解决高延迟、单次成本、人脸身份漂移和“原图零上传”承诺之间的矛盾。

这三块要怎么在端侧算力、隐私边界和商品库一致性之间往下推，我已经在仓库里单开了一个讨论 Issue，方便后续继续讨论取舍：[Discussion: V3 方向探讨 — 强化 AI 妆容分析、互动式妆容教学与可控试妆效果预览](https://github.com/Liyuk/veylumi/issues/1)。

## 这套系统不做什么

Veylumi V2 不做全身穿搭、体型与尺码建模，不做医疗或皮肤病诊断，也不提供实时全网电商爬虫比价。

线上 [GitHub Pages 版本](https://liyuk.github.io/veylumi/) 可以免登录、零配置直接浏览全量单品与平替矩阵、运行本地 Canvas 光色采样和试色取色，个人化妆包与历史手账保存在浏览器的 `localStorage` 里；如果你需要运行本地后端的乐观锁持久化、SSE 分析队列以及自备 OpenAI 兼容 Key（BYOK，只暂存于浏览器当前标签页 `sessionStorage`）的多模态视觉体验，需要克隆仓库后在本地同时启动 `npm run api:local` 与 `npm run dev`。
