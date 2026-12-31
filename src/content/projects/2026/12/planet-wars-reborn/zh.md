---
title: "Planet Wars Reborn v2.1：15 年后，把大学算法赛重做成全屏 3D 星际 RTS"
seoTitle: "Planet Wars Reborn v2.1：Three.js 3D 与 WebGL 双引擎星际 RTS"
description: "15 年前大学打过的 2010 Google AI Challenge: Planet Wars，如今演化为全屏 100vh 客户端体验、Three.js 3D / PixiJS 2D 双引擎、真 XYZ 坐标、空战截击、35 层星海肉鸽与 WebRTC P2P 好友联机房的开源星际 RTS。"
primaryQuery: "Planet Wars Reborn 3D 星际 RTS 开源"
searchIntent: project
relatedQueries: ["2010 Google AI Challenge Planet Wars", "Three.js 3D 浏览器星际 RTS", "QuickJS WASM 脚本对战竞技场", "WebRTC P2P 好友联机星战"]
createdAt: 2026-12-18
publishedAt: 2026-12-18
locale: zh-CN
translationStatus: original
status: completed
repositoryUrl: https://github.com/Liyuk/planet-wars-reborn
websiteUrl: https://liyuk.github.io/planet-wars-reborn/
highlight: "开源 · v2.1 全屏 3D 星海 + P2P 联机"
hero:
  src: /images/projects/planet-wars-reborn/hero.webp
  alt: "Planet Wars Reborn v2.1 Three.js 3D 立体星际战场，展示 Fresnel 大气光晕星球、垂直锚线、3D 陨石带、抛物弧线飞驰的舰队与全屏悬浮 HUD"
  caption: "Planet Wars Reborn v2.1 实机 3D 对战画面：Three.js 渲染的立体 (x, y, z) 星系、3D 陨石带、飞船离子尾焰与无遮挡悬浮战术 HUD。"
draft: false
tags: [ai, algorithms, open-source, typescript]
translationKey: 2026/12/planet-wars-reborn
---

前几天深夜突然想起 **15 年前上大学时参加过的一次算法比赛**——2010 年由 Google 和滑铁卢大学主办的 **Google AI Challenge: Planet Wars**。

那时候的规则简单到令人着迷：整张星图只有己方星球、敌方星球和中立星球，没有复杂科技树，也没有繁琐建筑微操，每回合只回答一个问题——**把哪几颗星的多少艘战舰，派去哪颗星？** 派出去的舰队按距离向上取整飞行，落地瞬间按兵力硬碰硬结算占领。就这么几条小学算术级别的规则，当年全球 4,600 多名开发者却写出了无数精妙的启发式算法、前线输血网络和卡点狙击策略。

