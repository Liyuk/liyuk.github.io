---
title: 两个零构建网页游戏：引擎选型、复用与解耦
seoTitle: 两个零构建网页游戏的引擎选型、复用账本与解耦
description: 两个题材迥异的网页游戏各自养了一层很薄的 engine/；真正复用下来的不是大而全的代码库，而是大约 350 行原样工具、分层习惯与无头测试。
locale: zh-CN
translationStatus: original
createdAt: 2027-01-02
publishedAt: 2027-01-02
type: case-study
draft: false
tags: [game-dev, architecture, engineering, systems-design, frontend]
translationKey: 2027/01/dual-game-zero-build-engine-design
primaryQuery: "零构建 网页游戏引擎 架构设计"
searchIntent: compare
relatedQueries:
  - "JS 游戏引擎 解耦 复用"
  - "Native ESM JSDoc 游戏开发"
  - "确定性 PRNG 蒙特卡洛 数值仿真"
---

先写一个武侠 RPG，再马上写一个完全不相干的家族世代模拟游戏——说白了，这其实是我偷懒，想顺便验证之前拆出来的架构分离程度，到底能不能撑住开发另一种类型的游戏。之前确实做了不少调研，纠结要不要上 Godot 或 Phaser 这类重引擎；跟 AI 反复推演约束后，我自己拍了板：**既然核心不是重渲染，不如轻量化搞。**

把这两套代码放在一起盘行数时，我自己也愣了一下：**[《一世之尊》水墨江湖网页 RPG](/projects/2027/01/yishizhizun-game/)** 早期游戏脚本接近两万行，抽出来的 `engine/` 只有 **3,389 行**；而 **[《世代家谱物语》（Clan Chronicle）](/projects/2027/01/clan-chronicle/)** 的 `game/` + 前端合计 8,904 行，它的 `engine/` 是按同一分层重新捏出来的（不是整仓搬过去），只有 **1,412 行**。

我自己第一眼也觉得这个 `engine/` 薄得不像引擎。但回头看，我做的模式都很简单，没有大量的渲染计算，核心只在任务编排、随机性系统、策略逻辑和数值模拟。渲染、排版、输入、动画和音频这些脏活累活，浏览器本身（DOM + CSS + SVG + Leaflet/PixiJS + Web Audio）已经扛完了。

## 一、技术选型：为什么不引入重引擎

做网页游戏，最常见的默认答案无非两条：Vite + React + TypeScript，或者直接换 Godot / Phaser。按我的真实约束比了一遍：

1. **零构建 Native ESM + JSDoc `@ts-check`（最终选择）**：浏览器用 `python3 -m http.server` 直接跑，**零打包、零框架运行时**（地图、战斗特效、音效用的是按需引入的本地轻量浏览器库）。类型安全靠 `jsconfig.json` 开 `ES2022` + `checkJs` + `strict: true`，只在开发和 CI 跑 `tsc --noEmit`，再配一份约 60 行的 `node_builtins.d.ts`，连 `@types/node` 都不用装。
2. **Vite + React / TypeScript**：复杂表单和组件状态确实更顺手，但在浏览器和 Node 之间多了一层打包转译，改一个小逻辑也多一层工具链摩擦。
3. **Godot 4 / Phaser 3**：适合大量渲染计算、物理碰撞、骨骼动画。对于任务编排、随机性、策略逻辑和数值模拟，二进制场景文件和专有 DSL 反而让文本排版、AI 审阅和 PR diff 变重。

真正决定选型的硬约束是**同源无头运行**：浏览器里跑的那份 `.js` 源码，不用任何转换就能直接被 Node `import` 进去。如果未来 `web/` 层交互组件膨胀到手工 DOM 难以维护，再单独迁 `web/` 就行，底层带着 `.d.ts` 声明的 `engine/`、`game/` 和 `data/` 基本不用重写。

## 二、从早期堆料到四层模型

在《一世之尊》里，我一开始压根没打算抽引擎，纯属疯狂堆料：29 个 IIFE 脚本按固定顺序塞进 `game.html`，各自往 `window.Game*` 上挂方法。写到将近 19,900 行、全仓冒出 640 多处 `window.Game*` 互调时，问题集中爆发了：

- `services.js` 一个文件膨到了 2,455 行，把城镇衣食住行、少林 15 座建筑、28 张内城通用交互和卷三到卷八的主线推进器全揉在一起，改一句台词都担心碰坏主线旗标。
- `state.js` 反向调用天气、跑商、天赋和任务，形成死环，加载顺序被写死在 HTML 里。
- 16 个文件直接调 `Math.random()`，修一个数值 Bug 只能开浏览器手点十分钟，没法在 Node 里自动回归。

