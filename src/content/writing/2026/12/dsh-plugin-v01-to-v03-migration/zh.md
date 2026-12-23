---
title: "从 DSH 0.1 到 0.3：插件断代迁移实录"
seoTitle: "DSH 0.1 到 0.3 插件迁移实录"
description: "记录 @liyuk/dsh-quota-router 从 DSH 0.1.0-rc.8 迁移到 0.3.0-rc.2 时踩到的五个真实断代坑：schemastery .volatile() 与 SettingsForms 503、React 19 与 ui-slots 动态包、Cordis 4.2 remote.llm 注入、Plugins 页 flex 塌缩，以及 AgentLoop 与 skill 生命周期变化。"
locale: zh-CN
translationStatus: original
createdAt: 2026-12-14
publishedAt: 2026-12-14
updatedAt: 2026-12-14
draft: false
type: case-study
tags: [technology, agent-systems, developer-productivity]
translationKey: 2026/12/dsh-plugin-v01-to-v03-migration
primaryQuery: "DSH 插件 0.3.0 迁移指南"
searchIntent: howto
relatedQueries:
  - "DeepSeek Harness React 19 插件升级"
  - "dsh-settings volatile 503 错误"
  - "DSH ui-slots client 动态包迁移"
  - "DSH AgentLoop 0.3 插件适配"
takeaways:
  - "DSH 0.1 到 0.3 的断代坑主要藏在宿主运行期契约（schemastery .volatile() 过滤、remote.llm 显式注入、Plugins 页 flex 容器），单靠 TypeScript 编译和 mock 单测抓不出来。"
  - "SettingsForms.describe() 只投影显式标记 .volatile() 的字段，缺失时设置页直接报 503；宿主 rawConfig 也会包装响应式 cell，读取前必须先解包。"
  - "单测负责锁住策略逻辑和状态机，但装上去能不能用，必须进真实 DSH 宿主进程和真实浏览器走一遍独立设置页、Plugins 面板与明暗双主题。"
---

> 本文记录的是 `@liyuk/dsh-quota-router` 从 DSH `0.1.0-rc.8` 迁移到 `0.3.0-rc.2` 的实际过程，不是 DSH 官方升级手册。关于插件架构、host/client 边界和早期的稳定性问题，我在上一篇 [从能跑到可维护：我开发 DSH 插件时遇到的架构与稳定性问题](/writing/2026/08/dsh-plugin-architecture-stability/) 里写过；插件本身的功能与设计则见 [Quota Router v2 项目页](/projects/2026/12/quota-router-v2/)。

2026 年 12 月把 [Quota Router v2](/projects/2026/12/quota-router-v2/) 从 DSH `0.1.0-rc.8` 往 `0.3.0-rc.2` 迁的时候，我本来以为只是改几个依赖版本号、修一下类型报错的事。结果 `pnpm test` 全绿、TypeScript 编译一字不差地通过，装进真实 DSH web 端之后，设置页直接吐了一个 `503`，Plugins 里的配置面板缩成一条 `72px` 的细条，连模型目录都读不出来。

原因不复杂：从 `0.1` 到 `0.3`，DSH 并不是做了一次小版本迭代，而是把配置投影、前端运行时、Cordis 注入规则、会话存储拆包和 `AgentLoop` 生命周期全换了一遍。更麻烦的是，单元测试里 mock 出来的 `Settings`、`ctx` 和 `AgentLoop` 根本不会报错，只有把插件放进真正的宿主进程和浏览器里，这些断代差异才会一个一个冒出来。

下面按我实际撞上的顺序，把这五个核心坑和解法记下来，最后附一张 `0.1 → 0.3` 的迁移检查表。

---

## 一、`.volatile()` 响应式 cell 与 `SettingsForms.describe()` 503 陷阱

迁移后最先撞上的问题，是浏览器访问 `/_dsh/quota-router/settings` 时直接返回 `503`。

在 `0.1.0-rc.8` 里，插件只要在 `Config` schema 里把字段定义清楚，settings 服务端点就能正常读取和渲染表单。到了 `0.3.0-rc.2`，`@deepseek-ai/dsh-settings` 里的 `SettingsForms.describe()` 改了投影规则：**它只投影标记了 `.volatile()` 的顶层 `Config` 字段**。如果一个插件的 `Config` 顶层字段全都没标 `.volatile()`，`describe()` 会直接跳过整个插件，认为它没有可描述的表单 schema，于是请求打到 `/_dsh/quota-router/settings` 就返回 `503`。