如今，它已经从最初的怀旧小复刻，一路迭代成 **v2.1**：一个 **100vw × 100vh 全屏客户端级体验、Three.js 3D / PixiJS 2D 双引擎一键切换、支持真 3D 坐标与空战截击、35 层星海肉鸽爬塔、QuickJS WASM 脚本天梯和 WebRTC P2P 好友联机**的开源星际 RTS——**[Planet Wars Reborn](https://liyuk.github.io/planet-wars-reborn/)**（[GitHub](https://github.com/Liyuk/planet-wars-reborn)，MIT 开源）。

## 从“网页控制台”到“真游戏界面”（v2.0 的推倒重做）

最初几版上线后，我很快意识到一个残酷的事实：**哪怕功能再硬核，只要页面长得像“后台管理系统”（页头、标题栏、配置卡片、左右分栏、页脚滚轮），陌生人点进来 30 秒就会关掉。**

于是借鉴了 `mine-monopoly`、`Freeciv-web` 等高完成度开源游戏的做法，在 **v2.0–v2.1** 里把整套 UI 换成了**全屏动态画布 + 悬浮游戏 HUD**：

- **动态星海主菜单**：打开网页就是 `100vw × 100vh` 无滚动全屏星海，背景实时演算 AI 混战，画面中央只留发光标题与 3 个核心入口（`星海肉鸽` / `快速对战` / `竞技场 & 好友联机`），榜单、皮肤、工坊全部收成角落图标。
- **3 步画布实战引导**：砍掉“说明书式”弹窗，首次进入直接在星图上用动态发光虚线箭头带你完成 **`拖线发兵 → 占星产兵 → 攻下敌星`**，发兵即自动开战。
- **Three.js 3D + PixiJS 2D 双引擎一键切换**：
  - Three.js 独立分包懒加载，提供约 **32° 战术俯视角**、**右键拖拽空白处自由旋转**与 **`🔄 旋转`** 按钮（触控板/手机也丝滑）；
  - **Fresnel 大气层边缘光 Shader**、`512×256` 周期噪声行星贴图与 `bumpMap`、地球皮肤动态自转云层、**3D 陨石带**（发光琥珀危险圆盘 + 24 颗公转自转岩石小行星）、**3D A+B 战争迷雾**（暗幕柔边挖孔 + 紫色不规则干扰星云）；
  - **1:1 皮肤模型对齐**：把 2D 的 **7 款飞船剪影**直接拉伸成带座舱盖的倒角 3D 装甲战机（`valkyrie` 双尾喷、`trident` 三叉矛、`crescent` 新月刃、`phoenix` 金色尾羽），**8 款星球皮肤**也一一对应金色戴森环、熔岩 `emissiveMap`、土星双环、量子公转电子球与装甲炮塔要塞；
  - **防晕 3D 与 60/120Hz 丝滑调优**：用真实 `performance.now()` 帧间隔 `dt` + 落地补帧修复高刷屏飞船顿挫；去掉全屏画布抖动，改为受击星球的局部弹性脉冲与大气闪光；补齐 3D 发兵/撞击/占领音效与对象池化火花冲击波。

## 不止于 2010 规则：真 3D 坐标、空战截击与 35 层肉鸽爬塔

为了让游戏同时兼顾**手操爽感**与**算法深度**，所有新规则都坚持一条铁律：**100% 透明暴露、兼容旧脚本不报错**：

1. **真 3D `(x, y, z)` 空间坐标**：开启后（爬塔 F24/28/34/35 或自定义战局/挑战勾选），底层 `planetDistance(a, b)` 直接升级为三维欧氏距离 $\lceil\sqrt{\Delta x^2+\Delta y^2+\Delta z^2}\rceil$，地图生成器对称赋予正负 `Z` 高度，画布上用垂直锚线直观呈现立体景深。
2. **同航线迎面空战截击（`fleetIntercept`）**：双方在同一航道相反方向迎头相逢时，半空直接交火互毁兵力并爆开冲击波 VFX；爬塔 F22/27/32/35 自动启用，`solChampion` / `deepseekBlitz` 等顶级 Bot 已升级支持主动迎面拦截。
3. **35 层七幕星海爬塔 + 无限 NG+ 传家宝**：
   - 7 大星域从 2010 经典博弈一路打到 **Act VI 宏大星域（36→52 颗星球、120T 闪电战）** 和 **Act VII 法则重构（赏金星、电磁静默限指令、过载停产、太阳耀斑、中立苏醒，全部通过 `view.rules` 暴露）**；
   - **32 件可升级遗物 / 8 大流派**（三选一直接升 `Lv.1→Lv.3` + 2/4 级羁绊），3 个主动指挥官技能（`Q` 曲速 / `W` EMP / `E` 动员）现在配备 **0 延迟悬浮说明卡（灰态也可见）与 2D/3D 专属光波特效**；
   - 通关 F35 后自动携带等级最高的 **2 件传家宝遗物** 默认进入 **NG+1**；Boss 解除 3 星上限、随周目最高扩展到 **10 颗起始殖民星**，经模拟跑分校准至 **约 NG+8–10 难度墙**。
4. **2v2 阵营协同 + 快速对战超新星**：`2v2 合作` 已升级为全屏悬浮 HUD + 可折叠战况抽屉，并支持星域地形与真 3D 坐标；快速对战的 `⚙️ 自定义战局` 新增 **`💥 超新星爆发 (T25)`** 开关，所有规则切换即时生效。

## 拉朋友开黑、分享残局，甚至派 AI Agent 参赛

- **自定义残局挑战（`#challenge=`）**：可视化调整星图、种子、地形、30 个对手 Bot、兵力、殖民星、Act VII 动态法则、空战截击与真 3D 坐标，一键生成分享链接，朋友点开直接进场破局。
- **WebRTC P2P 1v1 好友房（`#room=`）**：复用 Cloudflare Worker KV 做 600 秒 TTL 极简信令（`POST /api/room`、`GET /api/room/:code`、`POST /api/room/:code/answer`），浏览器原生 `RTCPeerConnection` + `RTCDataChannel` 锁步同步，零独立游戏服务器成本。
- **QuickJS WASM 脚本工坊 & `/llms.txt`**：可视化策略前后端双校验锁死 **340 点战术预算**（封顶 T5），无上限自定义 JS 跑在独立 QuickJS WASM 沙盒（8 MB 内存 / 35 ms 超时中断）；PvP 星海竞技场默认 **`🎲 随机地形`**，外部 AI Agent 可读取 [llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt) 自动提交脚本打榜。

## 演进日志（Changelog）

- **v2.1.2（2026-12-19）**：1:1 对齐 2D/3D 的 7 款飞船与 8 款星球皮肤；修复飘字重叠与中心星地图陨石带塌缩；升级 3D 岩石陨石带与 3D A+B 战争迷雾；快速对战新增 `T25` 超新星开关与即时生效；2v2 补齐地形/3D 选择；PvP 默认随机地形；移除 3D 全屏抖动改为星球局部受击脉冲。
- **v2.1.1（2026-12-19）**：补齐 3D 战斗音效/火花爆炸粒子池与镜头微震；指挥官技能新增 0 延迟说明卡（含灰态）与 2D/3D 专属光波特效。
- **v2.1.0（2026-12-19）**：真 3D `(x, y, z)` 欧氏距离与对称高程、同航线空战截击（`fleetIntercept`）、Fresnel 大气光晕 Shader、512×256 凹凸云层贴图、真实 `dt` 修复 120Hz 飞船顿挫、右键拖拽旋转与 `🔄 旋转` 按钮、修复竞技场双图与 2v2 全屏悬浮 HUD。
- **v2.0.0（2026-12-19）**：Phase A/B/C 全面升级——`100vw×100vh` 全屏游戏壳与动态星海主菜单、Three.js 3D 星海（code-split 懒加载）、`#challenge=` 自定义残局编辑器与 WebRTC P2P 好友房（`#room=`）。
- **v1.6.0（2026-12-19）**：5 主入口导航瘦身、3 步画布实战引导、战中飘字气泡与 3 格结算战报卡。
- **v1.5.1（2026-12-19）**：NG+ 传家宝继承（2 件最高阶遗物）、通关默认进阶下一周目、分段 Boss 强化校准至约 NG+8–10、宏大星域动态包围盒自动取景。
- **v1.5.0（2026-12-19）**：35 层七幕爬塔（Act VI/VII + `view.rules` API）、32 件可升级遗物 / 8 流派、A+B 混合战争迷雾、500 回合上限、全模式 Live 实时与 340 点工坊预算。
- **v1.0.0–v1.4.0（2026-12-18）**：开源首发、30 个内置 AI、三榜分离、思考热力图、`#replay=` 战报分享与 `/llms.txt` Agent 参赛接口。

---

如果你当年也打过 2010 年的 Google AI Challenge，或者喜欢太空 RTS、肉鸽爬塔、3D 网页游戏和写 Bot 斗蛐蛐，欢迎来试一把：

- **在线游玩**：[https://liyuk.github.io/planet-wars-reborn/](https://liyuk.github.io/planet-wars-reborn/)
- **开源仓库（MIT）**：[https://github.com/Liyuk/planet-wars-reborn](https://github.com/Liyuk/planet-wars-reborn)
- **AI Agent 参赛规范**：[https://liyuk.github.io/planet-wars-reborn/llms.txt](https://liyuk.github.io/planet-wars-reborn/llms.txt)
