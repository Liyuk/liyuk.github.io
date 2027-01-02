---
title: Stitch 配合 Coding Agent：iOS 相机 App 的界面探索与版本对齐工作流
seoTitle: Stitch 配合 Coding Agent 做 iOS App UI 工作流
description: 记录用 Google Stitch 2D 画布配合 Coding Agent 推进一款原生 iOS 相机 App 的界面工作流：先锁设计系统、把探索和废案留在画布上、通过版本对齐约束 Agent，再交给 Xcode 做原生实现。
locale: zh-CN
translationStatus: original
createdAt: 2027-01-02
publishedAt: 2027-01-02
type: case-study
draft: false
tags: [ios, design-system, workflow, ai, coding-agent, human-ai-collaboration]
translationKey: 2027/01/stitch-ios-camera-app-workflow
primaryQuery: "Google Stitch iOS App UI 工作流"
searchIntent: howto
relatedQueries:
  - "Stitch DESIGN.md SwiftUI"
  - "AI 设计工具 配合 Coding Agent"
  - "独立开发 iOS 界面设计 流程"
---

最近在打磨一款原生 SwiftUI + Metal 的胶片模拟相机 App。产品本身还在迭代，这篇不展开具体功能、机型阵容、配方列表或发布计划，只聊一个可复用的工作流问题：**一个人带着 Coding Agent 做视觉要求很高的 iOS App，界面怎么推进才不会越写越散？**

普通工具类页面直接开 Xcode 让 Agent 写 SwiftUI 很快。但相机这种高度依赖暗场克制、间距节奏和视觉层级的产品，聊到第六个页面就明显崩了：AI 会在不同弹窗里各自发明差不多但其实不一样的灰阶、圆角和字号；改一次取景器布局就得重构好几个 View。

换用 **Google Stitch** 之后，整套流程的主轴收束成一句话：**把产品设计、交互探索和版本约束全部留在 2D 画布上解决，再通过 Stitch MCP 交给 Coding Agent 落成原生代码。**

![Stitch 配合 Coding Agent 的三真相源闭环工作流架构图](/images/writing/stitch-ios-camera-app-workflow/stitch-workflow-loop.svg)

## 最短可执行路径（如果你想照着做）

1. 先写好 `DESIGN.md`（色阶、间距、圆角、动效曲线），并 1:1 搬进 SwiftUI `Theme` 枚举。
2. 在 Stitch 画布上并行探索多个方向，推翻的方案打上 `[废案]` 留在原地。
3. 画布上按功能行排开，给关键交互钉短便签，并在标题或存档文档里标明版本号。
4. 通过 Stitch MCP 让 Coding Agent 读指定版本节点实现视图；只把设计和视觉交给 Stitch，Metal/手势/安全区自己把关。
5. 把模拟器/真机截图回贴到设计稿旁边对照；有改动先改画布版本，再同步代码。

## 一、先锁死 `DESIGN.md`，1:1 映射进 `Theme`

以前让 AI 写界面容易跑偏，是因为每次都只在聊天里口头描述“深色、克制、一点暖金色”——模型每天对“克制”的理解都在漂。

这次开工前先定好 `DESIGN.md`，把关键数值落成硬规范（例如）：

```markdown
- background: #151311
- surface: #211F1D / surfaceHigh: #2C2927
- accent: #FFBA56
- spacing: 4pt base (xs: 4, sm: 8, md: 12, lg: 16, xl: 24)
- radius: sm: 4, card: 6, sheet: 18
```

落到 Xcode 工程时，直接 1:1 对应成单一真相源的 SwiftUI `Theme` 枚举：

```swift
public enum CameraTheme {
    public static let background = Color(hex: 0x151311)
    public static let surface = Color(hex: 0x211F1D)
    public static let surfaceHigh = Color(hex: 0x2C2927)
    public static let accent = Color(hex: 0xFFBA56)
    public enum Spacing {
        public static let xs: CGFloat = 4
        public static let sm: CGFloat = 8
        public static let md: CGFloat = 12
        public static let lg: CGFloat = 16
        public static let xl: CGFloat = 24
    }
    public enum Radius {
        public static let sm: CGFloat = 4
        public static let card: CGFloat = 6
        public static let sheet: CGFloat = 18
    }
}
```

从此页面里不准随手写死魔法数字。换了新会话或新 Agent，只要交代一句“严格走主题 Token”，灰阶和圆角漂移基本就断了。

