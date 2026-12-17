---
title: "resume-prism：不打总分也不代写，按五类审阅视角和三层追问自检简历"
seoTitle: "resume-prism：零上传五视角简历诊断与追问校准"
description: "基于十年三四千份简历审阅经验做的零上传开源诊断台：本地解析 PDF/Markdown/JSON 简历，按 HR 与四类面试官五束视角拆解，拦住无分母百分比与 AI 套话，生成三层追问并直连 Interview Compass。"
primaryQuery: "本地简历诊断与面试追问校准工具"
searchIntent: project
relatedQueries: ["AI 改简历为什么面试容易露馅", "HR 和四类面试官看简历的区别", "零上传浏览器本地 PDF 简历检查", "resume-prism 与 interview-compass 区别"]
createdAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/resume-prism
hero:
  src: /images/projects/resume-prism/hero.webp
  alt: "resume-prism 浏览器本地工作台，左侧支持拖入 PDF、MD、TXT 或 JSON 简历，右侧按 HR 初筛与四类面试官五束视角并列展示校准线索"
  caption: "五束审阅光谱工作台（v1.2.0）。全部解析与规则扫描均在浏览器本地执行，不给 0–100 总分，也不提供一键 AI 代写。"
draft: true
tags: [interview, hiring, career-development, campus-recruitment, engineering-management, open-source, typescript, judgment]
translationKey: 2026/12/resume-prism
---

写完[《简历怎么改：看过三四千份简历后，从 HR 到面试官都在看什么》](/consulting/2026/12/how-to-revise-your-resume/)之后，我注意到一个比“不会写”更常见的卡点：很多人手里已经拿着一份被 AI 润色得非常工整的简历，满篇都是“主导从 0 到 1 架构”“赋能团队效率提升 50%”，丢进常见简历打分网站也能拿到高分；结果真坐进面试间，对方顺着其中一句“负责开发 Web 视频播放器”连问两句编解码、多开内存控制或垃圾回收机制，自己当场就接不住了。

