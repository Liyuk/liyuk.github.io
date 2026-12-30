---
title: DiagramAtlas：模型早就会画图了，缺的是对的决策框架
seoTitle: DiagramAtlas 开源 SVG 架构图谱 Skill
description: 146 张按场景与角色视角精编的纯矢量 SVG 骨架、6 套正交 Design System、Zero-MCP Agent Skill 与 Live Sync 自动更新流水线，教 Agent 在不同场合选对结构逻辑，并无痛导入飞书/Lark 文档画板及其他画板 MCP。
primaryQuery: AI 架构图 SVG 模板
searchIntent: project
relatedQueries:
  - Claude Code 绘图 skill
  - diagram-design 对比
  - 飞书白板兼容 SVG 模板
  - 论文架构图 SVG 配色
createdAt: 2026-12-29
publishedAt: 2026-12-29
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/diagram-atlas
hero:
  src: /images/projects/diagram-atlas/hero.webp
  alt: DiagramAtlas 在线工作台首页截图，展示“The model can draw. It was missing the right framework.”主标题、全局搜索框、五个高频场景快捷入口与一键安装命令按钮
  caption: DiagramAtlas 在线框架目录：负责按场景与角色挑骨架、预览风格和拿指令，实际画图与交付交给你的编码 Agent。
draft: false
tags: [ai, architecture, coding-agent, documentation, open-source, workflow]
translationKey: 2026/12/diagram-atlas
---

现阶段 AI 的出图能力其实已经很强了。你给大模型一段需求描述，它已经能画出挺像样的图，不一定需要因为改个细节就整张重抽。真正卡住人的，往往是前面那一步和后面那一步：面对一份 PRD、一段复杂架构、一季度经营数据或一篇论文方法，很多人自己都说不清**到底该用什么结构框架去表达、该从谁的视角拆解**；就算这次画出来了，半年后代码和业务改了三十轮，文档里的图也早就没人敢信。

