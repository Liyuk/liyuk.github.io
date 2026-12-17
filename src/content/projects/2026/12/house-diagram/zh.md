---
title: "house-diagram：目标驱动的能力屋架构图编译器与独立 SVG 校验器"
seoTitle: "house-diagram：能力屋架构图编译与 SVG 视觉校验"
description: "把能力屋 YAML 规范确定性地编译为不依赖外链字体的桌面端与 375px 移动端 SVG 及 Mermaid 源码，并附带零浏览器依赖的独立 SVG 视觉校验器，拦截文字溢出、中英文混排错位、盒体碰撞与移动端缩微问题。"
primaryQuery: "能力屋架构图 SVG 校验"
searchIntent: project
relatedQueries: ["SVG 文字溢出检查工具", "中英文架构图排版", "375px 移动端 SVG 自适应", "AI 生成 SVG 自动修复"]
createdAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/house-diagram
hero:
  src: /images/projects/house-diagram/hero.webp
  alt: "house-diagram 浏览器分栏工作台，左侧编辑多业务域商业平台 YAML 规范，右侧实时编译出 1080px 桌面端能力屋 SVG 并显示 0 错误通过状态"
  caption: "house-diagram 在线工作台（v1.3.0）：左侧写声明式规范，右侧实时编译桌面端能力屋 SVG 并运行双语结构与几何校验。"
draft: true
tags: [open-source, typescript, systems-design, developer-experience, ai]
translationKey: 2026/12/house-diagram
---

写技术文档和架构文章时，画图工具总在两头掉链子。我在[《让差异停留在配置层：多业务域平台的架构设计》](/writing/2026/08/configuration-driven-multi-domain-platform/)里用过一种“能力屋”画法：屋顶写设计目标和张力，中间分层放能力与分类，底部写架构不变量。拿 Mermaid 或 D2 来画，通用连线没问题，但屋顶写成了“System Architecture”这种空标题没人拦着，空侧栏为了对称硬塞占位块也没人管，中英文两套图的结构时间一长还会悄悄对不上。反过来，如果改用自己手写或让大模型直接吐 SVG 海报，上线后常常会冒出另一堆肉眼不易察觉的毛病：中英文混排加上 `—`、`→`、`□`、`「」` 这类字符把卡片撑破，CSS 类名少敲或敲错成 `class="node-name-name"` 导致居中静默失效，`<style>` 里的 Google Fonts `@import` 一放进 `<img>` 标签就被浏览器拦截，还有 `960px` 宽的桌面海报在 `375px` 手机屏上直接缩成 `3.5px` 的蚂蚁字。