于是把这堆料拆成了同一套**四层模型 + 封装边界**（图里 Layer 1 位于最底，由下往上逐层依赖；Node CI 属于工程质量闸，不是运行时层）：

![零构建网页游戏的四层模型与封装边界](/images/writing/dual-game-zero-build-engine-design/engine-layers.svg)

从底到顶看，每一层只管自己那段能力：

- **Layer 1 · 纯 JSON 数据（`data/`）**：职业、特质、事件、章节和世界观覆盖全部放在纯 JSON 里；下方挂着 `tsc --noEmit`、边界检查脚本和 Node 单元测试作为质量闸。
- **Layer 2 · 领域无关的轻量工具层（`engine/`）**：收拢事件抽取、可播种随机流、生命周期钩子、错误隔离事件总线、存档迁移工厂和无头仿真入口，对外只暴露纯 JS 函数和 JSDoc 契约。
- **Layer 3 · 领域规则与内容包（`game/` 或 `content/`）**：决定“这是武侠 RPG 还是家族模拟”的地方，两边独立封装。
- **Layer 4 · 浏览器与表现层（`web/`）**：负责排版、Leaflet 地图/PixiJS 特效、Howler 音效、`localStorage` 与可选云存档。只有这一层允许碰 DOM 和浏览器 API。

迁移时我没搞“停工重写一个月”，而是让 `engine/` 作为旁路层落地，逐个模块把纯逻辑挪进去，旧的 `window.Game*` 退化成薄适配层。每走一步，游戏依然能玩。

## 三、复用账本：二号游戏到底撑住没有？

先正面回答开头的问题：**撑住了，但方式跟我想的不太一样。**

《世代家谱物语》从搭建分层到能在 Node 里跑通多代蒙特卡洛仿真，省下了大量重踩耦合坑的时间；可真要盘“一行不改原样拷贝”的代码，其实**几乎等于没啥复用**——就下面约 **350 行**三个小文件：

- **确定性随机数生成器 `rng.js`（约 140 行）**：Mulberry32 + FNV-1a 字符串哈希。真正有用的是 `fork(salt)`（隔离子随机流，避免多加一次判定引起整局蝴蝶效应）和 `getState() / setState()`（写进存档精确复现）。
- **错误隔离信号总线 `signal_bus.js`（约 150 行）**：`emit()` 前先快照监听列表，每个监听器外包 `try/catch`，单个 UI 报错不会拖垮主循环。
- **零依赖 Node 类型声明 `node_builtins.d.ts`（约 60 行）**：不装 `@types/node` 也能过严格 `tsc`。

`rng.js` 里最值得抄走的其实就是下面这十来行：

```js
export function createRng(seed) {
  let state = normalizeSeed(seed);
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function fork(salt) {
    return createRng((state ^ Math.imul(normalizeSeed(salt), 0x9e3779b1)) >>> 0);
  }
  return { next, fork, getState: () => state, setState: (s) => { state = s >>> 0; } };
}
```

这 350 行重写一遍其实也就半小时。**真正复用过去的是分层习惯和无头测试能力。**

至于其余名字看起来一样的模块，落到二号游戏里全得改，本质原因是**两个品类的设计抽象不一样**：

| 模块 | 《一世之尊》抽象 | 《世代家谱物语》适配 | 为什么不能共用 |
| :--- | :--- | :--- | :--- |
| `plugin_host.js` | `onDayPass / onTravel / onBattleStart` 等 RPG 钩子 | `onYearStart / onMarriage / onBirth / onCrisis` 九个家族钩子 | 生命周期完全不同（且审计抓出原版 `"onTimeSkip"` 重复写入 Bug，补了 `Set` 去重） |
| `save/schema.js` | 内置 `karma / bounty / sect / town.buildings` 等业务字段 | 抽出 `createSchemaMigrator` 工厂，从 `schemaVersion: 1` 起步 | 迁移骨架能留，领域容器必须退回各自项目 |
| `event_deck.js` | 绑定地域、天气、门派、境界的 `TravelContext` | 改成声明式谓词 + 通用 `step`（保留冷却和连环优先机制） | 触发条件抽象彻底不同 |
| `headless/` | 1,091 行 MCP 完整 RPG 会话控制器 | 80 行 `sim_runner.js`（单局回放 + 蒙特卡洛采样） | 用途不同；二号还另加了 287 行剧本注册表 |

而 `world_sim.js`、`quest_engine.js`、`dispatch.js` 和 Leaflet 地图层干脆一个没搬；《一世之尊》也没引 `inkjs` 或 `rot.js`，而是借用 ink 的 JSON 形态写了个极小的解释器。

