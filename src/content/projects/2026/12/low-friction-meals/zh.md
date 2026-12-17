---
title: "low-friction-meals：把私藏做菜视频接上自家冰箱的厨房系统"
seoTitle: "low-friction-meals：做菜视频收藏夹与冰箱配菜"
description: "本地优先的家庭厨房调度与做菜视频收藏系统：内置 207 道 10×5 正交 MECE 视频起步库，搭配批量 B站/YouTube 导入器、冰箱临期配菜、手机灶台防息屏与 home-ledger-harness 小票同步。"
primaryQuery: "做菜视频收藏夹 冰箱现有食材配菜"
searchIntent: project
relatedQueries: ["独居低摩擦做饭系统", "B站YouTube做菜视频批量整理", "手机做菜防息屏灶台模式", "家庭冰箱库存与超市买菜清单"]
createdAt: 2026-12-17
locale: zh-CN
translationStatus: original
status: active
repositoryUrl: https://github.com/Liyuk/low-friction-meals
hero:
  src: /images/projects/low-friction-meals/hero.webp
  alt: "Low-Friction Home Kitchen 的今晚吃啥界面，展示冷冻救急余量、临期食材提醒、精力与洗锅上限开关，以及匹配出的 3 道家里全齐视频菜谱"
  caption: "「今晚吃啥」界面（内置西雅图 4 周合成演示数据，可一键切到空白自建厨房）。选定精力与洗锅上限后，最多只展示 3 道最顺手的视频菜谱。"
draft: true
tags: [open-source, coding-agent, python, typescript, cooking, everyday-life, systems, privacy]
translationKey: 2026/12/low-friction-meals
---