## 二、设计探索：40 个节点与留在画布上的 `[废案]`

推进到中后期，这块画布上攒了接近 40 个节点，涵盖主取景器、切换抽屉、拟物机身、暗房相册、账户/订阅页、调试控制台以及多版图标方案。在画布上改细节很顺手，又能靠整套 `DESIGN.md` 从全局约束所有页面的标准规范。

![Stitch 40 节点画布分区、InteractionFlowMap 与废案角落示意图](/images/writing/stitch-ios-camera-app-workflow/stitch-canvas-layout.svg)

里面最反直觉、但也最省事的动作是：**推翻某个方向后不删掉它，而是在标题里打上 `[废案]` 留在画布角落。**

比如画布上至今还留着类似 **`[废案] 单手街拍拨盘模式`** 这样的节点，备注里写明否决原因（和当前取景器操控心智冲突、窄屏下误触率高）。在拉长到几十轮的协作里，人和 Agent 都特别容易“失忆式返工”——隔两天又满怀热情地重提被毙掉的方案。留着废案当路标，新会话一扫画布就知道哪些路已经封死。

## 三、一轮真实的 Agent 交接，以及怎么解决版本漂移

举一轮实际发生的交接：之前改取景器抽屉时，如果直接口头让 Agent 改 SwiftUI，前后折腾了 3–4 轮还在反复修圆角和按钮层级；换成画布流之后，做法是：

1. 先在画布上定稿目标节点，旁边钉一条短便签，写明手势与暗房联动的边界（例如：“点击切换卡片仅改预览态，不立即关闭抽屉；下拉收起时保留上次选中的状态”）。
2. 新开 Coding Agent 会话，明确指定读画布上的目标节点（配合按功能行排开的交互总览指针图 `InteractionFlowMap`，一眼看清哪个弹层归哪个入口管），让它严格按 `Theme` 产出视图。最小交接指令大概长这样：

```text
以 Stitch 画布上标注 v2 的「取景器抽屉」节点为准，通过 MCP 读取结构与便签。
要求：所有颜色、间距、圆角严格绑定 CameraTheme，禁止硬编码 hex / pt。
禁区：不要改动安全区避让与 MTKView 实时取景管线，不要把 HTML 绝对定位照搬成固定像素偏移。
```

3. 模拟器跑起来后，把实机截图上传回贴到设计稿旁边对照；一眼看出 Agent 把 `Spacing.md`（12pt）误写成了 `Spacing.sm`（8pt）、标题字重也从 `.medium` 偏成了 `.semibold`，直接回画布核对 Token 后改一轮代码，两轮就收口了。

这中间最容易踩的坑是：**Agent 的对话记录会跟 Stitch 画布慢慢不一致**。聊了几轮之后，Agent 很容易分不清哪版结构是新的、哪版是旧的。

我的硬规矩是三件套：**所有改稿先从 Stitch 发起 → 节点标题和配套文本存档带明确版本号（如 `v2` / 日期后缀） → 开新会话第一句交代“以画布上 `vN` 为准”**。说到底，设计稿、需求稿和实现代码三者的版本对齐，比单个工具本身更关键。

更细一层，这里还要厘清**需求文档与设计稿的主从关系**。开工前我还是会把需求文档写清楚，再转成设计稿，并在画布节点里塞进足够的上下文，让 Agent 一读就知道哪些已经是定稿。遇到交互分支特别复杂的需求，设计稿很难装下所有状态，这时必须**以需求文档为主来更新**，再让设计稿跟着需求文档同步；如果需求本身不复杂，设计稿就可以直接兼任原型需求稿。我也试过反过来让 Coding Agent 顺手去指挥或回改设计稿，实际跑下来很容易因为**两边上下文不通**而改乱——所以更稳的办法还是**按顺序单向改**，或者定期手动做一次双向对齐。

## 四、分工边界：Stitch 管设计与视觉，工程实现归自己

Stitch 输出本质上是 HTML/CSS，它的强项就是解决设计和视觉问题：

- **直接承接的**：色板层级、排版比例、4pt 间距、圆角档位、抽屉/卡片信息结构，以及空状态、账户/订阅、调试面板等常规视图。
- **必须自己原生写的**：`AVFoundation` + `CVMetalTextureCache` + `MTKView` 零拷贝实时取景管线、安全区与灵动岛避让、触感与快门声同步、滑动/长按/双击的手势消歧，以及真机帧率和发热预算。

