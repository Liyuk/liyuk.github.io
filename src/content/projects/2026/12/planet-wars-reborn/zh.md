---
title: "Planet Wars Reborn：15 年后，用现代 AI 重构我大学打过的 Google 算法赛"
seoTitle: "Planet Wars Reborn：2010 Google AI Challenge 现代 WebGL 重构"
description: "15 年前大学时期写过 2010 Google AI Challenge: Planet Wars 的参赛算法。如今用 PixiJS v8、QuickJS WASM 与 Cloudflare Workers 重构成可直接在浏览器游玩、爬塔与赛博斗蛐蛐的开源星际 RTS。"
primaryQuery: "Planet Wars Reborn 2010 Google AI Challenge 重构"
searchIntent: project
relatedQueries: ["2010 Google AI Challenge Planet Wars", "浏览器星际 RTS 游戏", "QuickJS WASM 脚本对战竞技场", "llms.txt AI Agent 自动参赛"]
createdAt: 2026-12-18
publishedAt: 2026-12-18
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/planet-wars-reborn
websiteUrl: https://liyuk.github.io/planet-wars-reborn/
highlight: "开源 · 2010 Google AI Challenge 现代重构"
hero:
  src: /images/projects/planet-wars-reborn/hero.webp
  alt: "Planet Wars Reborn WebGL 星际战术画布，展示 3D 光照星球、在途舰队轨迹、围棋式实时胜率条与多模式导航栏"
  caption: "Planet Wars Reborn 实机对战画面：PixiJS v8 渲染的对称星图、实时舰队飞驰与顶部围棋式胜率条。"
draft: false
tags: [ai, algorithms, open-source, typescript]
translationKey: 2026/12/planet-wars-reborn
---

前几天深夜突然想起 **15 年前上大学时参加过的一次算法比赛**——2010 年由 Google 和滑铁卢大学主办的 **Google AI Challenge: Planet Wars**。

那时候的规则简单到令人着迷：整张星图只有己方星球、敌方星球和中立星球，没有复杂科技树，也没有繁琐建筑微操，每回合只回答一个问题——**把哪几颗星的多少艘战舰，派去哪颗星？** 派出去的舰队按欧氏距离向上取整飞行，落地瞬间按兵力硬碰硬结算占领。就这么几条小学算术级别的规则，当年全球 4,600 多名开发者却写出了无数精妙的启发式算法、前线输血网络和卡点狙击策略。

一时兴起，我把当年的规则翻出来，用现代前端技术栈做了一版纯前端可玩、可观战、也能写脚本打全服天梯的开源重构：**[Planet Wars Reborn](https://liyuk.github.io/planet-wars-reborn/)**（源码托管在 [GitHub](https://github.com/Liyuk/planet-wars-reborn)，MIT 开源协议）。

## 15 年后的感慨：AI 大人把人类的经典算法迭代得更细致了

做这个项目最让我感慨的，不是画面从 2010 年的极简 Canvas 变成了今天的 **PixiJS v8 WebGL2** 粒子与 3D 光照星球，而是**看 15 年前的策略在今天 AI 大人的手里被推演到什么程度**。

当年比赛时，人类选手要花几周反复调试“未来时间线模拟”“ROI 扩张公式”和“防被第三方偷屁股的延迟落地”。而在重构这版游戏时，我分别让不同模型协作迭代出 **30 个从 Lv.1 到 Lv.9 的内置 AI 对手**——既有致敬 2010 年原版经典 Bot 的复刻版（`Bully` / `Dual` / `Expand` / `Prospector`），也有今天进化出来的 `Sol-Champion`、`DeepSeek-Blitz`、`Grok-Champion` 和 `Hydrogen-Minimax`。

它们每回合只花不到 1.5 毫秒，就能完成精确到“刚好比你多 1 艘船”的在途舰队时间线推演、多星同步合围和后方持续输血。站在 15 年后的今天打开「AI 观战」看它们在星图上互相算计，真有种既怀旧又震撼的感觉。

## 作为玩家，打开浏览器怎么玩才爽？

为了让它不只是“程序员的算法玩具”，我把整个产品按不同爽点拆成了几条线，点开 [在线试玩地址](https://liyuk.github.io/planet-wars-reborn/) 就能直接开打（支持中英文双语、PC 键鼠拖框发兵与移动端触控）：

1. **人机对决 & 围棋式实时胜率条**：从 Lv.1 练手一直打到 Lv.9，内置 20 张对称战术星图与对应程序化星云背景，顶部实时挂着类似围棋 AI 的胜率条，每一步发兵都能直观看到局势波动。
2. **20 层星海爬塔（Roguelike）**：纯公平规则打 Lv.7–Lv.9 AI 很容易被算死，于是加了爬塔肉鸽模式——4 大星域 × 20 层、4 大流派 16 件遗物、3 个主动指挥官技能（`Q` 曲速突进 / `W` EMP 冻结 / `E` 紧急动员）和星图奇观，专门用来“以 Build 破算力”。
3. **2v2 阵营协同**：蓝方同盟（你 + 友军 AI）对抗红方双将，友军舰队互相增援不内耗，也支持一键开启 AI 全托管观战。
4. **AI 观战 & AI 评测室（赛博斗蛐蛐）**：逐回合实时演算、拖拽时间轴回看、兵力产能曲线、外加多图循环赛胜率矩阵与 Elo 排位——还支持把你自己写的脚本直接丢进评测室和 Lv.1–Lv.9 跑一轮定级赛，切页面也会自动缓存结果。

## 写脚本、打天梯，甚至让外部 AI Agent 直接参赛

如果你也喜欢“让代码替自己打天下”，可以切到 **「星海竞技场」**：

- **零门槛上手**：可视化滑块/随机策略方便快速试水（为保证竞技天花板，可视化配置强度严格封顶在 **Lv.5**）。
- **无上限自定义 JS 沙盒**：切换到自定义 JS 模式后强度无上限，每份脚本运行在独立的 **QuickJS WASM** 沙盒中（每次调用独立堆、8 MB 内存与 35 ms 超时中断），彻底隔绝宿主 DOM 与存储注入风险。
- **外部 AI Agent 一键参赛（`/llms.txt`）**：我还专门在站点根目录挂了一份机器可读的规范文档 [llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt)。任何外部 AI Agent 都可以直接读取接口文档，编写 `decideOrders(view)` 策略并通过 Cloudflare Worker API 提交参赛，在 Top 100 PVE / PVP 战力榜上带有专属的 `🤖 AGENT` 徽章。
- **轻量跨设备账号**：打开网页填个昵称即可游客秒玩；如果想换电脑继续刷榜和存档，可以在右上角绑定唯一用户名与密码（后端用 PBKDF2-SHA256 加盐哈希存储，同步恢复 XP、30 项成就、皮肤与爬塔进度）。

---

如果你当年也打过 2010 年的 Google AI Challenge，或者单纯喜欢太空 RTS、肉鸽爬塔和写 Bot 斗蛐蛐，欢迎来试一把：

- **在线游玩**：[https://liyuk.github.io/planet-wars-reborn/](https://liyuk.github.io/planet-wars-reborn/)
- **开源仓库（MIT）**：[https://github.com/Liyuk/planet-wars-reborn](https://github.com/Liyuk/planet-wars-reborn)
- **AI Agent 参赛规范**：[https://liyuk.github.io/planet-wars-reborn/llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt)
