---
title: "Veylumi V2：把跑偏的商品库，拉回按眼型和博主视频学化妆"
seoTitle: "Veylumi v2.5：分区化妆教程、5 区分析与平替工具"
description: "从 8 月初版回溯到 v2.5.0：记录 Veylumi 如何从 68 品牌、477 SKU 商品库的跑偏里收手，回归「5 区本地分析 + 核心博主合辑 → 局部特征匹配 → 化妆包复用与平替」的完整重写。"
locale: zh-CN
translationStatus: original
translationKey: 2026/12/veylumi-v2
createdAt: 2026-12-14
publishedAt: 2026-12-14
updatedAt: 2026-12-14
status: active
repositoryUrl: https://github.com/Liyuk/veylumi
paperUrl: https://liyuk.github.io/veylumi/
hero:
  src: /images/projects/veylumi-v2/home-hero.webp
  alt: "Veylumi v2.5 官网首页截图，顶栏首屏优先突出化妆教程与妆风灵感，下方衔接 5 区采样指引和在售色号库"
  caption: "Veylumi v2.5 首页：把「先学适合自己五官的手法」放到购买色号之前"
draft: false
tags: [product, beauty, ai, privacy, seo, static-site]
primaryQuery: "Veylumi 化妆教程 局部特征匹配"
searchIntent: project
relatedQueries: ["新手分区化妆教程与博主合辑", "内双肿眼泡眼影怎么画", "CIELAB 化妆品色号平替计算", "本地 Canvas 肤色采样隐私"]
---