[DiagramAtlas](https://github.com/Liyuk/diagram-atlas)（MIT 协议）做的就是这两件事。它是一个围绕 **Agent Skill** 构建的开源图谱工程，在线站点 [liyuk.github.io/diagram-atlas](https://liyuk.github.io/diagram-atlas/) 只是帮你**按场景与角色挑选框架、预览 6 套风格和拿指令的视觉目录**；真正填内容、画图、校验、落盘或调飞书白板 / MCP 的活，交给你的编码 Agent 来干。

## 怎么用起来

装进你正在用的编码 Agent，首选通用的 Skills CLI：

```bash
# 最快接入（Claude Code / Codex / Cursor / Antigravity 通用）
npx skills add Liyuk/diagram-atlas

# 需要本地全量 146 张骨架与 Live Sync 流水线时使用
curl -fsSL https://raw.githubusercontent.com/Liyuk/diagram-atlas/main/install.sh | bash
```

装好之后，在任意业务仓库的对话框里直接说需求就行。下面是一次典型的调用和执行回执：

```text
> /diagram-atlas Read docs/arch.md and prep diagrams for our CTO review
  picks perspective: CTO / RFC · matches #046 C4 + #196 Attack Tree
  applies Design System: Apple Bento · redacts secrets · QA 0 warnings
  wrote arch.svg (Feishu Whiteboard native-editable) · hash synced
```

在 Codex 里把斜杠换成 `$diagram-atlas`；在 Cursor 或 Antigravity 里直接提到 `diagram-atlas`（`~/.diagram-atlas/skills/diagram-atlas/SKILL.md`）即可。

具体交付时有三条常见路径：

1. **交给 Agent 按视角成套出图**：先在 [在线目录](https://liyuk.github.io/diagram-atlas/) 按 `5 Domain × 4 Structure × 7 Style` 或 8 种角色视角（CTO、CEO、PM、AI 工程师、SRE、GTM、管理者、研究者）挑好参考骨架，预览 6 套正交 Design System（默认商务蓝、Anthropic 暖沙、Apple Bento、Academic Okabe-Ito、Editorial 社论、Sketch 手绘），再把生成的 `/diagram-atlas` 指令交给 Agent 填入你的真实文档内容。
2. **无痛导入飞书/Lark 文档画板及其他画板 MCP**：导出时默认按飞书白板兼容规则过滤禁用标签与 `opacity`，并统一使用 `<polygon>` 箭头，生成的纯净 SVG 不仅能直接拖进飞书/Lark 文档原生画板双击改字、挪框和评论，也能通过内置 `pipeline/run_pipeline.py` 的 `--sink feishu-whiteboard`（依赖本机 `lark-cli`）原地增量推送，或用 `--sink cmd` 无痛桥接其他画板 MCP / CLI 工具。
3. **用 Live Sync 让图跟着文档自动更新**：下面的流水线自带零外部依赖的 Python 3 实现，抽取结构前会自动遮蔽邮箱、手机号、云密钥与常见 Token，并通过 `source_hash` 幂等跳过未变更的真源。

```mermaid
flowchart LR
  A["Markdown / CSV / JSON / Repo"] --> B["Redact secrets & build DiagramIR"]
  B --> C["source_hash diff check"]
  C --> D["SVG skeleton + Design System"]
  D --> E["svg_qa_check gate"]
  E --> F["SVG file / Feishu Whiteboard / CLI sink"]
```

```bash
# 单次生成 / 本地保存即重绘 / 导出 crontab（也可直接启用仓库自带的 .github/workflows/diagram-live-sync.yml）
python3 ~/.diagram-atlas/pipeline/run_pipeline.py --input docs/arch.md --mode once --theme apple --sink svg-file --out /tmp/da_demo
python3 ~/.diagram-atlas/pipeline/run_pipeline.py --input docs/arch.md --mode watch --sink svg-file --out /tmp/da_demo
python3 ~/.diagram-atlas/pipeline/run_pipeline.py --input docs/arch.md --mode schedule --emit-cron
```

下面两张是仓库里的纯矢量样本，分别是参考 Anthropic 视觉配方的大模型 Agent 模式图（`#230`）和采用 Okabe-Ito 色盲友好配色的论文方法总览图（`#206`）：

![DiagramAtlas #230 Anthropic 视觉范式纯 SVG 样本，采用暖沙白底与陶土橙强调色展示 Agent 控制流模式](/images/projects/diagram-atlas/anthropic-agent-patterns.svg)
*#230 Anthropic 视觉范式纯 SVG 样本：暖沙白底 `#FAF7F2` + `#C96442` 强调色。*

![DiagramAtlas #206 学术论文 Method Overview 纯 SVG 样本，采用 Okabe-Ito 色盲友好配色与纯白底](/images/projects/diagram-atlas/paper-method-overview.svg)
*#206 学术论文 Method Overview 纯 SVG 样本：Okabe-Ito 色盲友好配色，可直接导入 Overleaf。*

## 在生态里的位置：和同类工具怎么选

2025–2026 年围绕 AI 绘图和 Agent Skill 已经长出了好几类很成熟的工具。下面用两个**中性维度**画了一张选型图——横轴是「结构化 / 模板或代码驱动 ↔ 自由画布 / 实时拖拽」，纵轴是「研发内部 / 代码耦合 ↔ 跨角色汇报 / 外部出版」。每个象限都是合理的选择，按你手上的任务直接挑就行：

![AI 绘图生态中性四象限选型图：横轴为结构化/模板或代码驱动对比自由画布，纵轴为研发内部/代码耦合对比跨角色汇报/外部出版，展示 DiagramAtlas 与 diagram-design、PaperBanana、LikeC4、Mermaid、Eraser、visual-explainer、next-ai-draw-io、Excalidraw MCP、Napkin AI 等工具的分工](/images/projects/diagram-atlas/ecosystem-positioning.svg)
*AI 绘图生态中性四象限选型图：按「约束方式 × 主要读者」划分，每个象限都对应一类真实工作流。*

把几个最常被放在一起比较的工具拉成一张客观对照表，各自的长板和取舍一目了然：

| 工具 | 接入形态 | 基础图元 / 审美 | 场景与角色成品框架 | 画布双向编辑 | 防过期 / Live Sync | 最突出的长板 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`diagram-design`** | Agent Skill | **强（54 型 + 编辑部审美）** | 以基础图元为主 | 产出独立 HTML | 无 | **URL 品牌吸色、导入 draw.io / Excalidraw 重绘** |
| **`next-ai-draw-io` / Excalidraw MCP** | MCP Server | 通用工程 / 手绘 | 无 | **强（画布实时双向改）** | 手动 | **人机在同一画布上来回微调** |
| **`LikeC4` / `IcePanel`** | DSL / SaaS (+MCP) | C4 规范 | **深（仅软件 C4）** | 模型驱动多视图 | **强（单一真源）** | **大型微服务架构治理** |
| **`PaperBanana`** | 多 Agent 流水线 | 学术风格 | **深（仅论文）** | 多轮 Critic 生成 | 无 | **顶会论文自动配图** |
| **`DiagramAtlas`** | Zero-MCP Skill（可选 MCP/CLI） | 覆盖高频基础型 + 6 套正交风格 | **强（146 套跨角色/场合框架）** | 导出纯净 SVG 进飞书白板/Figma 接力 | **轻量（`source_hash` + `watch`/CI）** | **多视角框架库 + 飞书原生白板兼容 + 轻量 Live Sync** |

最常被拿来比较的三类参照物是：

- **`cathrynlavery/diagram-design`（[diagramdesign.dev](https://diagramdesign.dev/)）与 `visual-explainer`**：它们都是非常出色的 Agent Skill。`diagram-design` 定义了 54 种通用基础图元、克制的编辑部极简审美，还能抓取网页 URL 自动匹配品牌色、导入 draw.io / Mermaid / Excalidraw 重绘，产出独立 `.html` 文件——如果你**已经想清楚要画哪一种基础图，只想让 Agent 画得像设计师**，它很合适。DiagramAtlas 的重点在更上一层：**围绕高管汇报、架构评审、故障复盘、商业分析和学术论文沉淀了 146 个成品框架与结构逻辑**，并把结果接进飞书白板、MCP 与 Live Sync 自动更新流，而不是停在静态 HTML。
- **`next-ai-draw-io` 与 Excalidraw MCP**：两者都强在通过 MCP 操控单一画布做多轮交互式修改（`draw.io` 云图标或手绘白板）。DiagramAtlas 选择默认 **Zero-MCP 纯文件 Skill**——因为现代编码 Agent 本身就能读写文件和跑脚本，少一层常驻进程与端口维护；需要对接外部 MCP 时再通过 `--sink cmd` 或可选的 `mcp_server.py` 接入，视觉密度也更偏向汇报、RFC 和论文而非手绘草图。
- **`LikeC4` / `IcePanel` 与 `PaperBanana`**：它们在各自垂类里挖得很深——LikeC4 用 DSL 做 C4 软件架构建模，PaperBanana 用多 Agent 专门生成学术配图。DiagramAtlas 不和它们比单一领域的建模深度，而是用一套轻量化结构同时覆盖软件架构、商业决策与 24 张全学科论文范式。

## 目前的状态与适用配合

仓库目前包含 `146` 张 S+A 精编纯 SVG（`99` 张 S-Tier 核心骨架 + `47` 张 A-Tier 高频变体，含 `24` 张 Okabe-Ito 顶会论文配图与 `5` 张大厂实验室视觉范式），以及 `88` 张归档源码供本地检索。

它专注在“把复杂信息落成标准化决策框架与可编辑 SVG”这一步，和现有工具是配合关系而非替代：多人自由拖拽协作交给 Figma、Excalidraw 或飞书原生白板，原始数据统计绘图交给 ECharts 或 Matplotlib，网页品牌吸色和旧图重绘则可以配合 `diagram-design`。

模板默认文案为英文，方便在开源文档和学术论文里开箱即用，需要中文图时直接让你的 Agent 在生成阶段填入即可；把导出的纯净 SVG 拖进飞书白板零依赖，启用命令行 `--sink feishu-whiteboard` 自动同步时，本机提前装好并登录 `lark-cli` 就能跑通。

项目采用 MIT 协议，源码在 [Liyuk/diagram-atlas](https://github.com/Liyuk/diagram-atlas)，在线框架目录在 [liyuk.github.io/diagram-atlas](https://liyuk.github.io/diagram-atlas/)。
