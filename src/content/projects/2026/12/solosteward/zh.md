---
title: "SoloSteward — 7×24 个人自主工程管家"
description: "把 GitHub Issues 当唯一任务队列、用并行 git worktree 与独立审查闭环实现 7×24 无人值守交付与自升级的个人工程管家。"
createdAt: 2026-12-17
publishedAt: 2026-12-17
updatedAt: 2026-12-17
status: active
locale: zh-CN
translationStatus: original
translationKey: 2026/12/solosteward
draft: false
repositoryUrl: "https://github.com/Liyuk/solosteward"
websiteUrl: "https://liyuk.github.io/solosteward/"
highlight: "7×24 自主工程管家 · 574 PR 自举交付"
hero:
  src: /images/projects/solosteward/hero.webp
  alt: "SoloSteward 等轴测架构示意图：中央守护节点将任务分发至三条并行隔离轨道，经独立审查门禁汇入固定发布节点。"
  caption: "SoloSteward 控制面与并行交付流水线示意：独立 worktree 轨道、异会话盲审门禁与原子发布。"
tags:
  - AI Agents
  - Autonomous Engineering
  - GitHub Automation
  - TypeScript
  - Node.js
relatedResearch:
  - 2026/12/solosteward-ai-software-factory-research
seoTitle: "SoloSteward：7×24 个人自主工程管家"
primaryQuery: "SoloSteward 个人自主工程管家"
searchIntent: project
relatedQueries:
  - "GitHub Issues 自动化交付流水线"
  - "git worktree 并行 AI Coding"
  - "无人值守代码审查与自升级"
---

> **一句话定位**：不是团队看板，也不是多模型聊天室。**SoloSteward** 是运行在你自己机器上的 7×24 个人工程管家——把 GitHub Issues 变成可追踪、可审查、可自动合入并自升级的软件交付流水线。

## 为什么做 SoloSteward？

单次 Coding Agent（Claude Code、Codex CLI、pi 等）在终端里非常强，但关掉窗口就停；云端黑盒代理脱离本地环境与权限边界；面向团队的 Multi-Agent 看板又带有过重的 Web 运维与协作仪式。

**个人开发者真正缺的，是一个能在后台安静“守夜”的工程管家：**

- 白天在 GitHub 上丢进几个描述清楚的 Issue（打上 `ss:go`），晚上它自己拆解、写代码、跑测试、发 PR、等 CI、换独立会话做代码审查、修复问题、Squash Merge，最后连同自身的新版本也自动 pin 升级。
- 遇到异常或边界问题时，先在持久化会话内翻日志自解；只有真正需要拍板时才用 `ss:ask` 附带默认选项和 24h 超时兜底来问你，不把整个队列卡死。

## 系统架构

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

## 核心能力全景

1. **多管家与多仓库拓扑（`1:N` Supervisor，`1:M` 项目所有权）**
   一台机器可运行多个隔离的命名 Supervisor（`solosteward supervisor add/bind`），各自拥有独立的 `~/.solosteward/` 会话记忆与收发箱，同时托管多个仓库；目标仓库根目录只需一个 `.solosteward.yml`，运行态、账本与 worktree 全部外置，保持仓库零污染。
2. **需求自动拆解与无冲突并行**
   打上 `ss:requirement` 的大型需求自动拆分为带 `Files:` 边界的子 Issue；3–4 条并行 lane 在各自独立的 `ss/<N>` git worktree 上推进，按文件范围避让冲突。
3. **7 阶段断点可续跑流水线**
   每条 lane 按 `implement → local-check → pr → ci-wait → review → fix（最多 3 轮）→ squash merge` 推进；任何时候进程崩溃或重启，直接从 GitHub 已有分支/PR 状态断点续跑，不重复认领、不丢阶段。
4. **强制独立审查与信息卫生门禁**
   代码硬性校验通过 `review` 的 `RoleResult` 必须来自与当前 `head` 作者/修复者不同的 `runId`，杜绝自写自审；模型输入与评论输出前自动剥离 HTML 注释并经脱敏（`redact.ts`）与泄露门禁（`check:leaks`）拦截。
5. **配额自保与三段式模型升级**
   开工前探测 CLI 5 小时/周配额，低于阈值自动挂起等待重置；可重试错误切 `fallbackModel`，同一 Issue 连续失败 2 轮自动升级至 `escalationModel`。
6. **会话内自解优先 + 有界异步升级 + 双向对话**
   持久化 Supervisor 保留跨唤醒记忆，遇阻先查日志尝试自解；不可逆或范围抉择才镜像为 `ss:ask`（带 `Options`、`Default` 与 `Timeout: 24h`）；日常可通过 `solosteward chat`、交互式 REPL 或 `inbox` / `outbox` 直接指挥管家。
7. **原子自升级与启动失败回滚**
   合入 `main` 后通过 `pinAfterMerge` 在空闲间隙原子切换 `releases/current` 并触发平滑重启；若新版本触发启动失败计数器，自动切回上一稳定版本并标记阻塞。