先把它和站里另一个项目 [Interview Compass](/projects/2026/10/interview-compass/) 的分工划清楚：**Interview Compass 管的是进到面试与晋升评审之后的“下游对齐”**——先看清岗位要解决什么问题，再按题目意图和 1–4 档证据标准组织口头回答与晋升述职材料；而 [`resume-prism`](https://github.com/Liyuk/resume-prism)（`v1.2.0`，MIT 协议）则是**投递或述职前 15 分钟的“上游红笔体检台”**——一个 100% 在浏览器本地运行的零上传诊断工具，支持直接拖入 `.pdf`、`.md`、`.txt` 或 `.json`（JSON Resume）草稿，不给模糊的 0–100 综合分，也坚决不替人代写改稿，只把一份简历拆给 HR、直接招聘主管和三类面试官分别审视，把脆弱表达在出门前提前拆实，再把留下的真经历直接桥接进 Interview Compass 继续演练。

## 为什么把简历拆成五束光谱，而不是算一个总分

通用改简历工具容易帮倒忙，原因在于两边都在把收件人想象成一个模糊的“招聘方”。而在真实招聘里，一份简历至少要过五类完全不同的审阅者：HR 初筛官、基础面面试官、交叉验证面试官、直接招聘主管（Direct HM）和跨级领导（Skip-Level）。同一句“负责组件开发、性能提升 50%”，在 HR 关键词初筛眼里看着很工整，到了交叉验证面试官眼里却因为缺个人切片和原始基线直接亮红灯。如果用一个 0–100 综合分把相反的信号平均掉，不仅丢失了具体动作提示，还会诱导人继续往简历里硬塞数字。

```mermaid
flowchart LR
    Input["Local PDF (pdfjs-dist) / MD / TXT / JSON + JD"] --> PdfHelper["(y, x) Reading-Order & Bullet Reconstruction"]
    PdfHelper --> Parser["Deterministic Parser & Metric Tokenizer"]
    Parser --> Scanner["Anti-AI-Bloat, Attribution & Ceiling Scanner"]
    Scanner --> Triage["Keep / Narrow / Cut Triage"]
    Parser --> Lenses["Five Reader Spectra (Zero Composite Score)"]
    Scanner --> Lenses
    Triage --> Probes["3-Tier Cascading Probes (L1 -> L2 -> L3)"]
    Probes --> Inline["Red-Pen Bullet Drill & Live Inline Revision"]
    Inline --> Exports["revised-resume.md + interview-defense-cheatsheet.md"]
    Scanner --> Bridge["Interview Compass Bridge (Domains A-H)"]
    Bridge --> Packet["Sanitized 1v1 Diagnostic Packet"]
```

整套纯 TypeScript 引擎按四块协同工作：

**1. 浏览器本地 PDF 坐标还原与分阶段“五束光谱”（`src/pdf.ts`、`src/engine/lenses.ts`）。** 本地拖入 PDF 时，由仓库内静态自托管的 `pdfjs-dist`（`docs/vendor/pdfjs/`，无外部 CDN）按 `(y, x)` 坐标还原阅读顺序、章节标题和折行要点。引擎要求先选定目标阶段（`Intern`、`Campus / New Grad`、`Mid-Senior IC`、`Engineering Manager`），以及两个在咨询中反复遇到的开关——**非连续/被动转岗经历**（检查是否客观交代了业务关停或平调，而不是硬拗虚假向上曲线）和**圈内爱好跨界**（注入商业模式、人的协作、KPI 考核与热爱边界四问）。同样写技术栈名词，校招保留准确底层机制能帮助确认基本盘，到了中高级或管理岗如果通篇还是“接口联调、写 SQL 慢查询”，就会被直接标成阶段错位。

**2. 反 AI 套话、归因膨胀与“20%–30% 改写上限”扫描（`src/engine/scanner.ts`）。** 规则库专门拦五类最容易在面试现场露馅的写法：**归因膨胀**（把团队或公司级结果写成个人“从 0 到 1 主导”却不交代人数与个人切片）、**无分母百分比**（写“提升 50% / 3 倍”却没有原基线、样本窗口或反指标护栏；没法拿到业务数据时，规则会提示落回可复现或稳定性基线，绝不怂恿现编数字）、**执行流水账**、**AI 空话套话**，以及提醒**改简历只能释放约 20% 到 30% 的表达空间**（`ai-veneer-ceiling`）。每条经历随后按 `Keep / Narrow / Cut` 分诊，优先保住能证明判断的 Top 3 亮点。

**3. “视频播放器测试”三层追问树与就地改实（`src/engine/probes.ts`、`src/workbench.ts`）。** 针对筛选出的高风险或核心经历，按领域机制包生成逐层加深的口头演练问题：`L1 个人归属与基线（交叉面） -> L2 约束条件与放弃的方案（基础面） -> L3 故障模式与指标因果（主管与跨级面）`，同时在每张卡片底部提醒读者：**这些选型代价和折中留在 90 秒口头回答里展开，不要硬塞满简历纸面**。工作台支持直接点击红笔标记的句子就地修改（`Drill & Revise Bullet`），每改一字规则扫描器都会实时重算，把过满的包装收窄后能直接看到标志转绿（`within-ceiling`），并一键导出修订后的 `revised-resume.md` 和上场前核对的 `interview-defense-cheatsheet.md`。

![resume-prism 分诊卡片与三层递进追问树视图：本地解析样本 PDF 后给出 Keep/Narrow/Cut 分诊和视频播放器测试三层追问](/images/projects/resume-prism/probes-and-triage.webp)
*本地解析 PDF 后进入分诊与三层追问视图，把每条核心经历拆成 L1 归属、L2 约束与 L3 因果三层考题。*

**4. 四组双语合成样本对照与直连 Interview Compass（`src/bridge/interview-compass.ts`）。** 为了验证规则不会误伤扎实经历，仓库用四组中英双语样本（校招前端、含业务关停平调的资深前端、资深电商交易后端、工程管理者）各自编写了过度包装版（`Before`）与证据落地版（`After`）：运行 `npm test` 实测高危警报全数清零（例如校招前端 EN/ZH 分别为 `4 → 0` 和 `3 → 0`，总警报均从 `9` 降为 `0`；资深前端 EN/ZH 总警报分别从 `11 → 0` 和 `12 → 0`），全部转入 `within-ceiling`。发现的弱项会直接映射回 [Interview Compass](/projects/2026/10/interview-compass/) 的 `A–H` 能力域（重点落在 `C` 指标因果与 `H` 归属诚信），提供带阶段参数的双语直达链接。

![resume-prism Before 与 After 校准对照视图：展示校招前端样本从 9 个红笔警报收敛到 0 个警报的原文对比](/images/projects/resume-prism/before-after-diff.webp)
*Before vs After 对照视图：将“主导全公司视频播放器、性能提升 50%”收敛为个人切片、并发测试条件与同类产品稳定性基线。*

## 和现有开源工具、商业 ATS 扫描器怎么选

动手前我对照过几类主流简历工具的实际定位，它们和 `resume-prism` 基本不在同一条赛道上：

- **Reactive Resume**（MIT）：优秀的开源可视化排版器与 PDF 导出工具（自带 18 套模板），浏览器端 `/ats-checker` 侧重版式可读性与文本抽取检验，不涉及五视角面试分离或追问演练。
- **OpenResume**（AGPL-3.0）：专注北美单栏模板生成与基于 `pdf.js` 的英文简历字段抽取校验（检查姓名、邮箱、电话与分段识别率），刻意停留在英文 ATS 结构解析，不处理阶段校准、归因审计或双语面试追问。
- **Resume-Matcher**（Apache-2.0）：本地部署的 FastAPI + Next.js + Ollama 工具，核心思路是用单一 ATS 匹配分对齐目标 JD 并让本地大模型重写简历，和 `resume-prism`“不打总分、不代写”的设计原则正好相反。
- **商业 ATS 扫描器与 AI 改写站**（如 `Jobscan`、`Resume Worded`、`Teal HQ`、`Kickresume`，付费档约每月 \$24–\$49.95）：围绕“80%+ JD 匹配率”或“冲刺 90+ 分”驱动用户反复堆关键词和一键润色，一方面真实 ATS 并不按这类第三方百分比排淘汰序，另一方面上传简历文本也会经由厂商云端或第三方模型子处理商。

如果想做漂亮的版式和导出 PDF，用 **Reactive Resume** 或 **RenderCV**；想把写实的草稿拿去做投前防露馅体检，再用 `resume-prism`。

## 隐私保证、当前状态与诚实边界

**隐私模型：** 所有 `.pdf`、`.md`、`.txt` 和 `.json` 解析以及五视角规则扫描全部在用户本地浏览器或本地 Node 进程内完成，**没有任何服务端上传，也不发起任何远程 LLM API 调用**。文本离开本地浏览器的唯一路径，是用户自己主动点击导出 **Oral-Drill Prompt** / **Defense Brief** 去贴进外部 AI 工具，或者点击 **复制脱敏诊断摘要**（自动掩码姓名、邮箱、电话、链接和公司名）发给导师做 1v1 人工校准。

**当前状态与局限：** 仓库处于 `v1.2.0` 可运行状态（`active`），严格类型检查与 `18/18` 项 Node 24 测试（覆盖本地 PDF 坐标还原、JSON Resume、双语规则扫描、逐条修改重算、CLI 与只读 stdio MCP 接口）全部通过。局限也同样明确：

- **文件格式限制：** 浏览器本地 PDF 解析要求文件自带可选中文字层，纯图片扫描版 PDF 无法直接抽取；**也不支持直接解析 `.docx`**（需先导出为带文字层的 PDF，或直接粘贴 Markdown/纯文本）。复杂多栏排版的简历在左侧文本框里仍建议目视扫一眼换行顺序。
- **规则边界：** 确定性中英规则只能抓出常见包装句式、无分母百分比和阶段错位，抓不到行业黑话里更隐蔽的虚构细节，真正决定真假的还是自己对照三层追问开口讲一遍。
- **明确不做：** 不做排版设计与 PDF 导出，不做一键 AI 润色或自动写大纲，不给出 0–100 综合分或录用/淘汰结论，也不做 HR 批量筛人工具。

## 怎么上手用

**30 秒浏览器本地体验：** 打开 [resume-prism 在线工作台](https://liyuk.github.io/resume-prism/)（支持 `?lang=zh` / `?lang=en`），直接拖入本地的 `.pdf`、`.md`、`.txt` 或 `.json` 简历（也可以先点 `单条经历速检` 或查看 `4 Before / After Case Studies`），按选定的目标阶段查看五束审阅视角，在 `Keep / Narrow / Cut` 与三层追问里把标红的条目就地改实到转绿，最后一键导出 `revised-resume.md` 和 `interview-defense-cheatsheet.md`。

**本地命令行与只读 MCP 服务（Node >= 24）：**

```sh
git clone https://github.com/Liyuk/resume-prism.git
cd resume-prism
npm ci
npm test
```

用 CLI 诊断本地简历文件、生成追问树，或以只读 stdio MCP 接入本地编程助手：

```sh
# 诊断本地 PDF 或 Markdown 简历（可附带目标 JD 文件）
node ./bin/resume-prism.mjs analyze \
  --file ./tests/fixtures/sample-resume.pdf \
  --stage mid-senior \
  --role frontend \
  --lang zh-CN

# 按样本生成三层“视频播放器测试”追问
node ./bin/resume-prism.mjs probes --preset campus-new-grad --lang zh-CN

# 对比 Before / After 校准差异
node ./bin/resume-prism.mjs compare --preset senior-frontend-fullstack --lang en

# 启动只读 stdio MCP 服务（analyze_resume / generate_probes / compare_revisions / bridge_interview_compass）
node ./bin/resume-prism.mjs mcp
```

如果在真实求职或内推审阅里碰到误报句式或 PDF 坐标还原问题，欢迎到 [GitHub 仓库](https://github.com/Liyuk/resume-prism) 提交脱敏后的样例和 issue。
