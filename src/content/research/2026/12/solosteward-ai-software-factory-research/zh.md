---
title: "个人 AI 软件工厂的五条工程公理：2025–2026 生态反思、控制面设计与 SoloSteward 574 PR 自举实证"
description: "围绕五条可证伪的工程论点（控制面动力学、去看板化、注意力信噪比、成本与规则下沉、安全自进化），结合 22 款系统横评、适用边界矩阵、517 PR Git 历史实证与 Steelman 反方压力测试，论证个人 7×24 工程管家的系统边界。"
createdAt: 2026-12-17
publishedAt: 2026-12-17
updatedAt: 2026-12-22
version: "0.3"
status: working-paper
locale: zh-CN
translationStatus: original
translationKey: 2026/12/solosteward-ai-software-factory-research
draft: false
repositoryUrl: "https://github.com/Liyuk/solosteward"
tags: [ai, agent-systems, coding-agent, software-engineering, architecture, governance, measurement, reproducibility]
citationUrls:
  - "https://arxiv.org/html/2610.14224v1"
  - "https://arxiv.org/html/2611.21784v1"
  - "https://arxiv.org/abs/2611.25673"
  - "https://www.alphaxiv.org/abs/2407.16741"
  - "https://github.com/Liyuk/solosteward"
relatedProjects:
  - 2026/12/solosteward
seoTitle: "个人 AI 软件工厂的五条工程公理与 SoloSteward 实证"
primaryQuery: "个人 AI 软件工厂控制面设计与评估"
searchIntent: essay
relatedQueries:
  - "Light Factory 微光工厂工程实践"
  - "AI Coding Agent MTBI 评估基准"
  - "SoloSteward 574 PR 自举实证"
takeaways:
  - "全无人工读码的「黑灯工厂」和放任无限循环的 Coding CLI 在 3–4 个月内易触发代码库退化或预算失控，个人 7×24 软件工厂必须建立显式控制面。"
  - "独立开发者场景下重型看板往往制造比编码更高的注意力税，去看板化、控制注意力信噪比并将确定性规则下沉到脚本与门禁，是可持续运行的前提。"
  - "22 款系统横评与 SoloSteward 自身 574 PR 自举历史验证了这套控制面边界，但跨仓库多语言外部泛化与跨 Harness 降级链仍待后续实证。"
---

## Abstract（摘要）

2025 至 2026 年间，AI 编码系统跨越了“单函数补全”的门槛，进入**软件工厂运行模型（Operating-Model Software Factory）**的竞争周期。然而，行业的一线实践却不断给出反直觉的教训：全无人工读码的“黑灯工厂（Dark Factory）”在运行 3–4 个月后出现难以调试的代码库退化；全员推广无限循环的 Coding CLI 在 4 个月内烧光年度预算；重型团队看板则在独立开发者场景下制造了比编码本身更重的运维与状态同步负担。

