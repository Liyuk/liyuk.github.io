---
title: "resume-prism：不打总分也不代写，用五面镜子和三层追问把简历拆实"
seoTitle: "resume-prism：零上传五视角简历诊断与追问校准"
description: "基于十年三四千份简历审阅经验做的零上传开源诊断台：本地解析 PDF/Markdown/JSON 简历，按 HR 与四类面试官五束视角拆解，拦住无分母百分比与 AI 套话，生成三层追问并直连 Interview Compass。"
primaryQuery: "本地简历诊断与面试追问校准工具"
searchIntent: project
relatedQueries: ["AI 改简历为什么面试容易露馅", "HR 和四类面试官看简历的区别", "零上传浏览器本地 PDF 简历检查", "resume-prism 与 interview-compass 区别"]
createdAt: 2026-12-17
publishedAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/resume-prism
websiteUrl: https://liyuk.github.io/resume-prism/
highlight: "开源 · 本地零上传五维简历诊断"
hero:
  src: /images/projects/resume-prism/hero.webp
  alt: "resume-prism 浏览器本地工作台，左侧支持拖入 PDF、MD、TXT 或 JSON 简历，右侧按 HR 初筛与四类面试官五束视角并列展示校准线索"
  caption: "五束审阅光谱工作台（v1.2.0）。所有解析与规则扫描均在浏览器本地执行，不给 0–100 总分，也不做一键 AI 代写。"
draft: false
tags: [interview, hiring, career-development, campus-recruitment, engineering-management, open-source, typescript, judgment]
translationKey: 2026/12/resume-prism
---

很多拿过 AI 改稿的简历，都写过几乎一模一样的一句：

> “主导 Web 端视频播放器从 0 到 1 架构设计，负责编码流接入、预加载及多开内存优化，性能提升 50%。”

丢进简历打分站，这行字通常能拿高分——关键词和数字全齐。可真坐进面试间，面试官顺着它问到第二句——“多开标签页时硬件与软解怎么兜底、滑动窗口 GC 怎么压内存峰值、50% 相对哪组样本测出来的”——把三方播放器 SDK 包装成“从 0 到 1 架构”的候选人，当场就会接不住。

