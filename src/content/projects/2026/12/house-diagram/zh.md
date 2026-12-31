---
title: "house-diagram：能力屋架构图编译器与独立 SVG 视觉校验器"
seoTitle: "house-diagram：能力屋 SVG 编译与校验"
description: "把能力屋 YAML 规范确定性地编译为不依赖外链字体的桌面端与 375px 移动端 SVG 及 Mermaid 源码，并附带无需浏览器即可运行的 SVG 视觉校验器，拦截文字溢出、中英文混排错位、盒体碰撞与移动端缩微问题。"
primaryQuery: "能力屋架构图 SVG 校验"
searchIntent: project
relatedQueries: ["SVG 文字溢出检查工具", "中英文架构图排版", "375px 移动端 SVG 自适应", "AI 生成 SVG 自动修复"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
updatedAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/house-diagram
websiteUrl: https://liyuk.github.io/house-diagram/
highlight: "开源 · YAML 编译与 SVG 视觉校验"
hero:
  src: /images/projects/house-diagram/hero.webp
  alt: "house-diagram v2.0.0 浏览器分栏工作台，左侧编辑全球多业务域商业 OS（Global Commerce OS）高密度 YAML 规范，右侧实时编译出 1440px 能力屋海报 SVG 并显示 0 错误通过状态"
  caption: "house-diagram 在线工作台（v2.0.0）：左侧写声明式规范，右侧实时编译 1440px 高密能力屋海报 SVG 并运行双语结构与几何校验。"
draft: false
tags: [open-source, typescript, systems-design, developer-experience, ai]
translationKey: 2026/12/house-diagram
---

让大模型直接生成架构图 SVG 时，图刚出炉往往看着挺齐整，放进博客或文档站跑一轮真实渲染，四个具体的视觉毛病很快就会暴露出来。第一个是中英文混排和标点把卡片撑破：模型算文字宽度时经常把 `—`、`→`、`□`、`「」` 这类东亚模糊宽度符号当成普通拉丁字符，按 `0.55em` 去估，实际渲染接近 `0.98em`，整段话末尾几个字直接捅出卡片右边框。第二个是手写或生成的 CSS 类名拼错，比如把类名写成 `class="node-name-name"`，浏览器渲染 SVG 时对匹配不到的 CSS 选择器完全不报错，`text-anchor: middle` 却静默失效；于是原本按卡片中线 `x + width / 2` 定位的文字变成了左对齐起笔，整排模块标题一起偏出右半边甚至撞上边框。第三个是字体 `@import` 陷阱：不少 SVG 在 `<defs><style>` 里挂了 Google Fonts 外链，直接把 SVG 内联进 HTML 看着正常，一旦站点改用 `<img>` 标签加载 SVG 文件，浏览器出于安全隔离会拦截图片内部的外部网络请求，字体瞬间回退成未测算过的本地默认字体，原本刚刚好卡在边界的文本立刻换行撞框。第四个最常见也最难在桌面端预览时发现：一张 `960px` 到 `1440px` 宽的海报放到 `375px` 手机屏上等比缩完，图里原本 `9px` 到 `11px` 的说明文字会缩成 `2.6px` 到 `3.5px` 左右的蚂蚁字，根本没法读。

我在[《让差异停留在配置层：多业务域平台的架构设计》](/writing/2026/08/configuration-driven-multi-domain-platform/)里画过一种“能力屋”结构图：屋顶放设计目标和张力，中间几层按职责排模块，底部放系统不变量。拿 Mermaid 或 D2 画这类图，通用连线能跑通，但屋顶写成一句空洞的 `"System Architecture"` 没人拦着，两侧本来没有内容却硬塞两个空块凑对称也没人管，中英文文章里的两张图改过几轮就会悄悄对不上。为了同时收住能力屋的语义约束和外部 SVG 的视觉缺陷，我写了 [house-diagram](https://github.com/Liyuk/house-diagram)（`v2.0.0`，MIT 开源），并在 GitHub Pages 上挂了一个纯静态的[在线工作台](https://liyuk.github.io/house-diagram/)：一边把声明式的 YAML/JSON 规范确定性地编译为桌面端海报（支持 `1080px` 标准版与 `v2.0.0` `1440px` 高密度大图模式）、`375px` 移动端重排 SVG 和标准 Mermaid `flowchart TB`；另一边拆出一套不启动浏览器的独立 SVG 视觉校验器，拿任何外部 SVG 都能查溢出、查碰撞、查移动端可读性，并把坏掉的 SVG 抢救回可编辑规范。

## 为什么在编译器里手写字宽表，而不是直接起 Chromium

要算准 SVG 里的文字包围盒，最直觉的办法其实是在编译时起一个无头 Chromium，像 `eraser-diagrams` 那样直接调用 DOM 的 `text.getBBox()`。浏览器渲染引擎给出的像素宽度当然最准，但这条路很快会被两个现实条件卡死：一是 CI 和本地 CLI 每次执行都要背一个大约 `300 MB` 的浏览器二进制，二是我想做的 GitHub Pages 在线工作台完全没有服务端，不可能在用户浏览器里再套一层无头浏览器去跑编译。

因此 `house-diagram` 把核心模块（`src/dsl/`、`src/compiler/`、`src/linter/`）写成不调用 Node 内置文件系统或进程 API 的纯 TypeScript，让 Node 24 CLI 和浏览器里的静态工作台运行同一份排版与校验代码。编译器不让作者或模型手算任何 `x`、`y` 坐标，而是先由语义校验器检查屋顶是否重复标题、侧栏是否空置，再按固定顺序把能力屋拆成屋顶、可选左右侧栏（非空才渲染，绝不为了对称补占位块）、若干职责层和底部不变量条；每一层先算卡片内部折行后的高度，再把整层所有卡片拉到同一行高，最后才落成 SVG 节点。

文字宽度的测算全部靠校准过的 Unicode 字宽表完成。这套表在实战里踩过几次很具体的坑，才调到现在的样子：

- **区分窄/宽拉丁字母、全角 CJK 与东亚模糊宽度符号。** 中文全角字符按 `>= 1.02em` 计算，而 `UAX #11` 里划为东亚模糊宽度的 `—`、`→`、`□`、`「」`、`·` 不能按拉丁 `0.55em` 估算，而是统一按 `0.98em` 附近定价，避免混排句子末尾越界。
- **针对 Linux 服务器与无头渲染字体调高粗体和等宽余量。** 早期在 macOS 上看着很稳的卡片，放到 Linux Chromium 下跑截图时出现了溢出，排查后发现是 Linux 常见的 `DejaVu Sans` 粗体字形明显比 macOS `SF Pro` 更宽，同时 `mono` 短名称未命中等宽分支会低估标签宽度。最后我在 `text-metrics.ts` 和 `layout.ts` 里补齐 `mono` 识别并把粗体安全系数统一提到了 `>= 1.14x`。
- **同层符号风格锁定和防孤字换行。** 同一层里有的卡片用 `·` 串短语、旁边卡片用 `•` 列条目时，整张图会显得很乱，所以编译器按整层统一决策符号风格；`wrapParagraphTokens` 还会拦截最后一行只剩一个汉字的孤字换行（`CJK_ORPHAN_LINE`），宁可提前半步折行，也不留一个单字挂在尾行。

在 `v2.0.0` 里，这套排版引擎进一步扩展出面向复杂系统全景图的 **`density: poster`（`1440px` 高密度架构海报）模式**，同时对所有 `v1.x` 的 `standard`（`1080px`，`3–5` 层 × `2–5` 模块）规范保持 100% 向后兼容。开启 `poster` 模式后，单图可承载 `3–8` 个职责层与每层 `2–8` 个模块，并加入了一组面向架构评审的高信息密度原语：屋顶 KPI 徽标带（`roof.metrics`）、分段式左右侧栏（`rail.sections`）、层内子域分组 `groups`（每组 `1–4` 个模块，如把控制面拆成 `商业策略引擎` 与 `风控与合规防线`）、模块语义色调（`info | warn | ok | accent`）、技术标签 `pills`、底对齐指标条 `meta`、带断杆描边避免穿过卡片边框的层间数据流标注（`flowLabel`），以及底部三栏架构支柱（`bottomBar.pillars`），导出的 Mermaid 也会同步生成嵌套 `subgraph G_<id>` 与带标注的跨层流向边。

不依赖无头浏览器做在线编译，不代表放弃真浏览器校验。我把浏览器检查放进了构建和测试流水线：仓库的 `29` 项 `node --test` 单元测试先测通 DSL 解析、海报组结构校验与逆向修复往返；在此之上，`npm run verify:bbox` 会把七套内置架构样例（两套 `1440px` 高密双语海报 `global-commerce-os`、`production-ai-agent-platform`，以及五套标准架构 `multi-domain-commerce`、`ai-gateway`、`comment-101`、`seo-geo-loop`、`incentive-ledger`）的中英文、桌面端和移动端共 `28` 份编译 SVG 扔进无头 Chromium，逐个读取 DOM `text.getBBox()` 复核有没有文字溢出、盒体碰撞、断杆标签穿越卡片、汉字孤行或徽章未垂直居中，同时在 Chromium、WebKit 和 Firefox 里核对 SVG 渲染与工作台交互。

另外两个编译器决定也围绕真实渲染环境收紧。其一是彻底禁掉 `@import` 和远程 `@font-face`：编译器只输出系统字体栈，并同时把 `font-family="..."` 写进节点属性与 `<style>`，让 SVG 在 `<img>` 标签和独立文件预览里表现一致，独立校验器一旦扫到外链字体就直接报 `IMG_EXTERNAL_FONT_IMPORT`。其二是桌面端和 `--mobile` 分开出图，不指望 CSS 响应式容器去挽救一张 `1080px` 或 `1440px` 宽的海报——`11px` 的卡片正文在 `375px` 屏上必然缩到 `2.6px–3.47px`，因此 `lintSvg` 默认按 `effectivePx = fontSize * (375 / viewBoxWidth)` 计算手机有效字号（`< 7px` 报错、`< 9.5px` 警告），而 `compile --mobile` 或 `--responsive` 会把侧栏、子域分组、KPI 徽标与底栏支柱安全重排成 `375px` 竖排视图，确保最小有效字号留在 `10.5px` 以上。

## 拆一份 AI 坏图：23 个错误、11 条规则与抢救回 YAML

仓库里放了一份专门拼合常见 AI 画图缺陷的样例 `examples/broken-ai-sample.svg`。拿 `house-diagram lint` 跑一遍，一次能抓出 **23 个错误和 2 个警告**，覆盖 **11 类规则码**。除了前面提到的外链字体（`IMG_EXTERNAL_FONT_IMPORT`）和类名拼错（`CSS_SELECTOR_TYPO` 连带 `CSS_UNUSED_SELECTOR`），另外几类错误平时单靠人眼扫图很难一次看全：

- **未定义引用与失效样式：** 渐变或裁剪路径引用了不存在的 ID（`UNDEFINED_URL_REF`），导致局部区域透明或整块消失。
- **盒体与文字几何冲突：** 卡片内文字超出边界（`TEXT_OVERFLOW_CARD`）、多行 `<tspan>` 的 `dy` 行距算错导致行与行压叠在一起（`TSPAN_LINE_COLLAPSE`）、相邻矩形边框重叠（`BOX_OVERLAP`），以及跨模块文字互相遮挡（`TEXT_OVERLAP`）。
- **合成后的对比度与手机缩微：** 检验半透明背景与前景色经过 Alpha 合成后的 WCAG 对比度（`LOW_CONTRAST`），再按 `375px` 视口折算有效字号，把 `960×540` 画布里 `9px` 小字在手机上缩成 `3.52px` 的问题标为 `MOBILE_FONT_TOO_SMALL` 与 `MOBILE_FONT_SUBOPTIMAL`。

![house-diagram 缺陷 SVG 对比面板：左侧以红框标出 AI 生成 SVG 的 23 处错误与碰撞，右侧展示编译后的 1440px Global Commerce OS 高密能力屋海报，底部给出修复建议](/images/projects/house-diagram/linter-comparison.webp)

*工作台里的「Broken AI SVG vs Clean」对照视图：如果把 23 条错误全画成高亮框，整张图会被红框糊住看不清字，所以画布默认只标出溢出、碰撞和对比度问题，把移动端小字提示收在下方诊断卡片里按需点击定位。*

发现一份坏掉的 SVG 之后，真去手动改 XML 里的 `x`、`y`、`width` 和 `<tspan>` 坐标往往越改越乱。`house-diagram repair`（工作台里的 **一键转为可编译 House YAML**）走的是另一条路：`extractHouseSpecFromSvg` 会解析外部 SVG 里的 `<rect>` 几何边界，按纵向区间聚类出屋顶、中间层次、左右侧栏和底部横条，再把落在每个矩形内的 `<text>` 与 `<tspan>` 拼回卡片标题和条目，连同类似 `同步→校验—归档与恢复「全链路」` 这种中英文混排加模糊符号的字符串一起抢救出来。遇到屋顶原本写着 `"System Architecture"` 这类空标题的图，提取器会主动插上 `[ADD TENSION]` 占位标记，提醒作者补回真实的设计张力；导出的 `.house.yaml` 随后可直接交给编译器重新排版，输出 `0 error / 0 warning` 的双端 SVG。

七套内置架构样例全部配齐了中英文双语规范，通过 `house-diagram compare` 检查密度模式、层次、子域分组、模块、标签与侧栏 ID 的一对一结构等价性。因为英文换行通常比中文多占行数，编译时两张图允许按各自字宽自然长高，但结构上哪一版多删了一个模块、子域分组或技术标签，校验器在提交前就能拦下来。

![house-diagram 375px 移动端重排预览：生产级 AI Agent 编排平台以 blueprint-slate 主题在手机框中竖排渲染，最小有效字号 10.5px，零错误通过](/images/projects/house-diagram/mobile-preview.webp)

*切换到 `Mobile 375px` 模式时，工作台用 `.phone-bezel` 按 `1.00x` 原比例展示竖排重排图，最小有效字号保持在 `10.5px`，不用拿手指放大就能看清每一层卡片。*

## 放进现有画图工具里看，各自卡在哪里

动手写这个编译器前，我对照过手头最常用来出架构图的几类工具。它们在各自擅长的方向上都很成熟，但在“能力屋语义约束 + 独立 SVG 视觉校验 + 移动端可读”这几条硬约束上，卡住的地方很具体：

| 工具 | 原本顺手的场景 | 在“SVG / CJK 混排 / 移动端可读”上卡在哪里 |
| --- | --- | --- |
| **`bybit-exchange/svg-diagram`** | Agent Skill 配合固定模板坐标画单张 SVG | 没有声明式编译器，仍要模型自己算像素坐标；不做盒体间重叠校验；把多行 `<tspan>` 拼成单行测宽度；东亚模糊宽度符号按拉丁宽度估算（实测低估约 `42%`）；缺少 `375px` 移动端字号门禁 |
| **Mermaid** | 文档内嵌时序图、流程图和状态机 | `flowchart TB` 与 `block-beta` 无法拒绝空屋顶、裁剪空侧栏或对齐等高卡片网格；节点一多字号会整体缩到极小，没有 SVG 像素级碰撞与溢出校验 |
| **D2** | 通用架构图自动布线与 TALA/ELK 排版 | `d2 validate` 只检查语法与通配符，不核对渲染后 SVG 溢出、CJK 字宽或移动端有效字号；浏览器端 WASM 包约 `8 MB`，也没有能力屋不变量语法 |
| **Eraser / `eraser-diagrams`** | 带云厂商图标的协同架构文档与 PNG/HTML 输出 | 云端 SaaS 需要上传提示词或仓库内容；开源渲染器依赖本地 Chromium 测字，不提供可放进静态站或 CI 的轻量独立 SVG 校验器 |

至于 `SVGO` 只做 XML 压缩与路径精简，项目本身明确把布局和语义校验划在范围外；`Excalidraw` 和 `Napkin AI` 适合脑暴草图或演讲配图，但拖拽出来的绝对坐标既不好做 Git diff，也无法在 CI 里跑双语结构一致性检查。

## 接进文档仓库或 AI Agent

如果只是想先看效果，静态工作台 `https://liyuk.github.io/house-diagram/` 打开就能用，全部逻辑都在本地浏览器跑：可以切换七套内置样例（含两套 `1440px` 高密架构海报）、`EN / ZH` 双语对照、`Poster 1440px / Desktop 1080px / Mobile 375px` 视图以及 `Fit Width / Fit Page / 100%` 缩放，也能把任何手头的 SVG 粘进「Standalone SVG Linter」直接看诊断。

要在本地文档仓库（需要 Node `22.18+` 或 Node 24）里跑校验和编译，或者直接接给编程助手当 Skill，用下面这组命令就行：

```bash
# 全局安装，或直接使用 npx house-diagram
npm install -g house-diagram

# 生成一份内置能力屋规范模板（含 1440px 高密海报样例）并做严格语义校验
house-diagram init architecture.house.yaml --example global-commerce-os
house-diagram check architecture.house.yaml --strict

# 同时编译桌面海报（1080px 标准版或 1440px 高密版）、375px 移动端重排图、Mermaid 源码并执行自检
house-diagram compile architecture.house.yaml \
  -o out/architecture.svg \
  --responsive \
  --mermaid out/architecture.mmd \
  --lint \
  --strict

# 检测任意外部 SVG（AI 生成或手写），输出 JSON 修复建议
house-diagram lint examples/broken-ai-sample.svg --json

# 把缺陷 SVG 抢救为可编辑 House YAML 并重新编译成 0 错误 SVG
house-diagram repair examples/broken-ai-sample.svg \
  -o out/repaired.house.yaml \
  --compile out/repaired.svg \
  --responsive \
  --json

# 校验中英文双语规范结构是否严格对齐
house-diagram compare examples/global-commerce-os.zh.house.yaml examples/global-commerce-os.house.yaml

# 作为 Agent Skill 安装到 Claude Code / Cursor / Codex 等工具
npx skills add Liyuk/house-diagram
```

接进 AI Agent 之后，写作或改架构文档时不需要让模型凭空凑坐标，只要让它写 `.house.yaml` 再过一遍 `compile --lint --strict`，或者在它吐出裸 SVG 后强行过一道 `lint` 与 `repair`。网页发布时，把 `--responsive` 产出的桌面端与移动端 SVG 用 `<picture>` 标签配合 `<source media="(max-width: 640px)">` 挂进文章，就能在桌面端看全景架构、在手机端看竖排大字。

这套方案为了在终端和静态页面里保持轻量、不挂浏览器二进制，也留出了明确的技术边界和禁用场景：

- 内置纯 TypeScript XML/CSS 解析器只覆盖标准 `<svg>`、`<rect>`、`<circle>`、`<ellipse>`、`<line>`、`<path>`、`<text>`、`<tspan>`、`<g transform>`、`<defs>`、`<clipPath>` 以及类、ID、后代选择器，不展开 `<use>` 影子 DOM，也不解析 `:nth-child` 或 `<textPath>` 曲线文字。
- 字宽测算靠校准后的 Unicode 宽表，不直接通过 HarfBuzz 读取具体字体文件；如果外部 SVG 用了特别宽的非标准艺术字或展示字体，估算结果仍可能和真实渲染有偏差。
- 单独拿编译出来的 `1080px` 或 `1440px` 桌面海报去跑默认 `lint`，依然会因为 `375px` 屏上小字缩至 `2.6px–3.47px` 而触发移动端告警——这是刻意设下的门禁，提醒出版时用 `<picture>` 配上 `--mobile` 版本，或者显式传入 `--viewport desktop`。
- **不适合时序图、调用链、状态机和手绘白板：** 能力屋天生把因果时序压扁成职责层级，拿它硬塞执行顺序只会越画越糊；需要时序图或状态机老实用 **Mermaid**、**D2** 或 **PlantUML**，需要从代码同步活拓扑用 **LikeC4** 或 **Structurizr**，需要手绘白板和草图直接用 **Excalidraw**。如果文章本身并没有在论证结构边界，只用文字写清楚就好，没必要硬补一张架构图。