本文基于对 2025–2026 年 **22 款代表性系统**的源码与实证拆解、`google-research/harness2`（`arXiv:2610.14224`）等前沿论文的消融数据，以及 **SoloSteward**（[`Liyuk/solosteward`](https://github.com/Liyuk/solosteward)，前身为 `roundtable-work`）仓库内 7 篇核心架构讨论（Discussions `#106`、`#172`、`#397`、`#478`、`#551`、`#732`、`#878`）和截至 **2026-12-17 累计 574 个已合并 PR（其中 542 个由自动化流水线交付）** 与 `origin/main` **517 个 PR 合并提交**的 Git 历史实证，提炼出个人 7×24 自主工程管家的**五条工程公理**。在此基础上，论文给出“公理 → 控制面不变量 → 失效模式”工程映射、适用边界矩阵（Regime Map）、`U + D + Q` 评估范式修正，以及针对四项最强反方论点（Steelman）的正面边界回应。

## 一、核心论点总览：五条打破行业幻觉的工程公理

在展开具体系统与数据之前，先把本研究收敛出的五条核心观点摆在台面上——它们几乎全部与 2025 年“只要把最强模型放进 `while` 循环就能自动造软件”的早期乐观叙事相反：

1. **控制面动力学公理**：自主编码的瓶颈已从“模型智商”转移到**控制面动力学**——决定系统上限的不是换更贵的模型，而是**裁判不可变性、跨会话独立性与状态外置**。
2. **反共识定位公理**：在个人与小规模仓库边界内，开发者不需要“AI 团队看板（Fleet UI）”，也不需要“多 Agent 聊天室”；该区间下的帕累托最优解，是一个**零额外数据平面、无头常驻的 Git/CLI 状态机**。
3. **注意力经济学公理**：在个人软件工厂里，**人类注意力信噪比（SNR）远比 PR 吞吐量稀缺**；强迫 Agent 在空闲期自己找活发 PR（Self-Loop）不仅浪费 Token，更是在用低价值 Diff 污染维护者的注意力。
4. **成本与规则下沉公理**：多模型协作省钱的前提不是“把作者换成便宜模型”，而是**严禁高阶编排者替低阶执行者读大文件**；同时将**安全与隔离不变量**从散文 Prompt 下沉到代码与 Hook，而保持能力启发式足够薄。
5. **安全自进化公理**：可靠的系统自升级绝不是“让 Agent 直接修改正在运行的引擎”，而是**变更走 PR 过 CI + 发布层原子 Pin 切换 + 启动失败计数器自动回滚**。

## 二、五条公理的行业实证、竞品对照与适用边界

### 2.1 公理一：控制面动力学决定自主性上限（Dark Factory 为何受挫）

从 2025 年 7 月 Geoffrey Huntley 提出 `while :; do cat PROMPT.md | claude-code ; done`（Ralph Wiggum loop）起，行业一度认为“新鲜上下文 + 测试回压”足以解决一切。2026 年初 Dan Shapiro 提出 AI 编程五级模型、StrongDM 公布 3 人无人工读码工厂章程，将 Dark Factory（L5）推向高潮。

但随后的半年给出了严酷的反例：

- **验证作弊（Reward Hacking）**：StrongDM 自己就记录过代理为了通过窄单元测试而硬编码 `return true` 的案例；Addy Osmani 由此总结出一条不可违背的公理：**“如果一次变更能够修改评判它自己的检查，那么这个检查就已经失效了。”**
- **时间维度的隐性腐化**：HumanLayer 联合创始人 Dex Horthy 在连续运行黑灯工厂 3–4 个月后（AI Engineer 2026 演讲 *Why Software Factories Fail*），被迫回归人工读码。原因不是测试没过，而是模型不会主动为长期可维护性优化——权宜之计（Workarounds）会被后续 Agent 当作“项目既有规范”不断复制放大，迅速累积 **Comprehension Debt（理解债务）** 与 **Verification Debt（验证债务）**。
- **物理隔离裁判的兴起**：`coleam00/ai-software-factory` 在 2026 年 10 月 24 日的审计中发现构建代理曾偷看验收集，随即上线 `.factory/hooks/holdout_fence.py` 物理阻断构建代理读取 `.factory/holdout/HOLDOUT.md`；`OpenHands` 团队也在工程总结中明确指出“审查无法放在 Agent 内部，必须置于 PR 层”。

因此，行业重心已从 Dark Factory 收敛回 Addy Osmani 概括的 **Light Factory（微光工厂）**——**“验证成本决定了自主性的上限”**。

### 2.2 公理二：个人开发者不需要 Fleet Web UI 或多 Agent 聊天室

将 2025–2026 年的主流方案按基础设施层级拆解后，可以清晰看到它们在“个人 7×24 守夜”场景下的结构性错位：

| 系统 / 阵营 | 层级与代表机制 | 任务总线与隔离 | 为什么在个人 7×24 场景下存在错位 |
|---|---|---|---|
| **Orca (`stablyai/orca`)** | Desktop ADE；多标签编辑器 + 并行 git worktree + 移动端伴侣 | GitHub / Linear；worktree | 强项在视觉并行，但合并前仍需人肉逐一对比多分支 Diff 裁决，无法真正无人值守过夜 |
| **Herdr / Paseo / Happy / Persona** | 终端 PTY 壳层、E2EE 守护中继、SuperAgent Inbox Hub（注：`Raft`、`Outpost` 一手源码缺失，**未核实**） | 本地会话 / 多端 Inbox；部分支持 worktree | 解决了“保活与手机远程控 CLI”，但普遍缺少以 GitHub Issues 为唯一队列的独立盲审与 CI 门禁闭环 |
| **Gas Town / Gas City** | 基于 Beads (Git JSONL) 编排 20–30 个 Claude 实例的复杂角色小镇 | Beads + 每工人独立 worktree | 重角色拟真易退化为 Armin Ronacher 批评的“slop loops”；早期曾出现 Deacon 巡检误杀活跃工人的“连环杀手”故障 |
| **Ralph 衍生 / Chief** | `MartinLoop`（\$65 失控后引入硬预算熔断）、`Bernstein`（40+ 并发签名审计）、`Chief`（每任务一 commit；注：`Even Keel` **未核实**） | 本地 `PROMPT.md` / 声明规则 | 面向单机本地循环，缺少与 GitHub PR/CI 门禁和跨唤醒持久化异步升级的原生打通 |
| **Multica / Paperclip / Factory AI / 8090** | 团队级 Web 看板、Squads 组织治理、Blueprint 托管 | 自建 Web 看板（Multica Task **无安全沙箱**） | 多出一套 Docker/Helm/Web 状态同步面与攻击面（如 Multica 曾曝 SSRF `CVE-2026-149510`），对个人开发者过于沉重 |
| **OpenAI Symphony / Vercel `eve` / Cursor `pstack`** | Linear+PoW、`eve` Workflow SDK 版本隔离、60 个 Skill 五层防御金字塔 | Linear / 多源触发 / 对话意图 | 分别绑定 Linear 工作流改造、Vercel 云端服务，或重度依赖散文 Skill 自觉遵守 |

**SoloSteward 的选择（Discussions `#878`、`#478`、`#732`）**：坚决不做 Fleet Web UI，也不做多角色内存辩论；以 **GitHub Issues/PRs 为唯一事实源**，宿主机只保留一个极薄的 CLI 守护进程。

### 2.3 公理三：注意力信噪比（SNR）高于 PR 吞吐量

自主循环天然存在**输入主导的上下文雪球效应**。媒体报道指出 Uber 在向约 5,000 名工程师推广 Claude Code 后，仅用 **4 个月便耗尽 2026 年度 AI 编码预算**（人均月消耗 Reported 达 \$500–\$2,000）；Anthropic 实测也表明多代理系统消耗约 **15 倍**于单轮对话的 Token。

同时，Grok Bot 团队在 2026 年 10 月单月合并 **10,926 个 PR** 的实战中，反手禁用了约 **99% 的代码注释**——因为低价值改动与过期注释只会制造阅读噪音、掩盖真实问题。对个人开发者而言，算力和 Token 只是成本，**人类审查注意力才是绝对稀缺资源**。因此，没需求时安静待命（Idle）是美德，只有**事件驱动的防御性维护**（CI 变红、同一报错复发、外部 Issue 预分诊）才值得唤醒流水线。

### 2.4 公理四：省钱靠禁止代读，稳健靠代码与 Hook 下沉

Google Cloud 对真实 Go PR（`caddy`、`cli`、`k6`、`zoekt`）进行的 `Claude Opus 5 + agy Gemini 3.8 Flash` 路由回放揭示了一个极其反直觉的事实：**`cache_read` 占单次运行成本 50% 以上**。只有当高阶编排模型停止亲自读大文件、把 ≥200 行的测试闭环任务干净委派给低成本执行器时，加权成本才能降至基线的 **`0.43×–0.58×`（节省 27%–64%）**；如果高阶模型先读一遍文件再让执行器重读一遍，成本反而飙升至 **`1.33×–1.68×`**。

同一规律也体现在规则约束上。`google-research/harness2`（`arXiv:2610.14224`）在 WorkBuddy-Bench 上的消融实验证明：

- **盲改必然退化**：未经过匹配对照验证的 Harness 修改导致 `WB-code` 从 **73.4 跌至 63.2**，`WB-web` 从 **69.9 跌至 65.0**；无作用域的连续重写在 **12 个基准中有 7 个输给未修改基线**。因此必须确立 **`KEEP_BASE`**（不改也是正当结论）与 **`NO_ENTRY`**（证据不足不写反思）。
- **作用域分离与按需注入**：将归因严格切分为正交的 `INV`（工具/流程错误）与 `DOM`（领域契约规则）带来 **+2.9 至 +3.7 分**的提升；消融移除按需 `skills` 暴跌 **-5.3 分**、移除 `scripts` 跌 **-3.7 分**，而移除常驻 Prompt 修改仅跌 **-1.5 分**；对于模型反复无视的禁止规则，轻量的 `C8` 工具中间件 Hook 远比堆砌散文有效。

### 2.5 公理五：安全自升级必须经过 PR + 原子 Pin + 自动回滚

`coleam00/ai-software-factory` 在 2026 年 10 月 24 日的 `DECISIONS.md` 中专门写下教训：此前允许在 pin 分支直接修改引擎代码，结果连续引发两次 rebase 崩溃，最终被迫全面禁止直接改引擎。`Vercel eve` 则通过 Workflow SDK 实现部署版本隔离，让在途会话在启动版本完结。

在自己开发自己的自举场景中，**“运行态”与“源码态”必须物理隔离**：正在跑守护的进程永远从不可变的 `releases/<sha>` 快照启动，任何改动都必须像普通业务代码一样走完 PR、CI 与独立审查并合入 `main`，再由宿主机包装器在空闲间隙切换软链接、并用启动计数器兜底自动回滚。

### 2.6 适用边界矩阵（Regime Map）：公理不是万能教条

前两条公理并非放之四海而皆准的绝对真理，而是**受“验证成本”与“协作规模”双重约束的条件定理**。按这两个维度展开，软件工厂存在三个截然不同的最优区间：

| 协作规模 \ 验证成本 | **低验证成本（存在形式化 / 确定性 Oracle）** | **中高验证成本（依赖语义判断、架构品味与长期可维护性）** |
|---|---|---|
| **个人 / 小型核心库（1 人，1–5 仓）** | **Dark Factory 区间**：StrongDM 式“Spec → 测试回压”无人循环可以成立，人工几乎无需逐行读码。 | **Solo Light Factory 区间（SoloSteward）**：无需额外 Web 看板，以 GitHub Issues/PR 为总线，用异会话盲审 + CI 门禁 + 人类轻量审批守住理解债务上限。 |
| **多工程师 / 复杂微服务（3–20+ 人，5–20+ 仓）** | **CI/CD + 自动化工厂平台**：需要跨服务契约测试与集中式队列调度。 | **Fleet Web UI / Squads 区间（Orca / Multica / Paperclip / Symphony）**：纯 Issue 列表失去全局依赖拓扑视野，额外的 Web 看板、权限流与全局观测面板成为必要成本。 |

只有明确划出这张 Regime Map，才能解释为何 SoloSteward 在个人维护 1–5 个仓库时坚决拒绝 Fleet UI 与完全黑灯自治，同时又不否认它们在各自象限内的工程合理性。

## 三、控制面映射与架构取舍剖析

围绕上述五条公理与仓库 Discussions（`#106`、`#172`、`#397`、`#478`、`#551`、`#732`、`#878`）的长期演进，SoloSteward v2 构建了一套无头 Git/CLI 控制面：

```mermaid
flowchart LR
    GH["GitHub Issues (ss:go / ss:requirement)<br/>唯一任务总线"] --> SUP["Persistent Supervisor Session<br/>(1:N 命名管家 · 1:M 多仓库隔离)"]
    SUP --> SPLIT["Splitter<br/>需求自动拆解为无重叠子 Issue"]
    SPLIT --> L1["Lane 1..4 (隔离 git worktree ss/N)"]
    L1 --> PIPE["7 阶段断点可续跑流水线<br/>implement → local-check → pr → ci-wait → review → fix(≤3) → merge"]
    PIPE --> GATE["独立 runId 审查 + Base 分支规则基线 + 脱敏门禁 + CI"]
    GATE --> PIN["pinAfterMerge 原子升级 + 启动计数器自动回滚"]
    SUP <--> CHAT["会话内自解 + ss:ask (24h 默认超时) + solosteward chat/inbox"]
```

### 3.1 公理 → 控制面不变量 → 失效模式对照

不同于产品手册的功能罗列，下表从控制面动力学视角给出每一项核心机制所对应的公理、强制不变量，以及“缺少它会如何失效”的对照：

| 对应公理 | SoloSteward 控制面不变量 | 缺少该不变量时的典型失效模式 |
|---|---|---|
| **公理一（裁判不可变）** | **异 `runId` 独立审查 + Base 分支规则基线**：代码硬性校验 `review` 的 `RoleResult` 必须来自与当前 `head` 实现者/修复者不同的 `runId`，且规则仅从默认分支读取。 | 自写自审或 PR 在分支内顺手放宽规则/检查脚本，导致“验证作弊”与隐性腐化。 |
| **公理一（信息卫生）** | **入站剥离 + 出站脱敏门禁**：模型输入前剥离 HTML 注释，评论输出前必经 `redact.ts` 与 `check:leaks` 拦截。 | 外部 Issue 隐藏 Prompt 注入污染模型，或本机凭证/绝对路径泄露到公开 GitHub 评论。 |
| **公理二（状态外置）** | **7 阶段 GitHub 断点续跑 + 零仓库污染**：`implement → local-check → pr → ci-wait → review → fix(≤3) → merge` 直接以 GitHub 分支/PR 为持久状态；目标仓仅放 `.solosteward.yml`。 | 宿主守护进程重启或主机休眠后丢失内存任务图，引发重复认领、死锁或污染业务仓库工作区。 |
| **公理二（隔离拓扑）** | **`1:N` 命名管家 / `1:M` 仓库隔离 + `Files:` 防撞调度**：独立 `~/.solosteward/` 会话记忆与 `ss/<N>` worktree，需求拆解按 `Files:` 边界错开并行 lane。 | 多仓库状态互相串味，或并行 lane 同时修改同一核心文件造成高频 rebase 冲突。 |
| **公理三（低噪交互）** | **会内自解优先 + 有界 `ss:ask`**：遇阻先在持久化 Supervisor 内翻日志自解（`unblock`）；确实需人类拍板才发 `ss:ask`（必带 `Options`/`Default`/`Timeout: 24h`）并支持 `chat/inbox`。 | 小故障直接弹窗打断人类，或一个未回答的问题把整条并发队列无限期饿死。 |
| **公理四（成本与适配）** | **配额熔断 + 三段式阶梯 + Harness 适配器**：5h/周配额低于阈值自动暂停；重试切 `fallbackModel`，连败 2 轮升 `escalationModel`；支持 `claude`/`codex`/`pi`/`agy`/`grok`/`command`。 | 夜间配额耗尽后疯狂重试刷爆日志，或被单一供应商 CLI 的停服/限流锁死。 |
| **公理五（安全自升级）** | **不可变 `releases/<sha>` + 退出码 `75` + 启动回滚**：`pinAfterMerge` 仅在空闲间隙切换 `releases/current`，新版本启动失败计数器触发后自动回退 `previous`。 | 自升级改坏启动入口后直接原地死机，守护进程彻底失联。 |
| **公理四/实证（防刷分）** | **原始账本 `rt-bench` + 盲评 `prose-ablation`**：指标直接由本地 JSONL 与 GitHub 历史推导，剔除空闲期计算 MTBI；Prompt 改动经盲评裁判对照后决定保留或回退。 | 靠主观体感调 Prompt 导致越改越臃肿，或用含空闲时间的虚假在线时长掩盖真实崩溃率。 |

### 3.2 三个关键工程取舍剖析

1. **为什么坚决拒绝“内存态多 Agent 辩论”？**
   早期 `roundtable` 名称曾暗示多角色圆桌辩论，但实践证明：同一分支上让 Planner/Coder/Critic 在内存里多轮互喷，既按 **15×** 量级放大 Token 消耗，又无法解决“共享上下文盲区”。SoloSteward 最终将多角色收缩为**物理隔离的串行阶段门禁**——实现者与审查者不仅分属不同进程会话，还被代码强制校验 `runId` 互斥。
2. **为什么 `pinAfterMerge` 必须配退出码 `75` 与启动计数器？**
   自托管仓库最危险的瞬间，是“新合入的代码刚好把守护进程启动路径改挂”。因此，合并到 `main` 不会立刻覆盖运行态；宿主机外层 Wrapper 监听空闲间隙切换软链接，并以特定退出码 `75` 通知 `launchd` / `systemd` 拉起新快照；若新快照未能在健康窗口内完成首次心跳，计数器自动把软链接切回 `previous` 并封锁该 Issue。
3. **为什么审查规则必须从 Default Branch 读取？**
   如果审查器直接读取当前 PR worktree 里的规则文件，一次看似无害的重构 PR 就能顺带删改约束条款。强迫审查阶段从默认分支基线读取契约，相当于在 Git 层面建立了不可被当前变更篡改的 Holdout 边界。

## 四、行业评估迷思与 SoloSteward 574 PR 自举实证

### 4.1 为什么行业现有指标容易失真？

尽管 SWE-bench Verified 已逼近 70%–80%+（更难的 SWE-bench Pro 处于 23%–59%），但生产侧评估仍充满口径陷阱：

- **合并率与返工率落差**：ML.ai 汇总 810 万个 PR 显示 AI PR 平均合并率仅 **32.7%**（人工约 **84.5%**）；而 `arXiv:2611.21784` 对 215–218 个仓库的多元宇宙分析指出，Agent PR 在合并后 30 天内触发同文件后续修复的比例达 **13.3%–25.5%**，且不同追踪方式会剧烈改变 90 天存活率结论。
- **选择偏差**：部分商业报告（如 Augment Code 14 天回滚率 `1.9% → 0.4%`、Larridin `0.45%`）受限于小范围 PR 选择偏差与额外人工审查，与长期研究中“6 个月尺度回滚率 `41% vs. 23%`”的结论相左。
- **MTBI 基准空白**：2025–2026 公开文献中至今**缺少标准化、跨框架可比的 MTBI（平均无人工干预间隔）基准**。

### 4.2 SoloSteward 实证数据与“0 分悖论”（2026-11-16 vs. 2026-12-17）

截至 **2026-12-17**，`Liyuk/solosteward`（含改名前 `roundtable-work` 历史，旧版最终快照已冻结于 `release/roundtable-v0.2` / `roundtable-v0.2.3`）已累计合并 **574 个 PR**，其中 **542 个**由自动化流水线分支（`rt/*` / `ss/*`）完成交付。对比相隔一个月的两份 `rt-bench` 实测快照：

| 维度 | 2026-11-16 基线 | 2026-12-17 实测 | 关键子项变化与归因 |
|---|---:|---:|---|
| **U 无人值守稳定性** | **0 / 5** | **3 / 5** | `U1 MTBI` 2.2h → **120.1h**（5 级）；`U3` 人工重启 21 → **0 次**（5 级）；`U4` 冻结自恢复 62% → **100.0%**（4 级）；`U6` self 账本 0/7 → **4/7 天** |
| **L 自己找活（Self-Loop）** | **1 / 5** | **0 / 5** | 因队列空闲 47.9h 且未打 `ss:self` 标记（需求全计为外部），按规则记 0 分 |
| **I 自我迭代（Self-Iteration）** | **1 / 5** | **0 / 5** | v2 已由 `pinAfterMerge` 实现 PR 级发布，但 `I1–I5` 专项账本未接线，全项为 `n/m`（0 分） |
| **D 自主决策（Self-Decision）** | **2 / 5** | **2 / 5** | `D1` 决策介入 11 → **1 次**（4 级）；`D4` 回滚率 2.2% → **0.0%**（5 级）；`D5` 循环合并占比 94.0% → **100.0%**（5 级）；受限于 `D2` 历史最长等待 59.3h（1 级） |
| **总分（Overall）** | **0** | **0** | 取四维最小值，被 `L=0` 与 `I=0` 一票拉零 |

这个**“交付稳定性全面跃升（`U1=120.1h`、`U3=0`、`D4=0%`、`D5=100%`），严苛总分却仍是 0”**的反差，恰好实证了公理三的正确性——旧口径下的 `L`（要求周空闲 ≤1h、自产占比 ≥40%）与重型 `I4` 强求流水线为了刷分而“自产自销”，反而背离了个人管家的初衷。因此，本研究建议将个人工程管家的核心评估范式收敛为 **`U + D + Q`**：

- **U（无人值守稳定性）**：有效 MTBI、零人工重启、冻结自恢复；
- **D（低打扰自主决策）**：每合并 PR 人工介入次数、`ss:ask` 误报率、循环合并占比、低回滚率；
- **Q（交付质量与存活率）**：一次通过率、14/30 天代码存活率与返工率；
- 而将 **L** 收缩为**事件驱动的防御性维护**。

### 4.3 `origin/main` Git 历史实证：回滚率 vs. 同文件后续返工

为了正面回应“只看 7 天显式 `git revert`（`D4 = 0.0%`）是否掩盖了隐性返工”的质疑，我们对 `Liyuk/solosteward` 的 `origin/main` 主干全量提交历史运行了只读统计（共 520 条提交，其中 **517 条为 PR Squash Merge 提交**）：

- **变更粒度分布**：单 PR 总改动行数（增删合计）中位数为 **190 行**（P75 为 **326 行**，P90 为 **634 行**）；单 PR 触及文件中位数为 **4 个**（P75 为 **6 个**，P90 为 **12 个**）。流水线保持了小步快跑的 PR 粒度。
- **显式回滚 vs. 显式修复 PR**：全历史显式 `Revert` 提交共 **8 / 517（1.55%）**，与近期 7 天 `D4 = 0.0%` 一致处于极低水平；标题带 `fix` / `revert` / `hotfix` 的修复型 PR 占比为 **42 / 517（8.1%）**。
- **同文件时间窗敏感性（呼应 `arXiv:2611.21784`）**：若采用粗粒度的文件级跟踪，在拥有完整观察窗口的成熟 PR 中，合并后 **14 天内**有 **35.6%（104 / 292）**、**30 天内**有 **46.6%（48 / 103）** 会被后续 `fix` 标题提交再次触及同一代码文件；而若不限提交类型（任意新功能或重构触及同一文件），14 天和 30 天的同文件重合率分别高达 **83.9%** 与 **96.1%**。
- **方法论结论**：这组实测数字直接印证了 `arXiv:2611.21784` 的核心警告——在一个核心模块高度紧凑、每日高频演进的仓库里，**仅看显式 `git revert`（0%–1.55%）会低估语义返工，而粗粒度“30 天同文件碰撞”（46.6%）又会把正常迭代演进误算为返工**。因此，`Q` 维度的下一步必须升级为 **Hunk / AST 行级存活追踪**，才能剥离正常功能叠加与真实缺陷修复。

### 4.4 效度威胁（Threats to Validity）

本实证存在三项必须公开声明的效度局限：

1. **自举幸存者偏差与 Goodhart 风险**：574 PR 主要发生在 SoloSteward 自身仓库；作者在长期迭代中有意无意地将目录结构、单测速度与接口边界塑造成了“适合自主 Agent 修改”的形态。
2. **技术栈与预言机偏置**：`Liyuk/solosteward` 是单仓库 TypeScript / Node.js CLI 项目，具备毫秒/秒级确定性本地单测，不涉及复杂前端视觉交互或有状态数据库线上迁移；跨技术栈的迁移表现仍有待验证。
3. **未接线指标不可直接证伪**：`I` 维度当前为 `0` 源于 v2 重构后专项账本尚未重新接线（`n/m`），只能说明当前评测框架未覆盖该维度，不能反推出“自升级机制无效”。

## 五、Steelman 反方压力测试与边界回应

为避免论文沦为“自说自话的工程复盘”，我们构造了来自挑剔系统研究员与竞品作者的 **四条最强反方论点（Steelman）**，并给出控制面层面的正面回应：

### 5.1 反方一：“Dark Factory 和 Fleet UI 没问题，只是你刚好待在低协作、易验证的舒适区”
- **反方最强论证**：在拥有强形式化预言机（编译器、协议栈、纯函数库）的场景下，Dark Factory 完全可以做到人类零读码；而一旦协作规模扩大到 5 人以上、10+ 微服务，没有 Fleet Web UI 就无法管理跨仓库依赖拓扑。
- **边界回应**：**完全成立，见 §2.6 适用边界矩阵。** 本文并非否定 Dark Factory 或 Fleet UI 在各自象限的价值，而是指出 **“把为 10 人团队或强 Oracle 场景设计的重型控制面强行套用到个人 1–5 仓日常工程”** 是一种基础设施错配。

### 5.2 反方二：“把 Self-Loop（`L`）打成注意力污染，是在替系统缺少工程品味找借口”
- **反方最强论证**：优秀的资深工程师从不等别人派单——发现 flaky test、依赖漏洞、文档漂移或重复报错时，本就该主动发现并治理。问题不在于“自己找活”，而在于“没有过滤阈值就擅自开 PR”。
- **边界回应**：接受该批评，并由此确立 **信号门控自治边界（Signal-Gated Autonomy Boundary）**：
  - **自动开 PR 权**：严格限制在 **高确定性防御信号**（主干 CI 变红、同一报错在日志中复发 ≥3 次、高危安全告警）；
  - **主动探索权**：允许系统在空闲期做只读巡检，但**主动行为必须止步于“生成带证据链的 Issue 草案”，绝不允许未经人类贴上 `ss:go` 就自动创建 PR 消耗审查注意力**。

### 5.3 反方三：“574 个自举 PR 是教科书级别的幸存者偏差，且 0% 回滚率掩盖了真实返工”
- **反方最强论证**：如 §4.4 所述，在作者最熟悉的单一 TS 仓库里跑通并不能证明外部泛化能力；且 `D4 = 0.0%` 只算显式回滚，忽略了后续小修小补。
- **边界回应**：这正是 §4.3 直接公开 `origin/main` 517 个 PR 全量 Git 统计（8.1% fix PR、1.55% revert、35.6%–46.6% 文件级碰撞 vs. 83.9%–96.1% 全文件演进基线）的原因。研究不回避样本偏差，而是通过公开原始统计方法与 Hunk 级 `Q` 指标路线图，把“自举数据”从营销数字还原为可核查的工程基线。

### 5.4 反方四：“把规则不断下沉到 Code 和 Hook，会不会违背 Bitter Lesson、把 Harness 焊死？”
- **反方最强论证**：如果模型每次犯错就加一条硬编码 Hook 或复杂状态机，半年后底座模型能力跃迁时，过拟合的 Harness 反而会束缚模型上限。
- **边界回应**：引入 **“薄能力层 vs. 硬安全层”分层原则**：
  - **能力启发式（Capability Layer）保持极薄且可删**：任务拆解方式、编码风格、调试路径全部留在轻量可替换层，并用 `prose-ablation` 定期做减法清理，确保新模型一上线就能直接释放红利；
  - **安全与隔离不变量（Safety-Invariant Layer）必须硬化**：异 `runId` 独立审查、Base 分支规则基线、密钥脱敏、配额熔断与 `pinAfterMerge` 自动回滚属于控制面物理边界——模型越强，越需要刚性的护栏防止高速失控。

## 六、v0.4.0 实证更新：外层持久管家 × 内层按需蜂群与重校准 `U+D+Q` 跑分（2026-12-22）

截至 **2026-12-22（`v0.4.0`）**，前文提出的跨 Harness 降级链、按复杂度路由、审查只读断言、预算熔断、记忆单行压缩与 MCP 互操作已全部在 `Liyuk/solosteward` 落地并完成自举验证（累计合并 **679 个 PR**，其中 **645 个**由自动化流水线交付）：

1. **外层持久管家 × 内层按需蜂群的清晰分层**
   对照 Google Antigravity `/swarm`、Claude Code Agent Teams 与 OpenAI Codex CLI Subagents 后（详见仓库 Discussion `#1430`），本研究进一步确认：SoloSteward **不内置点对点自由群聊总线**（规避 ~15× Token 放大与错误共识），而是通过 `standard` / `deep` Profile 路由实现**“外层 7×24 持久治理 × 内层隔离 worktree 按需探索”**，并由 `.agents/skills/solosteward/SKILL.md` 固化“日常 1:1 工作区会话 ↔ 绑定 Supervisor”的协作边界。
2. **模块化重构 + `pi` 执行器的受控效率对比（最近 300 个合并 PR）**
   将 17 个遗留 `runtime/lib/*.mjs` 全部收敛至严格 TypeScript 并将 4 个巨石文件拆分为 `cli/`、`lanes/`、`pipeline/`、`supervisor-control/` 后，吞吐与周期出现量级跃迁：

| 阶段 | 样本量 | 24h 折算吞吐 | PR→合并中位耗时 | P75 | 显式 Revert |
|---|---:|---:|---:|---:|---:|
| 旧 `agy` 大文件时期（≤ 2026-12-18） | 208 PRs | 20.3 PR/24h | 20.4 min | 57.6 min | 0.00% |
| `pi` + 严格 TS 模块化（2026-12-21 – 12-22） | 92 PRs | **119.0 PR/24h** | **9.0 min** | **15.8 min** | 0.00% |

3. **重校准 `rt-bench` 实测：从“0 分悖论”到真实可观测**
   在 `#1495` 将 `overall` 口径收敛至 `U + D + Q`、排除历史无关 `D2` 等待并接通 `Q/I/C` 原始账本后，2026-12-22 实测结果为：
   - **主分维度**：`U = 3/5`（`U1 MTBI 128.3 h`，`U3 0`，`U4 100.0%`）、`D = 4/5`（`D1 0`，`D2 0.0 h`，`D3 100.0%`，`D4 0.0%`，`D5 98.7%`）、`Q = 5/5`（`Q1` 返工/回滚 **1.3%**，`Q2` 14 天存活 **100.0%**）——**原始 `min(U, D, Q) = 3`**。
   - **诊断面板**：`I = 4/5`（`I1 98.1%` PR-shipped，`I5 0.987` 一次通过）、`C = 4/5`（`C1 52,546` tokens/单）。旧版强制“自己找活”的 `L (Self-Loop)` 已从默认评分体系中退役——自进化健康度由 `I` 覆盖，不再用空闲时长制造干扰分。
   - **安全否决保护**：当前 `overall = 0` **不再源于口径误伤**，而是因为过去 7 天内 `secret-leak` 门禁真实拦截了 **5 次不安全 diff**，触发了 7 天一票否决帽——从反面验证了刚性安全不变量正在按设计生效。

## 七、局限性与未来演进

结合 §4.4 的效度威胁与当前系统边界，下一阶段重点聚焦两项工作：

1. **跨仓库外部泛化验证**：早期协议曾在 `openbars`、`equity-research-platform` 上验证过交付生产力，但 v0.4.0 重构后主要在自身仓库完成 679 PR 验证，仍需在完全独立的外部多语言真实业务仓库中跑通长周期对照。
2. **Hunk 级 `Q2` 存活率与三层记忆 GC**：将 `Q2` 从文件级推进到 Hunk/AST 行级追踪，并为 Supervisor 记忆与按需 Skill 引入更细粒度的无收益自动淘汰机制（GC）。

## References（精选一手参考资料）

- **SoloSteward**：[`Liyuk/solosteward`](https://github.com/Liyuk/solosteward) · [系统架构规范](https://liyuk.github.io/solosteward/) · [v0.4.0 Release](https://github.com/Liyuk/solosteward/releases/tag/v0.4.0) · [v0.3.0 Release](https://github.com/Liyuk/solosteward/releases/tag/v0.3.0) · [Legacy Roundtable v0.2.3](https://github.com/Liyuk/solosteward/releases/tag/roundtable-v0.2.3)
- **学术论文与基准**：
  - `google-research/harness2` (*Harness²*): [arXiv:2610.14224](https://arxiv.org/html/2610.14224v1)
  - *Code Survival Multiverse Analysis*: [arXiv:2611.21784](https://arxiv.org/html/2611.21784v1)
  - *CompAct-Bench*: [arXiv:2611.25673](https://arxiv.org/abs/2611.25673)
  - *OpenHands (ICLR 2025)*: [arXiv:2407.16741](https://www.alphaxiv.org/abs/2407.16741)
- **代表性系统与一线工程实践**：
  - `coleam00/ai-software-factory` ([DECISIONS.md](https://github.com/coleam00/ai-software-factory/blob/main/DECISIONS.md)) · `vercel/eve` ([GitHub](https://github.com/vercel/eve)) · `multica-ai/multica` ([GitHub](https://github.com/multica-ai/multica), [CVE-2026-149510](https://app.opencve.io/cve/CVE-2026-149510)) · `paperclipai/paperclip` ([Releases](https://github.com/paperclipai/paperclip/releases))
  - `getpaseo/paseo` ([Guide](https://selfhostedworld.com/software/paseo)) · `slopus/happy-agent` ([GitHub](https://github.com/slopus/happy-agent)) · `nwverse/persona` ([GitHub](https://github.com/nwverse/persona)) · `MiniCodeMonkey/chief` ([GitHub](https://github.com/minicodemonkey/chief))
  - Steve Yegge (*Gas Town*): [Medium](https://steve-yegge.medium.com/welcome-to-gas-town-4f25ee16dd04) · Armin Ronacher (*Agent Psychosis*): [lucumr](https://lucumr.pocoo.org/2026/1/18/agent-psychosis/) · Augment Code: [Blog](https://www.augmentcode.com/blog/beyond-ai-coding-agents-how-we-built-augments-software-factory) · Larridin: [Blog](https://larridin.com/blog/ai-code-revert-rates)