为了把这两件事一次收住，我写了 [house-diagram](https://github.com/Liyuk/house-diagram)（`v1.3.0`，MIT 开源），把[在线零服务端工作台](https://liyuk.github.io/house-diagram/)也一并放到了静态页面上。它一边把声明式的能力屋 YAML/JSON 确定性地编译成自包含桌面海报、`375px` 移动端重排 SVG 和标准 Mermaid `flowchart TB`；另一边提供一个不依赖浏览器的独立 SVG 视觉校验器，拿任何外部 SVG 都能直接查溢出、查碰撞、查移动端可读性，并一键抢救回可编辑的规范文件。

## 架构与设计取舍

整套实现把语义校验、确定性盒体排版、双端编译和几何审计拆开，核心代码（`src/dsl/`、`src/compiler/`、`src/linter/`）零 Node 内置模块依赖，因此 CLI（Node 24）和浏览器里的静态工作台跑的是同一套逻辑：

```mermaid
flowchart TB
  SPEC["YAML / JSON House Spec"] --> VAL["Semantic Validator & Parity Check"]
  VAL --> LAYOUT["CJK + Ambiguous-Width Layout Engine"]
  LAYOUT --> SVG_D["Desktop Poster SVG (1080px, img-safe)"]
  LAYOUT --> SVG_M["Mobile Reflow SVG (375px, >=10.5px)"]
  VAL --> MMD["Canonical Mermaid flowchart TB"]
  EXT_SVG["Any External or Hand-Edited SVG"] --> LINT["Standalone Visual SVG Linter"]
  EXT_SVG --> REPAIR["extractHouseSpecFromSvg / CLI repair"]
  REPAIR --> SPEC
  SVG_D --> LINT
  SVG_M --> LINT
  SPEC -.-> LINT
  LINT --> REPORT["JSON Diagnostics + Repair Hints"]
```

有三个地方当时完全可以走更常见的路线，最后之所以没这么选，是因为对应的约束卡得很死：

**用纯 TypeScript 字宽表，而不是起无头浏览器量 `getBBox()`。** 像 `eraser-diagrams` 那样用 Chromium 量字体确实准，代价是 CI 里要背一个约 `300 MB` 的浏览器二进制，而且完全没法跑在纯静态的 GitHub Pages 工作台里。`house-diagram` 改为自己维护分字符宽表：区分窄/宽拉丁字母、全角 CJK（`>= 1.02em`），以及按东亚模糊宽度（`UAX #11`）把 `—`、`→`、`□`、`「」`、`·` 定在 `0.98em` 附近，而不是按拉丁字符 `0.55em` 估算。在 Linux Chromium 上实际看截图时发现 `DejaVu Sans` 粗体比 macOS `SF Pro` 更宽，于是在 `text-metrics.ts` 与 `layout.ts` 里把粗体安全系数调高到 `>= 1.14x`，同时按整层统一决定用 `·` 紧凑短语还是 `•` 项目符号，防止同一层相邻卡片风格打架，并在 `wrapParagraphTokens` 里挡掉最后一行只剩一个汉字的孤字（`CJK_ORPHAN_LINE`）。

**用自包含系统字体栈和内联属性，彻底禁掉 `@import` 外链字体。** 很多 SVG 生成器习惯在 `<defs><style>` 里塞 Google Fonts 的 `@import`。这种写法把 SVG 直接内联进 HTML 时看着没问题，一旦站点改成 `<img>` 标签引用 SVG，浏览器出于安全隔离会拦截图片里的外部网络请求，字体瞬间回退到未测算的本地默认字体。`house-diagram` 编译出的 SVG 不带任何外链，节点同时写出内联 `font-family="..."` 属性和样式表定义；独立校验器里一旦扫到 `@import` 或远程 `@font-face`，直接按 `IMG_EXTERNAL_FONT_IMPORT` 报错。

**桌面端与 `--mobile` 分开出图，不靠 CSS 硬缩一张宽图。** 四栏 `1080px` 宽的架构海报在 `375px` 手机屏上无论怎么调响应式容器，`11px` 的卡片字号都会被缩到 `3.47px` 左右，人眼根本没法看。`lintSvg` 默认按 `effectivePx = fontSize * (375 / viewBoxWidth)` 计算移动端有效字号（`< 7px` 报错、`< 9.5px` 警告），同时 `compile --mobile` 或 `--responsive` 会生成独立的 `375px` 垂直重排版本，把左右侧栏折叠成上下带状区、模块竖排堆叠，把最小有效字号保在 `10.5px` 以上。

## 校验、一键修复与移动端重排

拿一份拼合了常见 AI 画图缺陷的样例 `examples/broken-ai-sample.svg` 跑 `house-diagram lint`，一次就能抓出 **23 个错误和 2 个警告**，覆盖 **11 类规则码**：外链字体（`IMG_EXTERNAL_FONT_IMPORT`）、未定义渐变或裁剪引用（`UNDEFINED_URL_REF`）、CSS 选择器拼写错误（`CSS_SELECTOR_TYPO`）与冗余规则（`CSS_UNUSED_SELECTOR`）、卡片文字溢出（`TEXT_OVERFLOW_CARD`）、多行 `<tspan>` 行高坍缩（`TSPAN_LINE_COLLAPSE`）、盒体碰撞（`BOX_OVERLAP`）、文字重叠（`TEXT_OVERLAP`）、Alpha 合成后 WCAG 对比度不足（`LOW_CONTRAST`），以及 `960×540` 画布里 `9px` 注解在手机上缩成 `3.52px` 的可读性告警（`MOBILE_FONT_TOO_SMALL`、`MOBILE_FONT_SUBOPTIMAL`）。

![house-diagram 缺陷 SVG 对比面板：左侧以红框标出 AI 生成 SVG 的 23 处错误与碰撞，右侧展示编译后的洁净能力屋 SVG，底部给出 IMG_EXTERNAL_FONT_IMPORT 修复建议](/images/projects/house-diagram/linter-comparison.webp)

*工作台的「Broken AI SVG vs Clean」对照视图：画布默认只保留溢出、碰撞和对比度高亮框，移动端小字提示收在下方点击定位，避免满屏红框盖住文字本身。*

如果不想对着一份烂掉的 SVG 逐行修坐标，直接跑 `house-diagram repair`（或点工作台里的 **一键转为可编译 House YAML**）：`extractHouseSpecFromSvg` 会解析原有 `<rect>`、`<text>`、`<tspan>`、字号和侧栏，抢救出标题、副标题、中英文混排字符串（例如 `同步→校验—归档与恢复「全链路」`）、卡片分组和底部不变量。遇到原本写着 `"System Architecture"` 这类空屋顶时，它会打上 `[ADD TENSION]` 提醒作者补上真实的设计张力，并生成一份通过严格校验、编译出来 `0 error / 0 warning` 的 `.house.yaml`。

五套内置架构样例（`multi-domain-commerce`、`ai-gateway`、`comment-101`、`seo-geo-loop`、`incentive-ledger`）都配齐了中英文双语规范，通过 `house-diagram compare` 检查层次、模块与侧栏 ID 的一对一等价性。当前仓库的 **25 项** `node --test` 单元测试全部通过；在此之上，`npm run verify:bbox` 会在真正的无头 Chromium 里打开这 5 套样例的中英文、桌面与移动端共 **20 份**编译 SVG，用 DOM `text.getBBox()` 复核零文字溢出、零盒体与线条碰撞、零汉字孤行、同层图标样式一致以及徽章垂直居中，并在 Chromium、WebKit 和 Firefox 下验证静态工作台页面与 `<img src="data:image/svg+xml...">` 渲染一致。

![house-diagram 375px 移动端重排预览：AI 网关与配额路由以 blueprint-slate 主题在手机框中竖排渲染，最小有效字号 10.5px，零错误通过](/images/projects/house-diagram/mobile-preview.webp)

*切换到 `Mobile 375px` 模式后，独立 `.phone-bezel` 容器按 `1.00x` 原比例展示重排结果，最小有效字号为 `10.5px`。*

## 怎么上手用

最快体验是直接打开静态演示工作台 `https://liyuk.github.io/house-diagram/`：不连任何后端，30 秒内就能在浏览器里切换 5 套架构样例、中英文界面（`EN / ZH`）、`Desktop 1080px / Mobile 375px` 视图、`Fit Width / Fit Page / 100%` 缩放，或者把任意手头的 SVG 粘进「Standalone SVG Linter」直接出诊断。

本地集成 CLI（需要 Node `22.18+` 或 Node 24）和 AI 编程助手 Skill 可以按下面这组命令跑通：

```bash
# 全局安装，或直接使用 npx house-diagram
npm install -g house-diagram

# 生成一份内置能力屋规范模板并做严格语义校验
house-diagram init architecture.house.yaml --example ai-gateway
house-diagram check architecture.house.yaml --strict

# 同时编译 1080px 桌面海报、375px 移动端重排图、Mermaid 源码并执行自检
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
house-diagram compare examples/ai-gateway.zh.house.yaml examples/ai-gateway.house.yaml

# 作为 Agent Skill 安装到 Claude Code / Cursor / Codex 等工具
npx skills add Liyuk/house-diagram
```

## 与同类工具的对比

做这个工具前先对照过几类常见画图与校验工具，各自解决的问题和卡住我的约束很不一样：

| 工具 | 原本更适合的场景 | 在“能力屋 + 独立 SVG 校验”里卡在哪里 |
| --- | --- | --- |
| **`bybit-exchange/svg-diagram`** | 用 Agent Skill 手工定位坐标画单张 SVG | 没有声明式编译器，仍需模型手算像素坐标；未检查盒体间重叠；把多行 `<tspan>` 拼成单行算宽度；东亚模糊宽度符号按拉丁宽度估算（实测低估约 `42%`）；缺少 `375px` 移动端字号门禁 |
| **Mermaid** | 文档里的时序图、流程图、状态机 | `flowchart TB` / `block-beta` 无法约束屋顶是否重复标题、是否省略空侧栏或对齐等高模块卡片；复杂图容易缩成极小字号，没有 SVG 像素级校验 |
| **D2** | 通用架构图自动布线与 TALA/ELK 排版 | `d2 validate` 只查语法和通配符，不检查渲染后 SVG 溢出、CJK 字符宽度或移动端有效字号；浏览器 WASM 包约 `8 MB`，且没有能力屋不变量语法 |
| **LikeC4** | 基于代码或模型的 C4 多层级下钻视图 | 围绕 C4 元素和调用关系设计，依赖 Vite/React 运行时，而不是单篇文章里的静态海报与独立 SVG Linter |
| **Eraser / `eraser-diagrams`** | 带云厂商图标的协同架构文档与 PNG/HTML 渲染 | 云端 SaaS 需上传提示词或仓库；开源渲染器依赖本地 Chromium 测字，不输出可移植的轻量独立 SVG 校验器 |

像 `SVGO` 只做 XML 与路径压缩，社区明确将布局和语义检查排除在范围外；`Excalidraw` 和 `Napkin AI` 适合头脑风暴或幻灯片草图，但手工拖拽位置很难进 Git diff，也无法校验双语结构一致性。

## 适用边界与已知局限

`house-diagram` 目前处于 `v1.3.0`（MIT），定位很窄，也有几条明确由“零浏览器依赖”带来的技术边界：

- 内置纯 TypeScript XML/CSS 解析器覆盖标准 `<svg>`、`<rect>`、`<circle>`、`<ellipse>`、`<line>`、`<path>`、`<text>`、`<tspan>`、`<g transform>`、`<defs>`、`<clipPath>` 与类/ID/后代选择器，不展开 `<use>` 影子 DOM，也不解析 `:nth-child` 或 `<textPath>` 曲线文字。
- 字宽测算依赖校准过的 Unicode 宽表，而不是调用 HarfBuzz 直接读取具体字体文件；如果外部 SVG 用了特别宽的非标准展示字体，估算值和实际渲染仍可能有轻微偏差。
- 单独拿编译出的 `1080px` 桌面海报去跑默认 `lint`，依然会因为 `375px` 屏幕下小字约 `3.47px` 而触发移动端告警；这是有意设的门禁，提醒作者用 `<picture>` 搭配 `--mobile` 版本发布，或者显式传入 `--viewport desktop`。

什么时候不该用它同样很清楚：

- **需要时序图、调用依赖图、决策树或状态机：** 用 **Mermaid**、**D2** 或 **PlantUML**。能力屋把因果时序压扁成职责层级，硬塞执行顺序只会越画越糊。
- **需要从代码或 Terraform 同步活的 C4 与云拓扑：** 用 **LikeC4**、**Structurizr**、**Diagrams** 或 **Eraser**。
- **需要手绘白板或非技术配图：** 用 **Excalidraw**、**Whimsical** 或 **Napkin AI**。
- **需要挂接 CMDB 的 `40+` 项企业架构全景图，或者本身没有结构边界论证的随笔：** 前者用专业 EA 工具，后者只写文字就够了，没必要为了显得规范硬插一张图。