每次让 Agent 写原生侧代码时，我都会显式把这两块拆开交代，禁止它为了“像素级还原 HTML”去破坏安全区或引入多余的动画重绘。落到 SwiftUI 时的“约束翻译”规则大致就这四条：

| Stitch HTML/CSS | SwiftUI 原生约束 | 为什么不照搬 |
| :--- | :--- | :--- |
| `position: absolute` | `.overlay` + `safeAreaInset` | 避免撞灵动岛与不同机型安全区 |
| 固定 `px` 间距 | `CameraTheme.Spacing.*` | 断绝魔法数字和跨页面漂移 |
| `box-shadow` 阴影层级 | 扁平 `surface` / `surfaceHigh` | 暗场下阴影发脏，靠表面明度分层 |
| 固定 `flex` 宽高 | `HStack` / `VStack` + Dynamic Type | 兼容系统字体缩放与窄屏布局 |

## 五、三份真相源与负向记忆（为什么它能复用）

把这套工作流抽离出来，其实是一套跨工具都成立的协作模型：

- **Stitch 画布 = 设计意图与负向记忆**：对照工程里的 ADR（架构决策记录），`[废案]` 和短便签本质上是给无状态 Agent 挂载的外部化负向记忆，告诉它“哪些路已经否决”。
- **`Theme` / 代码 = 运行时约束**：对照 W3C Design Tokens 的思路，把 HTML/CSS 当作中间表示，**design-to-code 是“约束编译”，不是像素临摹**。
- **模拟器截图 = 验收证据**：回贴到画布旁边，让偏差落到具体 Token 上闭环。

## 六、对比直接写 SwiftUI 与 Figma

- **对比直接让 Agent 写 SwiftUI**：在画布上花 30 分钟并行否掉三个交互方向，远比在 Xcode 里重构三套 SwiftUI 视图层级便宜。产品设计、交互和实验版本全在画布上先定好，只有工程架构和代码实现才交给 Coding Agent。
- **对比 Figma**：多人设计团队需要精细的组件变体库、设计评审权限和规范沉淀，Figma 依然更强；Stitch 目前在组件变体和多人协作治理上偏弱。但对于**一个人 + Coding Agent 的短闭环**，Stitch MCP 能直接读节点、改稿、传截图，省掉了大量“导出 PNG → 贴聊天框 → 手动量间距”的搬运。
- **对比“不画底稿直接写”与适用边界（App/Web vs 游戏）**：我也经历过不画设计稿、直接让 AI 裸写界面的阶段，偶尔一两页确实会让人眼前一亮，但页面一多就会迅速沦为千篇一律的模板味。真要打破这种 AI 感，人工介入只有两条路：要么你本身判断力很强，能用极丰富的语言把设计要求说透；要么就用 Stitch 这类自带产品设计框架的工具先打好底稿，再让 Agent 对着底稿反复矫正。不过**这条路只适合 Web 和移动端 App**（即便如此，最终代码还原还是会有偏差，需要人工收口）；**游戏界面千万别用它**——实测效果非常糟糕，游戏 UI 还是得靠生图模型去生成，并且把资产拆得足够细碎、单独出图，才真的可控。

## 收个尾

这套流程跑下来，其实也暴露了不少现实问题——后来跟朋友聊起这事，大家都有同感：**AI 产出的界面和创作细节，终究离不开人一遍遍 review 和校准。** 人眼对比例、留白和手感更敏锐，也分得清“看着差不多、凑合能用”和“真的舒服”之间的差别；真要彻底**“去 AI 味”**，模型目前还很难独自达到人的水准——它能稳稳帮你托到 **60 分**，剩下的 40 分，依然取决于人的审美、克制和耐心。

但反过来也得感慨一句：当整条工作流真正跑顺之后，现在的 AI 模型能力确实已经强得惊人。它当然出不了真机镜头手感、组件变体管理也还不够重，却稳定兑现了两件事：**全程约束可控**（设计系统、废案、版本号和代码都在一条线里），以及**一个人能顺畅串起一个小团队上下游的活儿**。既然“什么都能做出来”的门槛已经被大幅拉低，接下来真正拼的，本质上回到了**需求的挖掘、对需求的理解，以及怎么把这些零散能力串成真正好用的产品**。
