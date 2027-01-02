---
title: 《一世之尊》诸天万界交互式舆图志与角色 Wiki
seoTitle: 《一世之尊》交互式世界地图与角色 Wiki
description: 给《一世之尊》书友做的防剧透交互式世界地图与角色百科，顺着重看进度梳理原著空间拓扑与人物关系，纯静态部署在 GitHub Pages。
locale: zh-CN
translationStatus: original
createdAt: 2027-01-02
publishedAt: 2027-01-02
status: active
repositoryUrl: https://github.com/Liyuk/yishizhizun-world-map
hero:
  src: /images/projects/yishizhizun-world-map/hero.webp
  alt: 宋画青绿山水风格的《一世之尊》真实界总图与两侧诸天小世界圆印缩略图。
  caption: 真实界大地图与诸天小世界联动总览；原图以 256px WebP 瓦片金字塔形式在浏览器中按需加载。
draft: false
tags: [frontend, static-site, worldbuilding, open-source, ai]
translationKey: 2027/01/yishizhizun-world-map
primaryQuery: "一世之尊 世界地图 角色百科"
searchIntent: project
relatedQueries:
  - "一世之尊 交互式舆图"
  - "小说世界观地图 Leaflet"
  - "WebP 瓦片金字塔 静态站"
---

[在线体验世界地图 ↗](https://liyuk.github.io/yishizhizun-world-map/) · [角色 Wiki 与关系图谱 ↗](https://liyuk.github.io/yishizhizun-world-map/wiki.html) · [GitHub 仓库 ↗](https://github.com/Liyuk/yishizhizun-world-map)

读一本 483.8 万字、1,314 章的长篇小说，读到一半最常出现的不是“看不懂”，而是“人在哪儿来着”。

最近重看《一世之尊》，越看越觉得作者的世界观设定铺得特别丰富，于是寻思顺着重看的进度梳理一下。去搜了一圈，发现居然没有现成的开源项目，论坛里的图和整理也不够清晰，干脆决定自己整一个。

平时查设定大多只能翻纯文本 Wiki，但它有两个具体麻烦：一是没有空间感，读完五百字词条还是不知道两个宗门离多远、走陆路还是走水路；二是防不住剧透，你明明刚看到第二卷，想查一个出场没多久的配角，第一行可能就写着他第六卷怎么死的。

## 打开站点之后怎么逛

打开首页，最先铺开的是一幅宋画青绿山水风格的真实界（书中主位面）大地图，四周连着九重天、九幽地府和诸天星海。整体游览动线很简单：

1. **先看全局，按需加载**：拖曳或缩放时浏览器会按当前视野拉取瓦片，不用干等一张几十兆的大图下完；点任意一座城池、宗门或秘境，侧栏会浮出阵营、首次出现卷次、关联人物和一段原创梗概。
2. **拨动 8 卷防剧透进度条**：顶栏有一条从卷一拉到卷八的滑块。你刚读到卷二，就拨到卷二——后面才登场的地标、跨界路线、搜索结果和编年史事件都会自动收起来。
3. **钻进内城与小世界**：原著写清内部布局的 28 座城池和宗门（共 250 栋建筑）单独画了 4:3 满幅宋画内图；诸天星海里还挂着 18 个独立小世界画卷，点进去同样能沿着里面的路线走一圈。
4. **跳去角色百科和关系图谱**：切到 `wiki.html` 可以翻阅 515 位去噪后的角色档案（代表功法、神兵、履历概述与分卷阶段档案），或者拖拽筛选力导向关系图谱、浏览全书逆向大纲。地图和百科之间靠 Hash 路由双向跳转——点人物直接飞档案页，点地名又会切回对应位面并定位过去。

![《一世之尊》真实界交互式舆图界面与顶栏 8 卷防剧透进度条](/images/projects/yishizhizun-world-map/map-ui.webp)

![角色 Wiki 档案与力导向关系图谱界面](/images/projects/yishizhizun-world-map/wiki-graph.webp)

## 设定数据怎么洗干净（简要）

在画地图和写网页之前，最磨人的一关其实是数据清洗——直接让 AI 凭记忆梳理，很容易把原著 0 次出现的“少室山”、错字人名、泛称和兵器名混进来。最终收敛出的 38 个域界、228 个地标和 515 位角色档案，靠的是三条底线：**本地 1,314 章词频与首现索引为准（0 次一律清零）**、**别名合并 / 噪声黑名单 / 易混拆分定向表**，以及**多轮交叉审核与人工抽查**。

更完整的串书反例、拓扑锁死和资产管线复盘，直接看[《一个人如何拆一本 483 万字的小说》](/writing/2027/01/solo-novel-worldbuilding-asset-pipeline/)，这里不再重复展开。

## 背后的架构与四个关键取舍

项目整体走的是“本地重预处理、线上零构建静态站”的路子：

```mermaid
flowchart LR
  A["Local Novel Index"] --> B["Canon JSON & Graph Validator"]
  B --> C["Zero-build Static Web & WebP Tiles"]
  C --> D["build_dist.py Lean Pages"]
```

这四件事我最后是这么选的：

- **零构建原生 HTML/CSS/JS + Leaflet `L.CRS.Simple`（不用 React/Vite）**：核心交互是平移缩放、显隐图层、Hash 路由和侧栏弹窗，不需要重型前端状态框架。省掉打包链后，本地起个 `python3 -m http.server` 就能改完刷新，GitHub Actions 部署也轻。
- **256px WebP 瓦片金字塔（不直接放单张 40 MB PNG）**：原图 6144×3456 直接甩给浏览器，首屏白屏、放大卡顿。切成 256px WebP 瓦片后，整个真实界的全层级瓦片目录压到了 3.9 MB（底层再垫一张低清占位图防止缩放闪白）。
- **脏标记渲染的 Canvas 关系图谱（不用 60fps 常驻物理模拟）**：500 多个节点挂常驻 `requestAnimationFrame` 后电脑风扇直接起飞、筛选一次卡半天。改成只有拖拽、筛选或窗口变化时才重算可见集合并触发一轮绘制，界面立刻顺滑。
- **按引用裁剪的 `build_dist.py`（不整仓上线）**：工作目录里的 `assets/`（包含原始渲染图和历史废弃迭代，不含 `data/novel/`）随版本演进一度涨到了 441–734 MB。纯 Python 标准库写的打包脚本会静态扫描运行时真正引用到的资产，只拷贝在用文件进 `dist/`，并把 `../assets/` 重写为 `./assets/` 适配 GitHub Pages 子路径。

另外在视觉打磨上也踩过两个坑：一是 28 座内城的宋画底图屋舍太密，早先裸贴建筑图标，**读者**根本分不清哪栋楼能点，后来统一换成宋刻圆框徽章钉（顶栏支持在“全显”和 14px 精简印点之间切换，悬停、选中或放大自动展开）；二是空间拓扑一共连了 38 个域界、228 个地标和 297 条路线（官道、山径、大江水路、东海航线、跨界界门），每改一次都要过连通性校验，杜绝了少林周边曾出现的孤岛和海路端点没落港口的问题。

## 当前状态与边界

站点目前已上线 GitHub Pages，随时可以直接打开逛：

- [世界地图 ↗](https://liyuk.github.io/yishizhizun-world-map/) · [角色 Wiki 与关系图谱 ↗](https://liyuk.github.io/yishizhizun-world-map/wiki.html)

**版权声明**：这是一个面向书友的**非营利同人拆书与学习站点**，仅用于交流世界观可视化、交互式地图和前端工程实践。《一世之尊》原著著作权归作者 **爱潜水的乌贼** 及相关版权方所有。

工程边界从开工就写死了三条：第一，**零原著正文**——所有地点事件、人物履历和分卷大纲均为结构化元数据与原创梗概，绝不包含小说原文段落；第二，**只读考据层**——主站只收遵循原著的内容，衍生游戏分支里新增的据点、内城和同人机制严格隔离在游戏专属目录，绝不回写主数据；第三，**主站纯静态零后端**——不做账号系统与数据库，唯一一条极窄的例外通道是右上角的在线反馈按钮，通过轻量 Cloudflare Worker 转建 GitHub Issue（不可用时自动降级为预填链接）。

延伸阅读：一个人怎么靠脚本和多模型接力拆完这本书并生产整套美术资产，见[《一个人如何拆一本 483 万字的小说》](/writing/2027/01/solo-novel-worldbuilding-asset-pipeline/)；基于这张静态地图生长出来的游戏原型，见[《一世之尊》水墨江湖网页 RPG](/projects/2027/01/yishizhizun-game/)。