无头仿真也确实帮我抓到了真问题，不是光跑着好看：
- 在《一世之尊》里，**3 套少林流派各 150 场模拟**直接抓出了数值短板——高阶试炼中拳腿流宗师代打胜率一度只有 **30%**，低于原先预期的 55%–80%，逼着我们在合流前重新调了数值。
- 在《世代家谱物语》里，批量多代蒙特卡洛仿真帮我们提前核验了财富中位数、绝嗣率和床位拥挤惩罚的触发边缘，确认不会出现莫名其妙的破产死循环。

背后驱动这一切的确定性模拟循环（摘自 `engine/headless/sim_runner.js`）其实不到二十行：

```js
export function runSingleSim(adapter, options) {
  const maxSteps = Math.max(1, Math.floor(Number(options.maxSteps) || 80));
  const game = adapter.createGame(options.seed);
  let steps = 0, completed = false;
  while (steps < maxSteps) {
    if (adapter.isDone(game)) { completed = true; break; }
    adapter.step(game, { step: steps, seed: options.seed });
    steps += 1;
    if (adapter.isDone(game)) { completed = true; break; }
  }
  return { seed: options.seed, steps, completed, summary: adapter.summarize(game) };
}
```

只要游戏遵守三条契约——**可播种 RNG、纯 JSON 状态快照、零 DOM 的 `step()` 推进**——就能用同一份源码在浏览器里游玩，同时在 Node 里每秒跑完几百局做回归断言。

所以回头看，这玩意儿根本算不上什么“微内核”——它就是一层薄薄的模拟工具加封装边界，刚好够两个小游戏别把自己缠死。

## 四、实际是两套结构：迁移再适配 + 回归兜底

以前写文档很容易脑补一个“满足三个门禁就拆成独立开源大仓”的剧本。真跑起来会发现：**实际上就是两个游戏项目，各养了一套量身定制的 `engine/` 结构。**

硬绑成 Monorepo 只会平白多出双仓同步负担。至于两套 `engine/` 现在怎么同步？老实说，目前**靠人工对照和按需搬运**（哪边修了一个底层小 Bug，就顺手同步过去），长期靠的就是“迁移再适配”——再叠加 **单元测试覆盖、边界检查（`check_boundaries.mjs` 防止领域词和 DOM 泄漏）和无头回归测试** 兜底。

`check_boundaries.mjs` 的核心守卫其实就是几组硬编码规则：

```js
const GAME_ONLY_MARKERS = ["同人原创", "游戏专属", "游戏原创", "gameOnly", "game_only", "game-only"];
const ENGINE_FORBIDDEN_IMPORTS = [
  /(?:from\s*|import\s*\(\s*|require\s*\(\s*)["'][^"']*(?:\.\.\/)+(?:content|data|web)\//,
  /["']\/?(?:content|data|web)\/[^"']*["']/,
];
const ID_PREFIXES = [/\bpoi_[a-z0-9_]+/g, /\bchar_\d+/g, /\bfac_[a-z0-9_]+/g];
```

### AI 时代的 WET vs DRY 盈亏拐点

传统工程里有个经典对照：*Rule of Three*（三次法则）与 Dan Abramov 聊过的 *The Wet Codebase*——过早抽共享库往往比适度重复更贵。放到 AI 辅助开发的语境里，这个盈亏拐点挪得更明显了：以前重写 350 行要半小时，现在让 Agent 照着分层契约重捏一遍可能只要 10 秒。

**所以真正值得死守的复用，不再是“共享代码包”，而是“清晰的边界 + 零依赖的无头回归测试”。** 代码可以按品类各写一份（WET），但分层纪律和能自动跑通的仿真护栏必须留在脑子里（DRY）。

## 五、诚实说说这套方案自己的代价

撇开所有网页游戏都有的通病，这套轻量结构真正别扭的地方有四件：

1. **两套 `engine/` 会慢慢漂移**：没有统一包管理，久而久之两边接口和修复细节容易不一致。
2. **JSDoc 泛型比原生 TS 啰嗦**：给信号总线和声明式谓词写类型需要多叠几层 `@typedef`，补全手感不如 `.ts`。
3. **纯 JSON 存档约束**：深拷贝依赖 `JSON.parse(JSON.stringify(value))`，`Map` / `Set` / `Date` 都会丢失，写状态时得时刻绷紧这根弦。
4. **边界检查脚本需要跟着领域词维护**：新增专有名词或 ID 前缀时，得同步更新规则列表。

此外，纯客户端代码容易被改存档、公网反馈/云存档接口要防垃圾请求体、以及原生 DOM 的重绘天花板，也都是客观存在的风险。

但回到开头那个验证——二号游戏确实顺顺当当跑起来了，靠的不是一个宏大的共享引擎，而是清晰的边界和能跑起来的回归测试。对于个人实验项目来说，先跑起来就可以。
