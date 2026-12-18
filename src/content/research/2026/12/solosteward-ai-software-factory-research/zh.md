---
title: "个人 AI 软件工厂的五条工程公理：2025–2026 生态反思、控制面设计与 SoloSteward 574 PR 自举实证"
description: "围绕五条可证伪的工程论点（控制面动力学、去看板化、注意力信噪比、成本与规则下沉、安全自进化），结合 22 款系统横评、arXiv 实证与 SoloSteward 574 个自举 PR 的九大核心机制，论证个人 7×24 工程管家的系统边界。"
createdAt: 2026-12-17
publishedAt: 2026-12-17
updatedAt: 2026-12-17
version: "0.1"
status: working-paper
locale: zh-CN
translationStatus: original
translationKey: 2026/12/solosteward-ai-software-factory-research
draft: false
repositoryUrl: "https://github.com/Liyuk/solosteward"
tags:
  - AI Software Factory
  - Autonomous Coding Agents
  - Systems Architecture
  - Light Factory
  - Benchmark
  - SoloSteward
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
---

## Abstract（摘要）

2025 至 2026 年间，AI 编码系统跨越了“单函数补全”的门槛，进入**软件工厂运行模型（Operating-Model Software Factory）**的竞争周期。然而，行业的一线实践却不断给出反直觉的教训：全无人工读码的“黑灯工厂（Dark Factory）”在运行 3–4 个月后出现难以调试的代码库退化；全员推广无限循环的 Coding CLI 在 4 个月内烧光年度预算；重型团队看板则在独立开发者场景下制造了比编码本身更重的运维与状态同步负担。