先划清它和站里另一项目的分工：[Interview Compass](/projects/2026/10/interview-compass/) 负责进面与晋升评审后的下游准备，按题目意图和 1–4 档证据标准组织口头作答；而我把[《简历怎么改》](/consulting/2026/12/how-to-revise-your-resume/)里的审阅标尺做成了开源的 [`resume-prism`](https://github.com/Liyuk/resume-prism)（`v1.2.0`，MIT 协议），配了纯前端运行的[本地工作台](https://liyuk.github.io/resume-prism/)。它是投递前的上游红笔体检台：本地解析 `.pdf`、`.md`、`.txt` 或 `.json`，不打 0–100 总分也不代写，只把经历拆给五类审阅者照一遍，把经不起追问的表达在出门前改实。

## 一句“视频播放器”经历，五类审阅者各自怎么拆

一份简历至少要过五类人：HR 初筛官、基础面面试官、交叉验证面试官、直接招聘主管（Direct HM）和跨级领导（Skip-Level）。把五双眼睛看到的不同风险揉成一个 0–100 综合分，只会抹平真正该改的地方。

拿仓库自带的校招前端样本（`campus-new-grad`）做一次实录解剖，看那句“视频播放器”跑完五束光谱、三层追问并收窄改实后的真实输出：

<details open>
<summary>展开解剖实录：五束视角诊断、L1–L3 视频播放器追问树与改实结果</summary>

**送检原稿（阶段设定：`Campus / New Grad` · `Frontend`）：**
- `主导 Web 端视频播放器从 0 到 1 架构设计，负责编码流接入、预加载及多开内存优化，性能提升 50%。`
- 同段其余两条：`负责直播间弹幕与评论组件日常开发、接口联调及线上 Bug 修复，显著提升了团队效能与系统稳定性。` / `全面重构组件库构建流程，实现研发效率提升 3 倍，形成完整闭环。`

**第一层：规则扫描与五束视角各自亮什么灯**
- **归因膨胀（`attribution-inflation` · critical）**：`主导`、`从 0 到 1` 把团队播放器写成了个人独揽，缺少团队人数与个人切片，交叉验证面（Lens 3）一问分工就会穿帮。
- **无分母百分比（`denominator-free-metric` · critical）**：`50%` 和 `3 倍` 均无改造前原值、样本窗口与反指标护栏；规则提示拿不到业务口径时落回稳定性基线，绝不现编数字。
- **阶段错位与 AI 套话（`stage-mismatch` / `ai-veneer-ceiling`）**：应届履历套用“从 0 到 1 架构设计”“形成完整闭环”等套话；草稿触发 `3` 项高危警报、共 `9` 项警报，处于 `exceeds-defensible-depth`。
- **分诊动作**：播放器条目标为 `Narrow`（收窄保留）；空泛套话条目标 `Cut`。

**第二层：“视频播放器测试”三层追问树（`L1 → L2 → L3`）**
- **L1 · 归属与基线（交叉验证面 · Lens 3）**：接手前系统什么状态？团队几人、各自负责哪块，哪一刀是你独立承担？`50%` 的原值、分母、统计窗口与行业正常基线各是多少？
- **L2 · 机制与约束（基础面 · Lens 2）**：底层用什么编解码格式（H.264 / H.265 / 硬软解码兜底）？多标签页下 CPU 与内存峰值怎么硬控？容器如何虚拟化或解耦，有没有滑动窗口与 GC 回收策略？
- **L3 · 故障与因果（主管 & 跨级面 · Lens 4 / 5）**：线上出过什么播控故障（首帧黑屏、Seek 卡死、多开 OOM 崩溃）？拿不到最终留存归因时，怎么把起播耗时与内存峰值对齐到同类产品稳定基线，又放弃了哪套更复杂的解码方案？
- *视频播放器原则*：**这些选型细节与替代方案不要硬塞满纸面**，简历只留可核验的结果钩子，把三层拆解留到 90 秒口头作答。

**第三层：就地收窄改实（`within-ceiling` · 高危 `3 → 0`，总警报 `9 → 0`）**
- 补全团队背景：`前端开发实习生 @ 星云互动（6 人媒体播放小组，2025.07 - 2025.11）`
- 收窄后一：`针对高峰期卡顿和多标签页崩溃导致的播放流失，个人承担前端播放容器解耦与滑动窗口资源回收模块，将起播耗时与客户端内存峰值压到同类产品的线上稳定水准（压测样本 120 组 1080p 会话，多开 4 标签页无 OOM 崩溃）。`
- 收窄后二：`围绕 H.264/MSE 编码流接入中的首帧黑屏异常，补齐预加载取消令牌与错误回放日志，使该问题从偶发不可复现变为可回放、可定位。`

</details>

实际使用时不必背规则 ID。点开 `Keep / Narrow / Cut` 卡片直接改原句，右侧扫描器会跟着每改一字实时重算，直到收进绿色安全区（`within-ceiling`）。

![resume-prism 分诊卡片与三层递进追问树视图：本地解析样本 PDF 后给出 Keep/Narrow/Cut 分诊和视频播放器测试三层追问](/images/projects/resume-prism/probes-and-triage.webp)
*本地解析 PDF 后进入分诊与三层追问视图，把每条核心经历拆成 L1 归属、L2 约束与 L3 因果三层考题。*

仓库锁定了四组中英双语样本（校招前端、含业务线关停平调的资深前端、资深电商交易后端、工程经理）。实测四组 `After` 版在 `npm test` 里将高危与总警报全部清零（校招前端中英均为 `9 → 0`，资深前端中文 `12 → 0`、英文 `11 → 0`）——严格规则只拦空洞加戏，不惩罚扎实经历。

![resume-prism Before 与 After 校准对照视图：展示校招前端样本从 9 个红笔警报收敛到 0 个警报的原文对比](/images/projects/resume-prism/before-after-diff.webp)
*Before vs After 对照视图：把“主导视频播放器、性能提升 50%”收窄为 6 人小组个人边界、120 组压测样本与可回放日志。*

## 本地解析、20%–30% 上限，以及它与常见简历工具的差别

拖入 PDF 时，由静态自托管的 `pdfjs-dist`（`docs/vendor/pdfjs/`，无外部 CDN）在浏览器本地按 `(y, x)` 坐标还原阅读顺序、章节与折行；贴 Markdown、纯文本或 JSON Resume 则跳过 PDF 抽取。需提前说明：**目前不支持直接解析 `.docx`**（文本框和表格嵌套易打乱多栏顺序），请先导出带文字层的 PDF 或贴纯文本；纯图片扫描件也会被直接拦下提示。

除了四类目标阶段（`Intern`、`Campus / New Grad`、`Mid-Senior IC`、`Engineering Manager`），引擎内置了两个高频开关：**非连续 / 被动转岗经历**（检查业务关停或平调有无平实交代，不硬拗上升曲线）和**圈内爱好跨界**（在跨级视角注入商业合作、与人协作、KPI 考核与热爱边界四问）。背后守着一条硬尺度：**改简历只能释放约 20%–30% 的表达空间**（`ai-veneer-ceiling`）。它能理顺本来做过但写糊涂的经验，却蒸馏不出从未建过的深度；改实后可通过 `src/bridge/interview-compass.ts` 跳到 [Interview Compass](/projects/2026/10/interview-compass/) 的 `A–H` 能力域（重点落在 `C` 指标因果与 `H` 归属诚信）。

这也决定了它和常见工具不在一条赛道：**Reactive Resume**（MIT）和 **RenderCV** 专注排版与 PDF 导出；**OpenResume**（AGPL-3.0）停在北美单栏模板与 `pdf.js` 英文字段校验；**Resume-Matcher**（Apache-2.0）围绕本地 Ollama 与单一 ATS 匹配分重写简历；**Jobscan**、**Resume Worded**、**Teal HQ**、**Kickresume** 等商业站（付费档约每月 \$24–\$49.95）则围绕“冲刺 80%+ 匹配率或 90+ 总分”和云端润色转。要排版用 Reactive Resume 或 RenderCV；`resume-prism` 只管投递前用五面镜子照一遍，把虚胖句子打回原形。

## 拿自己的简历过一遍五面镜子

打开[浏览器本地工作台](https://liyuk.github.io/resume-prism/)（支持 `?lang=zh` / `?lang=en`），拖入本地 `.pdf`、`.md`、`.txt` 或 `.json`（也可点 `单条经历速检` 或看 `4 Before / After` 样本）。逐条改实标红句子直到转绿，即可导出 `revised-resume.md` 与 `interview-defense-cheatsheet.md`。找导师校准时，点 **复制脱敏诊断摘要** 会自动掩码姓名、邮箱、电话、链接和公司名——只有这个主动复制动作（或自行导出 Oral-Drill Prompt）才会让文本离开当前标签页。

终端或编程助手用户可用 Node 24+ 跑 CLI 与只读 stdio MCP：

```sh
git clone https://github.com/Liyuk/resume-prism.git && cd resume-prism
npm ci && npm test
node ./bin/resume-prism.mjs analyze --file ./tests/fixtures/sample-resume.pdf --stage mid-senior --role frontend --lang zh-CN
node ./bin/resume-prism.mjs probes --preset campus-new-grad --lang zh-CN
node ./bin/resume-prism.mjs mcp
```

最后明确边界：**它证明不了经历真伪**——规则抓的是常见包装句式、无分母数字与阶段错位，抓不到行话里精密编造的假压测数据；**它也替代不了领域模拟面**——唯有不看稿把 L1–L3 追问顺下来，或找同行按这三层实操一轮，才测得出真深度；同时它**不做排版导出、不做代写、不打 0–100 总分、也不解析 `.docx` 或扫描件**。欢迎到 [GitHub 仓库](https://github.com/Liyuk/resume-prism) 提交脱敏误报样例。
