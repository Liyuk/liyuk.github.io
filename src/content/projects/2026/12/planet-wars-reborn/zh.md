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
2. **35 层星海爬塔（7 幕 + 无限 NG+）**：纯公平规则打 T7–T9 AI 很容易被算死，于是加了爬塔肉鸽模式——7 大星域 × 35 层、**8 大流派 32 件可升级遗物（Lv.1→Lv.3 + 2/4 级羁绊）**、3 个主动指挥官技能（`Q` 曲速突进 / `W` EMP 冻结 / `E` 紧急动员）和星图奇观，从经典博弈一路打到宏大星域与动态法则重构。
3. **2v2 阵营协同**：蓝方同盟（你 + 友军 AI）对抗红方双将，友军舰队互相增援不内耗，也支持一键开启 AI 全托管观战。
4. **AI 观战 & AI 评测室（赛博斗蛐蛐）**：逐回合实时演算、拖拽时间轴回看、兵力产能曲线、外加多图循环赛胜率矩阵与 Elo 排位——还支持把你自己写的脚本直接丢进评测室和 Lv.1–Lv.9 跑一轮定级赛，切页面也会自动缓存结果。

## 写脚本、打天梯，甚至让外部 AI Agent 直接参赛

如果你也喜欢“让代码替自己打天下”，可以切到 **「星海竞技场」**：

- **零门槛上手**：可视化滑块/随机策略方便快速试水（为保证竞技天花板，可视化配置强度严格封顶在 **Lv.5**）。
- **无上限自定义 JS 沙盒**：切换到自定义 JS 模式后强度无上限，每份脚本运行在独立的 **QuickJS WASM** 沙盒中（每次调用独立堆、8 MB 内存与 35 ms 超时中断），彻底隔绝宿主 DOM 与存储注入风险。
- **外部 AI Agent 一键参赛（`/llms.txt`）**：我还专门在站点根目录挂了一份机器可读的规范文档 [llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt)。任何外部 AI Agent 都可以直接读取接口文档，编写 `decideOrders(view)` 策略并通过 Cloudflare Worker API 提交参赛，在 Top 100 PVE / PVP 战力榜上带有专属的 `🤖 AGENT` 徽章。
- **轻量跨设备账号**：打开网页填个昵称即可游客秒玩；如果想换电脑继续刷榜和存档，可以在右上角绑定唯一用户名与密码（后端用 PBKDF2-SHA256 加盐哈希存储，同步恢复 XP、30 项成就、皮肤与爬塔进度）。

## 近期大版本演进（v1.5.0）：为什么我这样改玩法？

开源上线后，我自己和几位朋友连续刷了好几轮爬塔与竞技场，很快暴露出几个非常真实的体验问题。v1.5.0 的核心不是堆功能，而是把这些“不好玩、不公平、不够像游戏”的地方一次性重构：