本文基于对 2025–2026 年 **22 款代表性系统**的源码与实证拆解、`google-research/harness2`（`arXiv:2610.14224`）等前沿论文的消融数据，以及 **SoloSteward**（[`Liyuk/solosteward`](https://github.com/Liyuk/solosteward)，前身为 `roundtable-work`）仓库内 7 篇核心架构讨论（Discussions `#106`、`#172`、`#397`、`#478`、`#551`、`#732`、`#878`）和截至 **2026-12-17 累计 574 个已合并 PR（其中 542 个由自动化流水线交付）** 的自举实证，提炼出个人 7×24 自主工程管家的**五条工程公理**，并完整给出其九大核心控制面机制与评估范式修正。

## 一、核心论点总览：五条打破行业幻觉的工程公理

在展开具体系统与数据之前，先把本研究最终收敛出的五条核心观点摆在台面上——它们几乎全部与 2025 年“只要把最强模型放进 `while` 循环就能自动造软件”的早期乐观叙事相反：

1. **控制面动力学公理**：自主编码的瓶颈已从“模型智商”转移到**控制面动力学**——决定系统上限的不是换更贵的模型，而是**裁判不可变性、跨会话独立性与状态外置**。
2. **反共识定位公理**：个人开发者不需要“AI 团队看板（Fleet UI）”，也不需要“多 Agent 聊天室”；个人场景下的帕累托最优解，是一个**零额外数据平面、无头常驻的 Git/CLI 状态机**。
3. **注意力经济学公理**：在个人软件工厂里，**人类注意力信噪比（SNR）远比 PR 吞吐量稀缺**；强迫 Agent 在空闲期自己找活（Self-Loop）不仅浪费 Token，更是在用低价值 Diff 污染维护者的注意力。
4. **成本与规则下沉公理**：多模型协作省钱的前提不是“把作者换成便宜模型”，而是**严禁高阶编排者替低阶执行者读大文件**，以及**把确定性规则从散文 Prompt 下沉到代码、Hook 与按需 Skill**。
5. **安全自进化公理**：可靠的系统自升级绝不是“让 Agent 直接修改正在运行的引擎”，而是**变更走 PR 过 CI + 发布层原子 Pin 切换 + 启动失败计数器自动回滚**。

## 二、五条公理的行业实证与竞品对照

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

## 三、SoloSteward 完整系统设计与九大核心机制

围绕上述五条公理，结合仓库 Discussions `#106`、`#172`、`#397`、`#478`、`#551`、`#732`、`#878` 的长期演进，SoloSteward v2 构建了一套完整、自洽的个人工程管家控制面：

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

这套系统在实际运行中落地了 **九大核心工程机制**：

1. **多管家与多仓库拓扑（`1:N` Supervisor，`1:M` 项目所有权）**：一台机器可注册多个命名 Supervisor（`solosteward supervisor add/bind`），各自拥有物理隔离的 `~/.solosteward/` 会话状态、记忆与收发箱，同时托管多个仓库；目标仓库根目录只需放置一个 `.solosteward.yml`（零侵入、零运行态污染）。
2. **需求自动拆解与无冲突并行调度**：打上 `ss:requirement` 与 `ss:go` 的大型需求由 `splitter` 角色自动拆分为带有明确 `Files:` 边界的子 Issue；调度器根据 `Files:` 避免 3–4 条并行 `ss/<N>` worktree lane 互相踩文件，从源头减少合并冲突。
3. **7 阶段断点可续跑流水线**：每条 lane 严格推进 `implement → local-check → pr → ci-wait → review → fix（最多 3 轮）→ squash merge`。任何时刻遇到崩溃、重启或主机休眠，lane 复活后直接读取 GitHub 上已有的分支与 PR 状态断点续跑，绝不重复认领或丢失阶段。
4. **防审查腐化与信息卫生门禁**：代码层强制校验通过 `review` 的 `RoleResult` 必须来自与当前 `head` 实现者/修复者完全不同的 `runId`；审查只读默认分支的契约基线；模型输入与 GitHub 评论输出前自动剥离 HTML 注释并经过 `redact.ts` 脱敏与 `check:leaks` 拦截，严禁泄露凭证或本机路径。
5. **配额自保与三段式模型阶梯**：开工前调用 adapter 的 usage 探测（5 分钟缓存），当 5 小时或周剩余配额低于安全阈值（如 20% / 15%）时自动暂停新 lane 认领并记录等待重置；遇到可重试错误切 `fallbackModel`，同一 Issue 连续失败 2 轮自动升级至 `escalationModel`。
6. **会话内自解优先 + 有界异步升级 + 双向交互**：持久化 Supervisor 保留跨唤醒记忆，遇到阻塞先翻日志与 CI 状态尝试自解（`unblock`）；确实需要人拍板时才镜像成 `ss:ask` 并强制给出 `Options`、`Default` 与 `Timeout: 24h`；日常可通过 `solosteward chat`、交互式 REPL 或 `inbox` / `outbox` 直接与管家对话。
7. **原子自升级与失败回滚**：当配置了 `pinAfterMerge: true` 的仓库有 PR 合入 `main` 时，宿主机包装器等待所有 lane 处于安全间隙，将 `releases/current` 切换至新提交并以退出码 `75` 触发 `launchd`/`systemd` 平滑重启；若新版本连续触发启动失败计数器，自动回滚到 `previous` pin 并将对应 Issue 标记阻塞。
8. **Harness 无关与跨平台托管**：内置 `claude`、`codex`、`pi`、`agy`、`grok` 以及通用 `command` 模板适配器，只要能跑通命令行就能接入；提供一键生成 macOS `launchd-plist` 与 Linux `systemd-unit` 的 7×24 部署命令。
9. **内建反刷分基准与盲评消融**：自带 `rt-bench`（直接读取原始账本与 GitHub 历史，剔除空闲期计算有效 MTBI）与 `prose-ablation`（通过盲评裁判验证提示词删改的真实收益，防止盲目堆 Prompt）。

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

这个**“交付稳定性全面跃升（`U1=120.1h`、`U3=0`、`D4=0%`、`D5=100%`），严苛总分却仍是 0”**的反差，恰好实证了前文公理三的正确性：

> **对于个人 7×24 工程管家而言，旧口径下的“自己找活（L：要求周空闲 ≤1h、自产占比 ≥40%）”与重型“自我迭代对照实验（I4：每次改流程做 7 天预注册实验）”不仅不是刚需，强求它们反而会诱发算力浪费与注意力污染。**

因此，本研究建议将个人工程管家的核心评估范式正式收敛为 **`U + D + Q`**：

- **U（无人值守稳定性）**：有效 MTBI、零人工重启、冻结自恢复；
- **D（低打扰自主决策）**：每合并 PR 人工介入次数、`ss:ask` 误报率、循环合并占比、低回滚率；
- **Q（交付质量与存活率）**：一次通过率、14 天代码存活率与返工率；
- 而将 **L** 收缩为**事件驱动的防御性维护**（CI 变红、同一报错复发 ≥3 次、外部 Issue 预分诊），把空闲期的安静待命正名为系统应有的低噪美德。

## 五、局限性与未来演进

当前系统仍存在三项明确边界，也是下一阶段的研究重点：

1. **跨仓库外部泛化验证**：早期协议曾在 `openbars`、`equity-research-platform` 上验证过交付生产力，但 v2 重构后主要在自身仓库完成 574 PR 验证，仍需在完全独立的外部真实业务仓库中长期跑通对照（测试 `.solosteward.yml` 与内置 `claude` / `codex` / `pi` preset 的零配置迁移）。
2. **跨 Harness 自动降级链与无状态 Supervisor 兜底**：将单 CLI 内切模型升级为跨 CLI 配额降级链（如主力 CLI 配额耗尽自动切到备用 CLI），并对不支持原生会话续接的轻量 CLI 自动降级为“新进程 + 结构化交接注入”。
3. **三层记忆分离与防膨胀 Skill 闭环**：将 Supervisor 记忆切分为“只读老板宪章层 / 实时动态工作集 / 项目级情景记忆”，到达上下文阈值时执行结构化 Handoff 重置（参考 `CompAct-Bench` 保真原则）；同时让 Skill 沉淀完全由宿主机故障统计触发、按路径/角色限制 Top-2 按需注入，并引入 14 天无收益自动淘汰机制（GC），从机制上杜绝 Skill 注入爆炸。

## References（精选一手参考资料）

- **SoloSteward**：[`Liyuk/solosteward`](https://github.com/Liyuk/solosteward) · [系统架构规范](https://liyuk.github.io/solosteward/) · [v0.3.0 Release](https://github.com/Liyuk/solosteward/releases/tag/v0.3.0) · [Legacy Roundtable v0.2.3](https://github.com/Liyuk/solosteward/releases/tag/roundtable-v0.2.3)
- **学术论文与基准**：
  - `google-research/harness2` (*Harness²*): [arXiv:2610.14224](https://arxiv.org/html/2610.14224v1)
  - *Code Survival Multiverse Analysis*: [arXiv:2611.21784](https://arxiv.org/html/2611.21784v1)
  - *CompAct-Bench*: [arXiv:2611.25673](https://arxiv.org/abs/2611.25673)
  - *OpenHands (ICLR 2025)*: [arXiv:2407.16741](https://www.alphaxiv.org/abs/2407.16741)
- **代表性系统与一线工程实践**：
  - `coleam00/ai-software-factory` ([DECISIONS.md](https://github.com/coleam00/ai-software-factory/blob/main/DECISIONS.md)) · `vercel/eve` ([GitHub](https://github.com/vercel/eve)) · `multica-ai/multica` ([GitHub](https://github.com/multica-ai/multica), [CVE-2026-149510](https://app.opencve.io/cve/CVE-2026-149510)) · `paperclipai/paperclip` ([Releases](https://github.com/paperclipai/paperclip/releases))
  - `getpaseo/paseo` ([Guide](https://selfhostedworld.com/software/paseo)) · `slopus/happy-agent` ([GitHub](https://github.com/slopus/happy-agent)) · `nwverse/persona` ([GitHub](https://github.com/nwverse/persona)) · `MiniCodeMonkey/chief` ([GitHub](https://github.com/minicodemonkey/chief))
  - Steve Yegge (*Gas Town*): [Medium](https://steve-yegge.medium.com/welcome-to-gas-town-4f25ee16dd04) · Armin Ronacher (*Agent Psychosis*): [lucumr](https://lucumr.pocoo.org/2026/1/18/agent-psychosis/) · Augment Code: [Blog](https://www.augmentcode.com/blog/beyond-ai-coding-agents-how-we-built-augments-software-factory) · Larridin: [Blog](https://larridin.com/blog/ai-code-revert-rates)