8. **Harness 无关与跨平台 7×24 守护**
   内置 `claude`、`codex`、`pi`、`agy`、`grok` 与通用 `command` 模板适配器（只要有 CLI 即可接入）；原生支持一键生成 macOS `launchd-plist` 与 Linux `systemd-unit`。
9. **内建反刷分基准与盲评消融**
   自带从原始账本与 GitHub 历史计算的 `rt-bench` 与提示词盲评工具 `prose-ablation`，用真实数据而不是感觉驱动架构演进。

## 实证数据（自我托管现场快照）

`SoloSteward` 从早期 `roundtable-work` 起就一直在自己开发自己，截至 **2026-12-17**：

- **累计交付**：仓库已累计合并 **574 个 PR**，其中 **542 个**由自主流水线分支（`rt/*` / `ss/*`）自动完成交付与合并。
- **实时 `rt-bench` 核心指标（2026-12-17）**：
  - **平均无人工干预间隔（U1 MTBI）**：**120.1 h**（Level 5 目标 ≥72 h）
  - **人工重启调度次数（U3）**：**0 次**（Level 5 目标 0）
  - **冻结自恢复率（U4）**：**100.0%**（Level 4）
  - **7 天内回滚率（D4）**：**0.0%**（Level 5 目标 ≤2%）
  - **循环自主合并占比（D5）**：**100.0%**（Level 5 目标 100%）

*(注：旧版 `Roundtable Work` 的最终稳定快照仍保留在分支 [`release/roundtable-v0.2`](https://github.com/Liyuk/solosteward/tree/release/roundtable-v0.2) 与 Release [`roundtable-v0.2.3`](https://github.com/Liyuk/solosteward/releases/tag/roundtable-v0.2.3)。)*

## 5 分钟快速上手

需要 **Node.js 24**、已登录的 **GitHub CLI（`gh`）**，以及任意一个本地 Coding CLI（如 Claude Code、Codex、pi）。

```bash
git clone https://github.com/Liyuk/solosteward.git
cd solosteward
node bin/solosteward.ts install --sha "$(git rev-parse HEAD)" --repo .
node bin/solosteward.ts add /path/to/your/repo

# macOS 7×24 守护（Linux 可改用 `systemd-unit`）
node bin/solosteward.ts launchd-plist --global --log-dir ~/.solosteward/logs > ~/Library/LaunchAgents/io.solosteward.supervisor.plist
launchctl bootstrap "gui/$(id -u)" ~/Library/LaunchAgents/io.solosteward.supervisor.plist

node bin/solosteward.ts status
node bin/solosteward.ts chat "当前队列里有什么任务？"
```

在目标仓库放入 `.solosteward.yml`（仓库 `docs/examples/` 下已提供 `solosteward-claude.yml`、`solosteward-codex.yml`、`solosteward-pi.yml` 开箱即用模板）；整个目标仓库只需这一份配置文件，运行态账本与 worktree 全部外置在 `~/.solosteward/`：

```yaml
# .solosteward.yml (目标仓库唯一需要的文件)
repo: owner/repo
defaultBranch: main
harness: claude # 或 codex / pi / agy / grok / command
maxLanes: 3
localCheck: "npm test"
pinAfterMerge: false
```

## 与其他方案的定位对比

| 维度 | SoloSteward | 单次 Coding CLI（Claude Code / Codex） | 团队级 AI 看板平台 | 多 Agent 聊天框架 |
|---|---|---|---|---|
| **运行形态** | 宿主机 7×24 常驻守护 + 持久化 Supervisor | 交互式单会话，关窗即停 | 重型 Web 看板 + 多人权限流 | 内存态对话编排库 |
| **任务队列** | GitHub Issues（`ss:go` / `ss:wip` / `ss:ask`） | 人工逐轮下发 Prompt | 自建 Ticket 系统 | 代码内硬编码任务图 |
| **代码隔离与审查** | 并行 git worktree + 强制不同 `runId` 独立审查 + CI | 共享工作区、自写自审 | 视具体平台而定 | 普遍缺少 Git/CI 门禁 |
| **自升级与恢复** | `pinAfterMerge` 自动发布与失败回滚 | 无 | 平台统一升级 | 无 |

## 相关链接

- **GitHub 仓库**：[Liyuk/solosteward](https://github.com/Liyuk/solosteward)
- **系统架构规范（GitHub Pages）**：[liyuk.github.io/solosteward](https://liyuk.github.io/solosteward/)
- **首个 SoloSteward 正式版**：[v0.3.0](https://github.com/Liyuk/solosteward/releases/tag/v0.3.0)
- **Roundtable 历史稳定版**：[roundtable-v0.2.3](https://github.com/Liyuk/solosteward/releases/tag/roundtable-v0.2.3)
- **开源协议**：MIT License
- **配套研究论文**：背后的控制面公理、22 款系统横评、517 PR Git 实证与 Steelman 反方压力测试，见页面下方关联的 Research 工作论文《个人 AI 软件工厂的五条工程公理》。