我当时以为给每个顶层字段加上 `.volatile()` 就完事了。加上之后 `503` 确实消失了，但插件一启动，`apply(ctx, rawConfig)` 里的配置校验当场炸掉，抛出一条看起来莫名其妙的错误：

```text
transientFailureThreshold must be a positive integer
```

问题出在 `@deepseek-ai/schemastery` 和 Cordis 对 `.volatile()` 的运行时语义上。一旦在 `Config` 顶层字段上加了 `.volatile()`，Cordis 传给 `apply(ctx, rawConfig)` 的就不再是 `{ transientFailureThreshold: 3 }` 这样的原始值，而是一个带着 `Symbol(cosmokit.volatile.write)` 的响应式 cell 对象（带有 `.get()` 方法）。代码里如果直接拿 `rawConfig.transientFailureThreshold` 去做 `Number.isInteger()` 或范围判断，拿到的其实是一个 cell 对象，校验自然当场失败。

所以两边必须同时改，缺一不可：

1. 在 `Config` 定义的顶层字段上全部标注 `.volatile()`，让 `SettingsForms.describe()` 能够投影出表单；
2. 在 `resolveConfig(rawConfig)` 入口处加一层 `unwrapVolatile()`，把可能存在的响应式 cell 解包成原始值再进后续校验和逻辑。

解包函数本身不长，核心就是认出带 `get()`（以及 `Symbol.for('cosmokit.volatile.write')` 标记）的 cell 对象：

```ts
const VOLATILE_WRITE = Symbol.for('cosmokit.volatile.write');

function unwrapVolatileValue(value: unknown): unknown {
  if (
    value !== null &&
    typeof value === 'object' &&
    typeof (value as { get?: unknown }).get === 'function' &&
    (VOLATILE_WRITE in value || Object.keys(value).length === 0)
  ) {
    return (value as { get: () => unknown }).get();
  }
  return value;
}

export function unwrapVolatileConfig<T extends Record<string, unknown>>(
  raw: T,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(raw)) {
    out[key] = unwrapVolatileValue(val);
  }
  return out;
}
```

这里有一个很容易忽略的细节：如果你用 `vi.fn()` 或手写 plain object 在单元测试里喂给 `resolveConfig()`，测试会一路绿灯，永远测不出 `.volatile()` 传进来的是 cell。至少要补一条专门传 `{ get: () => 3 }` 的单测，并配合真实 DSH 进程打开 `/_dsh/quota-router/settings` 验证一次。

---

## 二、React 18 → React 19、动态客户端包与 `remote.llm` 显式注入

前端和客户端运行时的升级，一口气带来了四个连环报错。

### 1. React 19.3 移除全局 `JSX` 命名空间

DSH 0.3 的 Web/Desktop 壳切到了 React 19.3。升级 `@types/react` 到 19 之后，原来的组件返回值类型 `(): JSX.Element` 全部报错，因为 React 19 移除了全局 `JSX` 命名空间。

改法很机械，每个用到 `JSX.Element` 的 `.tsx` 文件显式加上：

```ts
import type { JSX } from 'react';
```

### 2. `@deepseek-ai/dsh-client-ui-slots` 变成动态包

在 0.1 里可以直接从 `@deepseek-ai/dsh-client-ui-slots` 根路径导入客户端槽位工具。到了 0.3，`@deepseek-ai/dsh-client-ui-slots` 变成了 `immediately: true` 的动态包，客户端代码如果还引用根路径，打包或运行时加载会出问题。

客户端入口必须切到子路径：

```ts
import { ... } from '@deepseek-ai/dsh-client-ui-slots/client';
```

### 3. `@deepseek-ai/dsh-client-runtime` 的版本号陷阱

升级 `package.json` 时，最直觉的做法是把所有 `@deepseek-ai/dsh-*` 依赖统一写成 `^0.3.0-rc.2` 或 `0.3.0-rc.2`。但在 npm 上，`@deepseek-ai/dsh-client-runtime` 发布的对应版本是 **`0.1.1-rc.2`**，并不存在 `0.3.0-rc.2`。