[GitHub 仓库](https://github.com/Liyuk/veylumi) · [在线站点](https://liyuk.github.io/veylumi/) · [V1 阶段记录](/projects/2026/08/veylumi/) · [v2.5.0 回归 PR #3](https://github.com/Liyuk/veylumi/pull/3)

做这个项目最初的原因很简单：学化妆时最难的从来不是买不到网红同款，而是坐到镜子前面不知道手该怎么落笔。单眼皮、窄内双、中庭偏长或者两颊容易泛红，照搬别人的通用步骤大概率画脏或卡粉。看视频学又很碎——底妆要去 B站找程十安、骨相修容看毛戈平、清透打底和玻璃唇要去 YouTube 翻 Jung Saem Mool 和 PONY，同一个盘子买回来，第二天还是想不起来博主在视频第三分钟讲过的刷具角度。

尴尬的是，我自己却在重写路上连着跑偏了两次。

8 月份写 [Veylumi V1](/projects/2026/08/veylumi/) 时做得太粗糙。点开页面先撞上一堵登录墙，仓库里还硬塞着 Web、iOS、Android 三套骨架和没填完的全身穿搭尺码表，里面只有几件写死的示例商品。拿张照片跑完一段像模板拼出来的皮肤分析报告，用户关掉浏览器以后就再也不会回来。

到今年 12 月动手推翻重写（`v2.0.0` 一路做到 `v2.4.0`），我原本想补足最缺的“真实现货底座”，结果越做越上瘾：先是接通 Shopify 门店直采和官网专柜核验，把数据库扩到了 68 个品牌、213 个系列和 477 个在售单品（SKU）；紧接着又补了 CIELAB $\Delta E_{76}$ 色差排序、开封保质期（PAO）提醒、本地 Canvas 试色取色器，甚至为 157 个彩妆系列生成了程序化平替对比矩阵页和 `llms.txt`。技术上跑得很顺，可等 `v2.4.0` 截图拍完再回头审视整套站点，问题一下就暴露出来了：**它变成了一个精致的“彩妆选品与平替比价工作台”，而我最想做的详尽化妆教学、不同妆风的直观感受、核心美妆博主的分类视频整理，反而被挤进了小角落。**

所以我在仓库里单独开了 [Issue #2](https://github.com/Liyuk/veylumi/issues/2)，趁着这次整理版本把 `v2.5.0` 的主干动线彻底扭回来：

**先看化妆教程（5 区本地诊断 + 博主合辑） → 再对上自己的局部五官与妆风体感 → 最后才落到化妆包复用和克制的商品推荐。**

```mermaid
flowchart LR
  T["8 Zone Lessons x 12 Creators (32 Clips)"] --> E["teaching-engine Feature Ranking"]
  C["Browser Canvas 5-Zone Sampling (Zero Upload)"] --> E
  E --> L["Look Feel Comparison & Zone Diagrams"]
  L --> P["Vanity-First Shade Reuse"]
  P --> S["68 Brands / 477 SKUs CIELAB Dupes"]
```

## 把课程、博主合辑和“翻车怎么救”搬到前排

做完减法后，我在顶栏 `SiteHeader` 里把「[化妆教程](https://liyuk.github.io/veylumi/tutorials)」和「妆风灵感」直接放到了「首页」右侧，产品库、平替实验室和平替全库往后退。

整套教学内容放在 `scripts/tutorials/` 管线下独立维护，构筑出 [packages/catalog/tutorials-curriculum.json](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/packages/catalog/tutorials-curriculum.json)，不再把教程零散地挂在商品页底下当陪衬：

- **8 节分区结构课**：按真实上妆顺序拆成底妆打底、遮瑕提亮、眉部结构、眼部消肿、眼线细节、腮红修容、唇妆氛围和早八 5 分钟通勤，一共拆出 25 步带精准用量的动作说明（比如底妆起手只用半泵在手背刮薄、腮红落点停在鼻翼水平线以上）。
- **12 位核心博主 32 条视频切片合辑**：涵盖 B站、小红书和 YouTube 上的毛戈平、程十安、唐毅、春楠、深夜徐老师、Jung Saem Mool、PONY、Risabae、Dear Peachie、Haley Kim、Lisa Eldridge 与 Ali Andreea。每条卡片不只放一个主页链接了事，而是直接标明“卡第几分钟看哪个手法”“适合内双还是圆短脸”，并配有针对性摘要。
- **翻车即救比只教正确步骤更有用**：8 节课合起来整理了 16 组新手常见症状和立刻能救回来的动作，比如鼻翼刚涂完一小时就起皮，先拿棉签蘸一滴轻薄乳液轻轻滚掉卡粉边缘，等皮肤表面半干再用干净粉扑余粉轻拍回去，而不是硬刷第二层粉底。

抓视频合辑时我克制了一下，没有在构建期硬写高并发网页爬虫去强抓小红书或 B站播放页正文。那类站点有反爬和风控拦截，硬抓只会让 CI 构建动辄超时失败。现在的脚本把博主名录、关键时间戳和对应局部特征沉淀在受版本控制的 [`creators.mjs`](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/scripts/tutorials/creators.mjs) 与 [`curriculum.mjs`](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/scripts/tutorials/curriculum.mjs) 里，再通过 `tutorials:fetch -- --dry-run` 校验 44 条创作者和合辑入口的可达性，并把每个关联单品 ID 对齐进 `catalog.json`。

![Veylumi 化妆教程中心截图，上方是五官局部特征筛选器，下方对应排序后的分区课程卡片与博主合辑](/images/projects/veylumi-v2/tutorials-hub.webp)
*`/tutorials` 教程中心：点选内双、中庭偏长或淡浓颜对比度后，8 节分区课与 32 条博主演示会按适配度重新排列。*

点进任意一节单课详情页（例如 [眼部消肿课 `/tutorials/eye-shaping`](https://liyuk.github.io/veylumi/tutorials/eye-shaping)），最先看到的是极简工具包、带用量的步骤卡和交互式五官适配图解，拉到页面最底下才是“课后可先看看化妆包里有没有同类质地”的产品衔接区。哪怕手里零预算不买任何新品，这页课程也能独立看完练完。

![Veylumi 单节眼妆教程详情页截图，展示步数、精准用量提示与眼型落笔图解](/images/projects/veylumi-v2/tutorial-lesson.webp)
*单节课程详情页先把每一步该用多少、容易在哪画脏讲清楚，工具和相似色单品只放在最后收尾。*

## 本地 5 区采样与“写得不虚”的局部匹配

回到拍照分析这块，很多美妆页的所谓“AI 分析”停在很虚的层面：拍一张照，吐出一句“你是暖黄皮”，接下来就急着甩五个粉底购买链接。

在 `v2.5.0` 里，我改了浏览器端的 [`canvas-color.ts`](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/apps/web/app/lib/canvas-color.ts)。本地静态模式下，页面不再只对着脸颊中央取一个均值，而是把载入内存 `<canvas>` 的图片切出 **额头 T 区、两颊苹果肌、眼下三角区、下颌边缘线和唇周** 五个区域分别算出 RGB 和 CIELAB 坐标。拿到这五个区的明暗落差（`underEyeDeltaL`）与红度高低（`cheekRednessDeltaA`）之后，就能推导出具体的减法提示——比如眼下只比面颊低 3.7 L* 时，提示“沿泪沟线窄范围提亮即可，把紧贴下睫毛的卧蚕位留白”，同时算出整张脸的浓淡颜对比度倾向。整个过程只在浏览器内存跑完，拿完坐标就调 `URL.revokeObjectURL` 丢弃原图，不写入服务器也不默认落盘。

光有颜色还不够，真正决定“眉毛挑多高、眼影铺多大范围”的，是用户的五官结构。纯粹的前端规则引擎很难伪造视觉骨骼关键点，所以我没有硬编一个假人脸识别模型去猜“你是单眼皮”，而是在教程中心和 Look Studio 加了一组直白的局部特征选择器（眼型、脸型与中庭比例、眉量、唇形、浓淡颜对比度）。选中之后，[`teaching-engine.ts`](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/packages/domain/teaching-engine.ts) 里的 `matchLocalTechniques` 会结合你这次选的妆风和上次练习复盘留下的卡点，动态决定先推哪三节课和哪几条视频。

Look Studio 的结果页也照这个顺序拆成了明明白白的三段：

1. **第一段先看 5 区本地读数与妆风体感**：先知道自己五区明暗与红度，结合 `/looks/[styleId]` 里的光感对比度（低对比轻透伪素颜，还是强轮廓莓果唇重点），确认今天想画成什么气氛；
2. **第二段紧跟匹配到你眼型和脸型的三节练习与博主视频**；
3. **第三段才是产品清单**：默认勾选优先复用你化妆包里已有的色号（标出 `化妆包已有 · 直接用`），并且把「极速 3 步 / 完整 8 步」开关和「还需补购约多少元」的差额算在台面上。

![AI 妆造台截图，展示五官微调栏以及按三段顺序展示的 5 区 CIELAB 分区采样诊断卡](/images/projects/veylumi-v2/studio.webp)
*Look Studio 上传自然光照后，会在浏览器本地输出面部五个区域的十六进制与 L* 读数，随后才展开定制化教学与产品列表。*

就连底部的「1 秒练后复盘」也借这轮一起重写了。以前勾一个“眼妆总画脏”，下一次生成只会微调几项打分权重；现在点击任何一项卡点标签（`eye-tricky`、`base-cakey`、`shade-off`），`getPracticeTroubleshooting` 会直接在按钮底下展开针对当前眼型的急救卡，给出具体原因、三步修改手势、对应博主救场演示时间戳以及直达课程页的按钮。

## 为什么这套 477 SKU 的商品和 ΔE 平替底座没有被删掉

动线拉回教学优先之后，前面 `v2.0`–`v2.4` 花精力打磨的数据底座反而找对了位置——它退到第三步去做“真实可查的工具箱”。

我保留了全部 68 个品牌、213 个系列和 477 个双区核验 SKU（美妆 9 类 410 色 + 耳饰、颈饰、发饰、眼镜、包袋五区配饰 67 款），以及用纯白 `#ffffff` 内衬做底、按同子品隔离（定妆喷雾只比定妆喷雾、眼线只比眼线）的 CIELAB $\Delta E_{76}$ 平替实验室。因为学完一个妆面步骤之后，人最怕两件事：一是手头明明有相似质地的腮红或唇釉却被诱导重买；二是手边缺一支冷粉调膨胀色时，面对海外博主常用的小众色号不知道在自己所在的国内或北美官旗渠道能买哪款替代。把商品和 $\Delta E$ 放到教完手法、摸清化妆包之后，两件事刚好接在一起。

![fwee 布丁膏程序化平替对比矩阵页截图，对比表格与原色参考卡保持纯白背景以展示 CIELAB ΔE76 距离与中美官旗对比价格](/images/projects/veylumi-v2/dupes-matrix.webp)
*对比表格与原色参考卡保持中性纯白 `#ffffff` 底色，避免顶部浅粉色卡片的视觉氛围干扰色相差判断。*

顺带把早先几个很实际的小毛病也一并消掉了：统一 `StyleDNA` 读写链路，顶部中英文与 `CN ¥` / `US $` 切换在切页和刷新后都不再回滚；个人化妆包里开放全库 477 个 SKU 检索，按眼周湿品 `6M`、底妆 `12M`、干粉 `24M` 计算开封 PAO 提醒，也支持用本地臂试色图通过 7×7 邻域 `SwatchEyedropper` 取色录入库外自有单品。

## 工程取舍与还没做完的 V3 部分

有几个在取舍边界上的决定，代码里已经确定下来了：

- **只保留 Web 单一载体**：删掉了 V1 仓库里的 iOS 和 Android 骨架。借助 Next.js 16 + Vinext 静态预渲染导出全部 394 个页面（`sitemap.xml` 390 条公开 URL，个人工作台、画室与后台管理页 `/admin` 全部标 `noindex`），手机浏览器打开就是可用形态。桌面 `1440×900` 与 `390×844` 移动端的 Playwright 端到端回归测试覆盖了从官网首页、教程中心筛选、课程细节到画室传图分析、5 区诊卡展开和 `eye-tricky` 急救弹出的全链路，确保零横向溢出且零控制台报错，78 项 `node --test` 单测与 SEO/SSR 检验目前全部通过。
- **把高算力 AI 识别边界讲清楚**：写 V2 回顾时，我一度在仓库开了 [Issue #1](https://github.com/Liyuk/veylumi/issues/1) 来追问自己到底哪些地方偷了懒。`v2.5.0` 虽然把流程顺成了“教程 + 5 区分析 → 局部匹配 → 商品”，并同步更新了 [BYOK 视觉提示词](https://github.com/Liyuk/veylumi/blob/feat/v2.5-teaching-first/services/api/server/openai-vision-provider.mjs)，但静态 GitHub Pages 版本依然无法凭单张照片精准算出骨相轮廓与五官关键点间距，也没有渲染逼真的分区试妆叠加图——这些在 [Issue #1](https://github.com/Liyuk/veylumi/issues/1) 里留作 V3 要啃的真问题，在技术条件没跑稳前，宁愿让用户点选眼型和比例，也不拿糊弄人的随机输出凑数。

如果让我给自己做个阶段小结，V1 像一套急着展示全能力的黑盒演示，V2 前半段像一份写给产品经理和爬虫工具看的商品说明书，直到 `v2.5.0`，它才比较像一个学化妆时自己真愿意打开照着画的笔记工具。