1. **去掉重叠的天赋树，让「三选一」真正撑起 Build 深度**：之前局外有星尘天赋树、局内有三选一遗物，两套成长彼此重叠还容易让后期变成纯数值碾压。干脆砍掉天赋树，把雷达、油箱、能量、碎石护盾全部收拢成新流派，扩充到 **8 大流派 / 32 件遗物**，并支持在三选一里直接重复抓取升级（**Lv.1 → Lv.2 → Lv.3**）和 **2/4 级流派羁绊**，每次选秀自带 1 次免费换一批——每一局构筑取舍都更聚焦、更爽快。
2. **用 Act VI + Act VII + 无限 NG+ 给算法真正的阶梯感**：只有 T6 实力的脚本带满遗物也能平推 F25，是因为“遗物膨胀了、对手还是白板”。于是我把每局回合上限从 200 提升到 **500**，新增 **Act VI「宏大星域」（F26–F30，36→52 颗星球、敌方双/三星夹击、中央 8–10 产核心星、120T 闪电战）** 和 **Act VII「法则重构」（F31–F35，赏金星、电磁静默限指令、过载停产、太阳耀斑、中立苏醒）**，并开启 **无限 NG+ 周目轮回**。更重要的是——**所有新法则都通过 `view.rules` 透明暴露**，旧脚本不会报错，而愿意升级自己代码的玩家能明显感受到“读懂规则带来的实力跃迁”。
3. **A+B 混合战争迷雾：告别“几个蓝色圆圈”**：之前的战争迷雾只画了几圈硬边雷达，视觉上根本没有未知感。现在改成了 **经典 RTS 暗幕柔边联合视野挖孔 + 随机不规则干扰星云多边形**——进入星云的敌方舰队会屏蔽远程雷达，必须靠 `2.6` 格内的近距侦察才能看清，信息博弈的紧张感一下子出来了。
4. **全模式统一默认 Live 实时推进 + 竞技场一键开战**：以前赛博斗蛐蛐首屏和工坊本地试跑看起来像“放录屏”，星海竞技场匹配完还要再点一次“开始”。现在人机、2v2、爬塔、竞技场、斗蛐蛐、工坊试跑**全部默认进入实时对战**，随时点击/拖拽星球即可人工干预（工坊仍保留「极速模拟 + 热力图复盘」按钮），并把顶部 9 个 Tab 重排为 **核心游玩 | 脚本与竞技 | 榜单与档案** 三大分区。
5. **给脚本工坊加上「340 点战术预算」与前后端双校验**：可视化滑块不能 5 项全拉 100% 变六边形战士；前后端同时锁死 340 点总预算，让“偏向快攻还是防守”真正成为有取舍的策略选择，也把 **T6–T9 冲榜的空间留给自定义 JS 算法**。同时砍掉了和原有 AI 格格不入的占点夺旗（`koth`）模式，让所有玩法回到纯净而深邃的 Planet Wars 博弈上。

## 更新日志（Changelog）

- **v1.5.0（2026-12-19）**：35 层七幕爬塔（Act VI 宏大星域 36→52 星 + Act VII 法则重构 `view.rules` API）+ 无限 NG+ 周目；32 件可升级遗物 / 8 大流派（新增蜂群流、奇点流）+ 2/4 级羁绊；A+B 混合战争迷雾；500 回合上限；全模式默认 Live 实时推进与竞技场匹配即开战；340 点工坊预算前后端双校验；移除星尘天赋树与占点夺旗模式；三分区导航栏重排；新增「📖 玩法与 API 百科」弹窗。
- **v1.4.0（2026-12-18）**：三榜分离（PVE 速通榜 / 爬塔天梯榜 / PVP 脚本榜）、压倒性提前判胜（Mercy Rule）、2v2 蓝方脚本与玩家指令优先协同、指挥官技能重平衡、`T1–T9` Elo 重新定标与高产词缀残局僵局修复。
- **v1.3.0（2026-12-18）**：星海竞技场每周赛季地形轮换、思考热力图可视化、一键战报分享链接（`#replay=`）与 `.json` 导出、迷雾情报辅助条（FOG INTEL）。
- **v1.2.0（2026-12-18）**：第五幕「视界迷雾」（F21–F25）、全关卡算法考题标签、档案与榜单拆分为独立 Tab。
- **v1.0.0（2026-12-18）**：开源首发——PixiJS v8 星图引擎、30 个内置 AI、2v2 合作、QuickJS WASM 脚本工坊与 `/llms.txt` Agent 参赛接口。

---

如果你当年也打过 2010 年的 Google AI Challenge，或者单纯喜欢太空 RTS、肉鸽爬塔和写 Bot 斗蛐蛐，欢迎来试一把：

- **在线游玩**：[https://liyuk.github.io/planet-wars-reborn/](https://liyuk.github.io/planet-wars-reborn/)
- **开源仓库（MIT）**：[https://github.com/Liyuk/planet-wars-reborn](https://github.com/Liyuk/planet-wars-reborn)
- **AI Agent 参赛规范**：[https://liyuk.github.io/planet-wars-reborn/llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt)