正如我在上一篇 [架构与稳定性文章](/writing/2026/08/dsh-plugin-architecture-stability/) 里提过的，DSH 各个子包的版本号从来不是铁板一块的。写 `package.json` 之前先用 `npm view <pkg> versions --json` 看一眼实际发版记录，能省掉不少无谓的安装报错。

### 4. Cordis 4.2 下必须显式注入 `'remote.llm'`

Quota Router 的 Web 设置页需要读取 DSH 原生的模型目录来做自动补全和候选校验，以前直接在客户端通过 `ctx.remote.llm` 就能拿到。升到 Cordis 4.2 后，页面一打开就报错：

```text
cannot get property "remote.llm" without inject
```

Cordis 4.2 对服务访问收紧了依赖声明，哪怕是挂在 `remote` 下的子属性，只要没有在客户端插件的 `inject` 数组里显式声明，运行时就会直接拦截。修复方式是在客户端导出里把 `'remote.llm'` 加上：

```ts
export const inject = ['remote.llm', /* 其他依赖 */] as const;
```

---

## 三、Plugins 页组件配置容器塌缩与 `light-dark()` 主题适配

功能都跑通之后，我在浏览器里点开 **Plugins → Quota Router → 配置**，看到的却是一个只有 `72px` 宽的竖长条，所有表单控件被挤得完全没法看。但从顶部或侧边栏的独立 Settings 入口进去，页面又是正常的。

查了 DOM 才发现，DSH 从 `v0.2.2-rc.3+` 开始，把插件设置入口同时挂到了 **Plugins 页的组件配置视图**里。独立 Settings 页的外层容器本身有宽度撑开，而 Plugins 页里的组件配置视图外层是一个 **flex 容器**。插件自己的 `<main>` 如果只靠常规块级流，没有显式声明 flex 子项尺寸，在 flex 容器里就会被压缩到内容最小宽度——也就是 `72px`。

解决办法是在插件设置页的 `<main>` 容器上加上完整的 flex 伸展与最小宽度约束：

```css
.qr-settings-main {
  width: 100%;
  min-width: 0;
  flex: 1 1 auto;
}
```

`min-width: 0` 和 `flex: 1 1 auto` 缺一个都不行：没有 `flex: 1 1 auto`，容器在行内 flex 下不会主动撑满剩余空间；没有 `min-width: 0`，遇到长模型 ID 或长路径时又会把父容器撑破。

另一个视觉坑出现在深色模式下。0.1 时代不少插件会随手写死 `#ffffff` 背景或浅粉色危险按钮（比如重置/清空按钮），在 DSH 0.3 支持完整明暗主题切换后，切到暗色模式会出现极其刺眼的纯白卡片和粉底按钮。

与其自己维护一套 `data-theme` 监听或重复写两套颜色变量，不如直接复用宿主暴露的 CSS 语义变量，需要自定义微调的地方用标准 CSS 的 `light-dark()` 函数：

```css
.qr-card {
  background: var(--dsh-surface-1, light-dark(#ffffff, #181a1f));
  border: 1px solid var(--dsh-border, light-dark(#e5e7eb, #2c313c));
}

.qr-danger-btn {
  background: light-dark(#fee2e2, rgba(239, 68, 68, 0.16));
  color: light-dark(#b91c1c, #fca5a5);
}
```

这样既能跟着 DSH 宿主主题实时切换，也不会在暗色模式下留下刺眼的亮色补丁。

---

## 四、Host 与 `AgentLoop` 生命周期变化

客户端和设置页之外，host 侧的几个底层 API 也发生了结构性调整：

1. **创建 Agent 的入口变更**：旧版里常用的 `loop.create(...)` 在 0.3 中被 `ctx.agents.create(...)` 替代。
2. **Session 包拆成三个独立包**：原来的会话相关能力被拆为 `@deepseek-ai/dsh-session-store`、`@deepseek-ai/dsh-session-data` 和 `@deepseek-ai/dsh-session-projection`。如果你的插件需要订阅或投影会话状态，需要按职责重新核对导入路径和 peerDependencies。
3. **`agent/request` 对模型一致性的严格校验**：这是路由类插件最需要小心的变化。0.3 的 `agent/request` 对请求体里的模型标识与会话当前选中模型之间做了更严格的一致性校验；路由切换模型不能只改一处字段，需要配合 `agent.model.select()` 与单参数签名的 `installModelSelection(agent.ctx)` 来完成模型选择状态同步（旧版的双参数签名已废弃）。
4. **随包附带 Skill 的可选注册**：Quota Router v2 自带了 `configure-quota-router` 引导 Skill，但插件不能假设所有运行环境都装了 `@deepseek-ai/dsh-skill`（比如纯 headless 跑任务的场景）。在 0.3 里，标准做法是在 `package.json` 的 `peerDependenciesMeta` 中将 `@deepseek-ai/dsh-skill` 标为 `optional: true`，在 host 里通过 `BUNDLED_SKILL_RANK` 可选服务来注册随包附带的 Skill。这样有 skill 环境时自动上线引导能力，无 skill 环境时插件也能正常启动，不会因为缺少 peer 依赖直接挂掉。

