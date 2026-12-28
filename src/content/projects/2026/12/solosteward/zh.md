---
title: "SoloSteward — 7×24 个人自主工程管家"
description: "把 GitHub Issues 当唯一任务队列、用并行 git worktree 与独立审查闭环实现 7×24 无人值守交付与自升级的个人工程管家。"
createdAt: 2026-12-17
publishedAt: 2026-12-17
updatedAt: 2026-12-22
status: active
locale: zh-CN
translationStatus: original
translationKey: 2026/12/solosteward
draft: false
repositoryUrl: "https://github.com/Liyuk/solosteward"
websiteUrl: "https://liyuk.github.io/solosteward/"
highlight: "v0.4.0 · 679 PR 自举交付 · 零依赖 MCP"
hero:
  src: /images/projects/solosteward/hero.webp
  alt: "SoloSteward 等轴测架构示意图：中央守护节点将任务分发至三条并行隔离轨道，经独立审查门禁汇入固定发布节点。"
  caption: "SoloSteward 控制面与并行交付流水线示意：独立 worktree 轨道、异会话盲审门禁与原子发布。"
tags: [open-source, agent-systems, coding-agent, workflow, delivery, typescript]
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
5. **跨 Harness `fallbackChain` 与自适应路由（`standard` / `deep`）**
   支持有序跨 CLI/模型降级链（`pi`/`claude`/`codex`/`agy`/`grok`/`command`），配额耗尽或瞬时失败自动顺移；普通 `ss:go` 走 `standard`，`ss:complex` 或升级轮次自动路由至 `deep`（可在隔离 `ss/<N>` worktree 内启用子代理/蜂群）。
6. **只读审查断言、预算熔断与 1:1 Agent Skill / MCP**
   `reviewer` 执行前后强制校验 `git status` 与 `HEAD` 未被篡改；提供可配置的每 Lane 与每日预算熔断器（默认 `200` 次/天、`10M` tokens/天，可在 `.solosteward.yml` 覆盖）；新增 `.agents/skills/solosteward/SKILL.md` 与零依赖 `solosteward mcp` stdio 服务（`status`/`queue`/`inbox_send`/`chat`）。
7. **记忆单行压缩、worktree 自动清理与 macOS TCC 优化**
   持久化 Supervisor 自动将已关单压成单行索引以降低 `cache_read` 开销；完成/关单的 lane 自动删除旧 worktree 与已合并分支；`launchd-plist` 自动折叠 Homebrew Cellar 路径并预警 `~/Documents` 等 TCC 受保护目录。
8. **严格 TypeScript 模块化与原子自升级**
   17 个遗留 `runtime/lib/*.mjs` 全部收敛至严格 TS，4 个大文件拆分进 `cli/`、`lanes/`、`pipeline/`、`supervisor-control/`；合入后 `pinAfterMerge` 原子切换 `releases/current` 并在启动失败时自动回滚。
9. **重校准 `rt-bench`（`U+D+Q`）与盲评消融**
   总分收敛至 `U+D+Q`（`I`/`C` 作为独立诊断面板，旧版强制 `L` 自循环指标已退役），直接从原始账本与 Git 历史计算真实交付质量、成本与效率。

## 实证数据（v0.4.0 自我托管现场快照，2026-12-22）

`SoloSteward` 截至 **2026-12-22（v0.4.0）** 已累计合并 **679 个 PR**，其中 **645 个**由自主流水线分支（`rt/*` / `ss/*`）交付（`ss/*` 168 个）。

- **重校准 `rt-bench` 实测（2026-12-22）**：
  - **U 无人值守稳定性（3 / 5）**：`U1 MTBI` **128.3 h**（L5）、`U3` 人工重启 **0**（L5）、`U4` 冻结自恢复 **100.0%**（L5）
  - **D 自主决策（4 / 5）**：`D1` 介入 **0**（L5）、`D2` 最长等待 **0.0 h**（L5）、`D3` 自结算 **100.0%**（L5）、`D4` 回滚 **0.0%**（L5）、`D5` 循环合并 **98.7%**（L4）
  - **Q 交付质量（5 / 5）**：`Q1` 返工/回滚 **1.3%**（L5）、`Q2` 14 天存活 **100.0%**（L5）
  - **诊断面板**：`I = 4/5`（`I1 98.1%` PR-shipped、`I5 0.987` 一次通过）、`C = 4/5`（`C1 52,546` tokens/单）；旧版强制“自己找活”的 `L (Self-Loop)` 已正式退役，不再出现在默认评估中（自进化能力由 `I` 覆盖）。
  - **原始 `min(U, D, Q) = 3`**，`overall = 0`（因最近 7 天有 5 次 `secret-leak` 门禁真实拦截了不安全 diff，触发了 7 天安全一票否决保护——说明门禁按设计生效）。
- **效率跃迁（最近 300 个合并 PR 对比）**：从旧 `agy` 大文件时期（`20.3 PR/24h`，中位 PR→合并 **20.4 min**）切换至 **`pi` + 严格 TS 模块化架构** 后，吞吐提升至 **`119.0 PR/24h`（5.8×）**，中位 PR→合并降至 **9.0 min（快 2.3×）**，P75 降至 **15.8 min（快 3.6×）**，显式 Revert **0.00%**。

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
- **最新正式版**：[v0.4.0](https://github.com/Liyuk/solosteward/releases/tag/v0.4.0)（此前首个 SoloSteward 版：[v0.3.0](https://github.com/Liyuk/solosteward/releases/tag/v0.3.0)）
- **Roundtable 历史稳定版**：[roundtable-v0.2.3](https://github.com/Liyuk/solosteward/releases/tag/roundtable-v0.2.3)
- **开源协议**：MIT License
- **配套研究论文**：背后的控制面公理、22 款系统横评、517 PR Git 实证与 Steelman 反方压力测试，见页面下方关联的 Research 工作论文《个人 AI 软件工厂的五条工程公理》。