[GitHub 仓库](https://github.com/Liyuk/low-friction-meals) · [在线体验双语厨房看板](https://liyuk.github.io/low-friction-meals/) · [v2.3.0 发布说明](https://github.com/Liyuk/low-friction-meals/releases/tag/v2.3.0)

下班回家决定晚饭吃什么，卡住人的往往不是手艺，而是开火前那一串琐碎的判断：打开冰箱记不清嫩豆腐还剩几天、青菜够不够一顿；打开 B站或 YouTube 收藏夹，里面存着几十个 8 分钟教程，封面写着“神级下饭”，点开前根本不知道差不差那一勺豆瓣酱；真的系上围裙站到灶台边，手机每隔半分钟自动息屏，湿着手还得划屏幕解锁、拖进度条找“生抽放几勺”；好不容易做顺手一次，过两周再做又忘了上次到底少放了半勺盐还是多焖了一分钟。拖过十分钟的决定窗口，手就顺势点开了外卖。

几年前写过一篇[《一个人吃饭的低摩擦系统》](/writing/2022/01/low-friction-solo-meals/)，核心是别把日常做饭当成意志力考验：家里固定留几顿不动脑的冷冻底牌，买菜只补真实缺口，把菜谱压成少量可复用的模块。后来做完本地家庭账本 [home-ledger-harness](/projects/2026/12/home-ledger-harness/)，超市小票已经有了 `$0.00` 对账后的结构化 JSON 明细。我顺着这两块底子做了 [low-friction-meals](https://github.com/Liyuk/low-friction-meals)，把私藏做菜视频、冰箱余量和买菜小票接成同一套纯本地厨房系统。

## 正交 10×5 视频库与批量导入：别让收藏夹吃灰

传统菜谱库整理久了总会遇到一个结构毛病：标签里既有“猪肉”“鸡蛋”这种食材，又混着“汤面”“煲仔饭”“快手菜”这种菜品形态。一道红烧牛肉面到底放“牛肉”还是放“面食”，一道排骨玉米汤到底算“猪肉”还是“汤羹”，找菜时翻来翻去总要走两遍。

`low-friction-meals` 把菜谱整理拆成两条互不交叉的轴：**第 1 维是 10 大纯主食材分类**（猪肉 `20`、牛羊肉 `16`、鸡鸭禽肉 `21`、鱼虾贝海鲜 `25`、蛋奶 `19`、豆腐豆制品 `21`、叶菜瓜果根茎 `24`、菌菇类 `16`、腌腊冻品半成品 `22`、纯米面杂粮 `23`），只按核心主料归类，不混杂任何菜品形态；**第 2 维是 5 种正交菜品形态**（下饭炒菜 `67`、蒸煮炖焖 `64`、汤羹暖锅 `30`、一锅主食 `30`、凉拌免开火 `16`）。两轴交叉，任何一道菜都能落进唯一一个格子里。

![Low-Friction Home Kitchen 的视频收藏夹界面，展示个人收藏夹分组、10 大纯主食材网格（含实时家里全齐统计）、5 种菜品形态筛选条以及带 3 步做法的菜谱卡片](/images/projects/low-friction-meals/video-shelf.webp)
*视频收藏夹页把 207 道起步库视频按「10 大主食材 × 5 种形态」拆开，每个食材格实时显示当前冰箱里「家里全齐」的菜谱数。*

系统自带一个 **207 道实操视频起步库（Starter Pack）**，覆盖美食作家王刚、小高姐 Magic Ingredients、老饭骨、村驴、J. Kenji López-Alt、曼食慢语、特厨隋坡、美食台、尚食厨房、田园时光美食等 11 个常用创作者与频道，所有内置视频 URL 都通过了测试白名单校验，杜绝编造链接。207 道菜里绝大多数不需要大动干戈——其中 **196 道只需要 0 口或 1 口锅**，每道菜从原始视频里抽成 3 句话短步骤、1 句防翻车关键（`pitfall`），并用标准化食材词表（`ings_norm`）对齐冰箱存量：默认勾选“常备调料默认都有（油盐糖酱醋淀粉葱姜蒜）”，每张卡片直接标出 `✅ 家里全齐`、`🟡 仅缺 1 样`（附可替代方案）或 `🔵 缺 2 样+`。

更重要的是，起步库只是垫底，真正每天用得上的是首屏右上角的**批量 B站/YouTube 链接导入器**：

- **直接粘贴多行收藏**：支持 B站客户端带出的 `【菜名】 https://www.bilibili.com/video/BV...` 分享文案、YouTube 链接（含 Shorts 和短链）或 `链接 | 标题` 格式，也支持一次贴几十行。
- **自动归一与分类推断**：导入器会提取规范化视频 ID、识别平台、从标题推断主食材分类、菜品形态和核心食材，并把现有自定义视频去重。
- **预编辑再入库**：导入前先展开可编辑预览行，改好标题或分类后批量写进浏览器 `localStorage`；同时支持星标和个人收藏夹分组（`全部菜谱`、`我的收藏`、`拿手常做`、`周末想试`、`10 分钟救急`、`我的自添`），每道菜都能随手记一句“我的手感笔记”（比如“少放半勺盐刚好”），也能随时导出或导入 JSON 备份。

## 从冰箱余量、灶台防息屏到小票同步

把视频收藏夹接进厨房之后，日常一顿饭的数据流就变成了下面这条本地闭环：

```mermaid
flowchart LR
    A["home-ledger-harness Receipts & Whitelist JSON"] --> B["ledger_bridge.py / engine.ts ($0.00 Check & Line Dedup)"]
    B --> C["Local Kitchen State (Sample Demo or Blank Mode)"]
    D["207-Dish Starter Pack (10x5 MECE)"] --> E["ings_norm Fridge Matcher (assumeStaples + Swaps)"]
    F["Batch Bilibili / YouTube Importer & Folders"] --> E
    C --> E
    E --> G["Tonight Picker (Energy x Pans <= 3 Picks)"]
    E --> H["Video Recipe Shelf (10x5 Filters & Tweak Notes)"]
    C --> I["Store-Grouped Grocery Checklist"]
    G --> J["Mobile Stove Mode (Wake Lock, Step Timer & Checkboxes)"]
    H --> J
    J --> K["Cooked It & Cooking Log (Stock Update + Notes)"]
    K --> C
```

### 冰箱三层库存与「今晚吃啥」硬限 3 道

很多排餐软件第二周就被弃用，是因为要求你周一吃什么、周二吃什么按日历写死，或者要求像仓库 ERP 一样给每瓶生抽记克重。`low-friction-meals` 只管三件事（[`inventory.py`](https://github.com/Liyuk/low-friction-meals/blob/main/src/low_friction_meals/inventory.py)）：

1. **第 1 层 · 冷冻救急底牌**：冷冻煎饺、拉面鲜面条、即食饭碗，默认家庭水位线 `zero_thought_waterline = 4` 顿；低于 4 顿时，买菜清单会自动把它顶到最前面。
2. **第 2 层 · 日常模块化主菜**：肉蛋豆腐青菜只记 `够吃 (plenty) / 快没了 (low) / 没了 (out)` 三档粗粒度状态，外加保鲜天数；剩 3 天以内的临期食材（比如上海青剩 1 天、嫩豆腐剩 2 天）会触发高亮提醒，并把能消耗它的菜谱排到推荐第一顺位。
3. **第 3 层 · 周末兴致菜**：牛排、甜点礼盒这类冲动采购由 `Tier3CapError` 硬性封顶在 `3` 样以内，避免堆在冰箱深处腐烂。

每天打开 `1. 今晚吃啥`，只要点两件事：今晚有多累（`累瘫 10 分钟 / 正常 20 分钟 / 周末认真做`）和最多愿意洗几口锅（`不用开火 0 锅 / 最多洗 1 口锅 / 2 口锅以上`），再顺手点几样优先想消耗的冰箱食材。系统故意把推荐结果硬限在**最多 3 道**（`MAX_PICK_CHOICES = 3`），把决策焦虑压到最低。

页面顶栏还提供了**「开始我自己的厨房（清空演示）」**按钮（空白模式）：一键清空西雅图 4 周合成演示厨房（`Seed = 20261214`，其中记录了 28 天 26 顿在家做平均每顿 \$3.47、对比 \$22.50 外卖）的食材与流水账，同时完整保留 207 道起步库视频和你导入的所有自添视频与笔记，点选常用食材图标就能直接开始用。

### 手机灶台模式：一臂距离看清、湿手单手能点

点开任意一张菜谱卡片上的灶台模式按钮，会弹出面向 `390px` 手机竖屏全屏设计的 **Mobile Stove Mode**（[`web/src/stove.ts`](https://github.com/Liyuk/low-friction-meals/blob/main/web/src/stove.ts)）：

![手机灶台模式 390x844 竖屏界面，展示顶部防息屏状态栏、3 分钟倒计时器、单手大热区备菜勾选与高亮当前烹饪步骤](/images/projects/low-friction-meals/mobile-stove.webp)
*手机灶台模式把备菜清单和做法步骤放大成单手可点的大热区卡片，上方常驻 `1m / 3m / 5m / 10m` 计时器和防息屏开关。*

- **大字体与单手大热区**：24px 菜名、高对比字体，每个备菜和步骤勾选按钮高度在 `50–60px`，湿手单手也能点中；缺货食材直接在行内标出替代方案，勾掉第 1 步后第 2 步会自动高亮成当前待做步骤。
- **内嵌计时器与 Screen Wake Lock 防息屏**：顶部深色计时条预设 `1m / 3m / 5m / 10m` 一键定时与温柔三音阶提示音；打开灶台模式时调用浏览器 `navigator.wakeLock?.request('screen')` 阻止自动锁屏（切回前台时自动重申请），在不支持 Wake Lock 的旧浏览器或非 HTTPS 本地文件打开时会平静提示“暂不支持防息屏（请手动常亮）”，不会报错崩溃。

### 对接 `home-ledger-harness` 小票与按超市分好清单

平时用 [home-ledger-harness](/projects/2026/12/home-ledger-harness/) 解析完超市小票后，[`ledger_bridge.py`](https://github.com/Liyuk/low-friction-meals/blob/main/src/low_friction_meals/ledger_bridge.py) 和前端 [`engine.ts`](https://github.com/Liyuk/low-friction-meals/blob/main/web/src/engine.ts) 可以直接读取小票 JSON 与 `whitelist_prices.json`：

- 导入前校验 `round(sum(items.line_total) + tax + tip, 2) == round(total, 2)`，自动跳过同日买退抵消的 `cancelled_pair`、跨月退款 `special_excluded` 和外食账单 `daily_dining`。
- 每条入库商品按 `(receipt_id, line_idx)` 做幂等去重，重复导入同一张小票不会把冷冻饺子或鸡蛋数量翻倍。
- 缺货与跌破水位线的食材会反查白名单基准价，按常去的门店（如 `Trader Joe's`、`Uwajimaya`、`Costco`、`QFC`）分好买菜清单，支持浏览器本地勾选和一键复制。

## 和现有菜谱库、买菜清单怎么选

做这套工具之前，我核对了主流开源自托管菜谱库与商业厨房产品（2026 年底几款风投支持的商业排餐产品如 Mealime、Ollie、PlateJoy 相继停止独立运营或关停，也让人更确定个人食谱和库存数据还是放在本地纯 JSON 与单文件 HTML 里更踏实）：

| 工具 | 协议与模式 | 核心定位 | 部署与运维 | 隐私与数据归属 | 真实长处 | 个人日常做饭时卡在哪里 |
| --- | --- | --- | --- | --- | --- | --- |
| **Mealie** | AGPL-3.0 开源（1.4 万+ Star） | 家庭菜谱数据库、日历排餐与购物清单 | Docker Compose + SQLite / Postgres | 100% 自托管数据库 | 网页菜谱抓取极强，多语言与 REST API 完善 | 没有原生三层冰箱库存，也不按精力与洗锅数压减选项 |
| **Tandoor Recipes** | AGPL-3.0 + Commons Clause（8,700+ Star） | 高阶菜谱管理、分量缩放与周历排餐 | Django + Postgres + Vue 容器 | 自托管 Postgres 或官方付费云 | 动态按人数缩放用量、购物合并与 LiteLLM 辅助 | 运维偏重且含商业限制条款，围绕完整长菜谱而不是 10 分钟减负 |
| **KitchenOwl** | AGPL-3.0 开源（3,900+ Star） | 家庭实时共享买菜清单、菜谱与记账 | Flask + Flutter 全端 + Docker | 100% 自托管 + 移动离线缓存 | 开源阵营里最好的手机端多人实时协作买菜体验 | 没有三层库存与小票单品对账，记账缺少单价锚点 |
| **Paprika 4** | 闭源 SaaS（免费 ≤50 菜谱 / \$14.99/yr） | 跨平台原生菜谱盒、清单与离线烹饪 | 零服务端原生 App | 闭源云同步 | 原生交互和按超市过道分区的购物清单非常顺手 | 储藏室全靠手工维护，没有小票导入与精力/锅数筛选 |
| **Grocy** | MIT 开源（9,700+ Star） | 家庭仓储 ERP（库存、条码、保质期） | PHP + SQLite / Docker | 100% 自托管 SQLite | 最完整的最小库存、保质期与“到期优先分” | 强依赖扫码和克重精确扣减，日常厨房很难坚持超过两周 |
| **下厨房** | 闭源免费社交平台（含广告与社区内容） | 中文图文菜谱搜索与厨友交流 | 无需部署，手机 App / 网页 | 账号与收藏绑定平台云端 | 搜索特定菜名和看厨友实拍翻车图非常方便 | 收藏夹不能对接自家冰箱余量，也无法批量导入外部 B站/YouTube 视频并脱机使用 |
| **`low-friction-meals`** | MIT 开源（Python 3.12 标准库 + 严格 TypeScript 单文件） | 207 道 10×5 起步库 + 批量导入 + 冰箱配菜 + 灶台模式 + 小票同步 | 零服务端，零外部 CDN 单文件 HTML | 100% 本地 `localStorage` 与 gitignored JSON | 零双录小票同步、≤3 道防瘫痪筛选、批量导入收藏夹与手机灶台防息屏 | 刻意不做 500 篇网页菜谱爬虫、卡路里计算和多人云端实时推送 |

边界其实很清楚：

- 想收集几百篇长图文网页菜谱、维护家族电子食谱书：**Mealie**、**Tandoor Recipes** 或 **Paprika 4** 更专业。
- 家里几个人进超市要在不同手机上实时划掉同一张购物清单：**AnyList** 或 **KitchenOwl** 更好用。
- 健身减脂需要精确计算热量缺口与三大营养素：**Eat This Much** 或 **Grocy** 更合适。
- 周末想找一道从未做过的新菜灵感、看看大家实拍效果：**下厨房**依然是最顺手的入口。

## 怎么上手用，以及技术栈取舍

想先看是不是贴合自己晚上下班的节奏，打开浏览器 30 秒就能试起来：

1. 打开[在线双语厨房看板](https://liyuk.github.io/low-friction-meals/)（默认支持中英切换），点击顶部的 **「开始我自己的厨房（清空演示）」** 切换到空白厨房。
2. 在「冰箱与买菜」快速点选你家里常备的几样食材（比如鸡蛋、番茄、豆腐、上海青、冷冻水饺），再到「视频收藏夹」把你 B站/YouTube 收藏夹里常看的链接整段粘贴进 **「批量导入 B站/YouTube 收藏」**。
3. 下班前打开「今晚吃啥」，选一下累不累、愿意洗几口锅，点出 1 到 3 道菜，进厨房时再点开卡片上的「灶台模式」放在手机支架上。

所有数据都保存在本地浏览器的 `localStorage` 里，页面是零外部 CDN 的单文件 HTML，也能导出整份 JSON 备份。如果你想在终端里跑命令行、接入 `home-ledger-harness` 的小票，或者用 AI 编程助手帮你管理个人厨房目录，可以克隆仓库。后端只用 Python 3.12 标准库（零第三方 `pip` 依赖），前端仅有一个开发期依赖 `typescript`：

```bash
git clone https://github.com/Liyuk/low-friction-meals.git
cd low-friction-meals

# 安装 TypeScript 并执行严格类型检查，生成单文件产物并运行全部测试
npm ci && npm run typecheck
python3 scripts/build_demo.py
PYTHONPATH=src python3 -m unittest discover -s tests -v

# 按主食材分类、菜品形态与冰箱余量筛选今晚菜谱
PYTHONPATH=src python3 -m low_friction_meals videos --pick --mood exhausted_10m --max-pans 1
PYTHONPATH=src python3 -m low_friction_meals videos --group eggs_dairy --format stir_fry

# 将 home-ledger-harness 小票幂等导入个人隔离目录，并验证不变量
PYTHONPATH=src python3 -m low_friction_meals import-ledger --data-dir local_data --receipt-file path/to/receipts.json
PYTHONPATH=src python3 -m low_friction_meals verify
```

个人厨房数据目录（`local_data/`、`data/`、`inbox/`）默认在 `.gitignore` 里，和开源代码完全隔开。系统特意压薄依赖、不做网页长菜谱抓取、不记卡路里，也不做多人云端实时同步——对大多数一个人或两口之家来说，少点一个需要每天维护的系统，晚上能用 10 分钟少洗一口锅做出热饭，就够用了。