---

## 五、给插件作者的 0.1 → 0.3 迁移检查表

如果你也在把一个 DSH 0.1 插件往 0.3 迁，可以按这张表逐项核对，基本能避开大部分“编译通过但跑不起来”的坑：

| 检查项 | 0.1 常见写法 | 0.3 要求 / 对应改法 | 失败时的典型表现 |
| --- | --- | --- | --- |
| `Config` schema 顶层字段 | 普通 `Schema.number()` / `Schema.string()` | 顶层字段加 `.volatile()` | `/_dsh/<plugin>/settings` 返回 `503` |
| `apply(ctx, rawConfig)` | 直接读取并校验 `rawConfig` | 入口先做 `unwrapVolatileConfig()` 解包 | 启动报类型校验失败（拿到 cell 对象） |
| React 类型与 JSX | 依赖全局 `JSX.Element` | 升级 React 19.3，显式 `import type { JSX } from 'react'` | TypeScript 编译报找不到 `JSX` |
| UI Slots 导入路径 | `@deepseek-ai/dsh-client-ui-slots` | 改为 `@deepseek-ai/dsh-client-ui-slots/client` | 动态包加载或 slot 注册失败 |
| `dsh-client-runtime` 版本 | 跟随主版本号写 `0.3.0-rc.2` | 对齐 npm 实际版本 `0.1.1-rc.2` | `pnpm install` 找不到包版本 |
| `ctx.remote.llm` 访问 | 直接读取 | 客户端 `inject` 显式加入 `'remote.llm'` | `cannot get property "remote.llm" without inject` |
| 设置页 `<main>` 布局 | 默认块级宽度 | `width: 100%; min-width: 0; flex: 1 1 auto;` | Plugins 页组件配置视图塌缩成 `72px` |
| 暗色模式颜色 | 写死亮色 hex | 宿主 CSS 变量 + `light-dark(...)` | 暗色模式出现纯白底或浅粉按钮 |
| Agent 创建与选模 | `loop.create` / 旧双参数签名 | `ctx.agents.create`、`agent.model.select()`、`installModelSelection(agent.ctx)` | 模型一致性校验失败或运行报错 |
| 随包 Skill 注册 | 强依赖或手动挂载 | `@deepseek-ai/dsh-skill` 标 `optional: true` + `BUNDLED_SKILL_RANK` | headless / 无 skill 环境启动失败 |

---

## 最后：为什么必须做真实浏览器与宿主实机验收

这次迁移最深的体会不是上面某一个具体 API 怎么改，而是**单元测试里的 mock 已经越来越无法代表真实的 DSH 宿主行为**。

在 `@liyuk/dsh-quota-router` 的迁移过程中，所有核心路由策略、峰谷时段计算、预算护栏和失败分类的单测在改完类型后就全绿了；甚至 mock 了 `Settings` 服务的测试也全绿。但放到真实环境里：

- mock 的 `Settings` 不会模拟 `SettingsForms.describe()` 只投影 `.volatile()` 字段的过滤逻辑，也就测不出 `503`；
- mock 的 `rawConfig` 不会自动包一层带 `Symbol(cosmokit.volatile.write)` 的响应式 cell，也就测不出解包缺失；
- jsdom / 组件单测里没有 Plugins 页外层的 flex 父容器，也就根本看不见 `72px` 的窄条塌缩和暗色模式下的刺眼白底。

对 DSH 插件来说，单测负责锁住纯策略逻辑和状态机，真正决定“装上去能不能用”的最后一公里，必须在真实的 DSH host 进程和真实浏览器（分别点开独立 Settings 页、Plugins 组件配置页、明暗两种主题）里走一遍。省掉这一步，很多断代变更要等到用户装上插件后才会第一次暴露。
