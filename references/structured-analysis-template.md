# 📐 UI 视觉分析报告模板 v3.1
## Universal Structured Visual Analysis for Screenshot-to-Code Replication

> **版本**: v3.1
> **适用范围**: 所有 UI 复现任务（Page、Modal、Dashboard、Form、Component、Mobile、Dark Theme 等）
> **使用对象**: 由 AI 在 Stage 1（分析阶段）填写，作为 Stage 2（代码生成阶段）的强制输入
> **核心原则**: 先路由后分析 → 先结构后样式 → 先定性后定量 → 模糊处标注置信度

---

## 🚦 Step 0: 复杂度路由（分析前必须执行）

> **这是整个模板的入口。在填写任何 Layer 之前，必须先完成此步骤，确定执行路径。**
> AI 不得跳过此步骤，不得默认执行全部 Layer。

### 判断规则

观察截图，按以下顺序匹配，**命中第一个符合的等级即停止**：

```
包含以下任意一项 → Level 4 · System
  - 截图中存在浮层叠加（Modal、Drawer、Popover 同时可见）
  - 明确需要支持 Dark / Light 双主题
  - 存在复杂多步骤表单（3 个以上联动字段 + 验证逻辑）
  - 存在实时数据 + 多种数据状态同屏展示

包含以下任意一项 → Level 3 · Page
  - 有明确的顶部导航 + 主内容区 + 底部结构（3 个以上独立区域）
  - 完整页面截图（而非局部组件）
  - 存在侧边栏或多列布局

包含以下任意一项 → Level 2 · Block
  - 一个独立功能区块（登录框、卡片组、表单、Navbar、设置面板）
  - 包含 2–4 个子组件的复合组件
  - 存在交互状态（按钮、输入框、Tab 等）

以上都不符合 → Level 1 · Atom
  - 单个原子组件：一个按钮、一个 Badge、一个输入框、一个图标
```

---

### 执行路径表

**命中等级后，只执行对应行中标记为 `●` 的 Layer，标记为 `—` 的 Layer 跳过，标记为 `▲` 的按需执行。**

| Layer | 内容 | L1 Atom | L2 Block | L3 Page | L4 System |
|-------|------|:-------:|:--------:|:-------:|:---------:|
| **L0** | 平台与技术栈识别 | ● | ● | ● | ● |
| **L1** | 元信息（视口/断点） | — | ● | ● | ● |
| **L2** | 布局骨架 + ASCII 图 | — | ● | ● | ● |
| **L3** | 层叠上下文 (z-index) | — | ▲有浮层时 | ▲有浮层时 | ● |
| **L4** | 组件实例详细定义 | ● | ● | ● | ● |
| **L5** | 视觉样式（色/字/距/影） | ● | ● | ● | ● |
| **L6** | 数据状态机 | — | ▲有表单/列表时 | ● | ● |
| **L7** | 动效与交互行为 | ▲有 hover 时 | ● | ● | ● |
| **L8** | 资产清单（图标/图片/字体） | ▲有图标/图片时 | ● | ● | ● |
| **L9** | 完整文本提取 | ● | ● | ● | ● |
| **L10** | 无障碍 (A11y) | — | ▲有表单/按钮时 | ● | ● |
| **L11** | 完整性自检 | ● 简化版 | ● 简化版 | ● 完整版 | ● 完整版 |

> **跳过 Layer 时，必须在报告开头写明**：`Layer X: skip — 原因`，不允许静默跳过。

---

### 路由结果声明（必填）

在开始正式分析前，在报告开头输出以下声明块：

```
╔══════════════════════════════════════╗
║  复杂度等级: Level __  · ____        ║
║  执行 Layers: L__ L__ L__ ...        ║
║  跳过 Layers: L__ (原因) L__ (原因)  ║
║  判断依据: ____（一句话描述截图特征） ║
╚══════════════════════════════════════╝
```

---

## ⚙️ 填写约定

| 符号 | 含义 |
|------|------|
| `★` | 当前等级下必填，不可跳过 |
| `☆` | 当前等级下选填，视实际内容决定 |
| `[conf:高/中/低]` | 置信度标注，**模糊区域必须就地标注** |
| `____` | 待填写的值 |
| `(skip: 原因)` | 显式跳过，需说明原因 |

### 各等级分析顺序

```
L1 Atom  → L0 → L4 → L5 → L9 → L11(简化)
L2 Block → L0 → L1 → L2 → L4 → L5 → [L3] → [L6] → L7 → L8 → L9 → [L10] → L11(简化)
L3 Page  → L0 → L1 → L2 → [L3] → L4 → L5 → L6 → L7 → L8 → L9 → L10 → L11(完整)
L4 System→ 全部 Layer，L3/L6/L10 标注为深度分析
```

---

## ★ Layer 0: 平台与技术栈识别 (Platform & Stack Fingerprinting)

> **目标**: 在开始分析前，识别截图来自什么技术环境，以便代码还原选择正确的实现路径。

### 0.1 界面类型识别

| 字段 | 值 | 置信度 |
|------|-----|--------|
| **界面形态** | Web App / Native Mobile (iOS/Android) / Desktop App / Mini Program / 其他: ____ | [conf: ] |
| **操作系统特征** | macOS / Windows / iOS / Android / 无明显特征 | [conf: ] |
| **深浅色模式** | Light Mode / Dark Mode / 系统自适应 / 高对比度 | [conf: ] |
| **语言/文字方向** | LTR / RTL / 双向混排 | [conf: ] |
| **分辨率感知** | 普通屏 (1x) / Retina/HiDPI (2x/3x) / 不确定 | [conf: ] |

### 0.2 技术栈推断

> 通过视觉特征（圆角规律、间距节奏、组件形态）推断可能使用的 UI 框架，影响代码还原策略。

| 字段 | 推断值 | 推断依据 |
|------|--------|----------|
| **疑似 UI 框架** | Shadcn/ui / Ant Design / Material UI / Tailwind + 自定义 / Bootstrap / Radix / 未知 | ____ |
| **疑似前端框架** | React / Vue / Angular / Svelte / 原生 HTML / 不可判断 | ____ |
| **图标库特征** | Lucide / Heroicons / Font Awesome / Phosphor / Radix Icons / 自定义 SVG / Emoji / 混用 | [conf: ] |
| **字体特征** | 系统字体栈 / Google Fonts (名称: ____) / 自定义字体 / 不确定 | [conf: ] |

### 0.3 设计风格标签

> 勾选所有适用的风格标签，影响颜色、阴影、动效的还原策略。

- [ ] **Flat Design** — 无阴影，无渐变
- [ ] **Neumorphism** — 内嵌光影、柔和立体
- [ ] **Glassmorphism** — 毛玻璃、半透明背景
- [ ] **Material Design** — 高度阴影、明确层级
- [ ] **Claymorphism** — 圆润 3D 充气感
- [ ] **Brutalism** — 强边框、高对比、无装饰
- [ ] **Cyberpunk/HUD** — 发光边框、暗色、科技感
- [ ] **Corporate/Enterprise** — 中性色、信息密度高
- [ ] **Consumer/Marketing** — 渐变强烈、视觉吸引力优先

---

## ★ Layer 1: 元信息 (Metadata)

### 1.1 基本信息

| 字段 | 值 |
|------|-----|
| **UI 类型** ★ | Page / Modal / Drawer / Tooltip / Dropdown / Card / Form / Table / Dashboard / Section / Component / Other: ____ |
| **业务场景** ★ | ____ （这个 UI 的核心用途是什么？） |
| **复杂度评级** ★ | ⭐ Simple (1-3 区域) / ⭐⭐ Medium (4-6 区域) / ⭐⭐⭐ Complex (7+ 区域) |

### 1.2 视口与容器

| 字段 | 值 |
|------|-----|
| **展示上下文** ★ | [ ] 独立全屏页面  [ ] 弹窗/浮层  [ ] 页内嵌入区块  [ ] 移动端优先  [ ] Iframe 嵌套 |
| **近似尺寸** ★ | 宽度: ____px × 高度: ____px（或 vw/vh 比例） |
| **视口滚动行为** | [ ] 一屏完整 (No Scroll)  [ ] 垂直滚动  [ ] 水平滚动  [ ] 内部局部滚动 |
| **容器最大宽度** | max-w-____ / 无约束 / 全宽 |
| **背景层** | [ ] 无遮罩  [ ] 半透明遮罩 (色: ____)  [ ] 模糊背景 (backdrop-blur-____) |

### 1.3 响应式策略

| 断点 | 宽度范围 | 当前是否分析 | 主要布局变化 |
|------|----------|-------------|-------------|
| Mobile | < 768px | [ ] | ____ |
| Tablet | 768–1024px | [ ] | ____ |
| Desktop | > 1024px | [ ] | ____ |
| Wide | > 1440px | [ ] | ____ |

---

## ★ Layer 2: 布局骨架 (Layout Skeleton)

### 2.1 全局 ASCII 布局图 ★

> **规则**: 必须在填写任何其他内容前完成此图。
> - `[Row]` / `[Col]` 标注 flex 方向
> - `flex-1` / `w-1/2` / `40%` 标注比例关系
> - `sticky` / `fixed` / `absolute` 标注定位特殊性
> - `~px` 标注关键尺寸估值

```
┌──────────────────────────────────────────────────────────────┐
│ 整体容器 (max-w: ____, bg: ____)                              │
│                                                               │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ [Region A] ____                                          │ │
│ │ Layout: [____], H: ~____px                               │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                               │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ [Region B] ____  [Layout: Row]                           │ │
│ │ ┌─────────────────────┬────────────────────────────────┐ │ │
│ │ │ [B1]                │ [B2]                           │ │ │
│ │ │ flex: 1 (~__%)      │ flex: 1 (~__%)                 │ │ │
│ │ └─────────────────────┴────────────────────────────────┘ │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                               │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ [Region C] ____ (sticky bottom / fixed)                  │ │
│ └──────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

### 2.2 区域清单 ★

> 按从上到下、从左到右顺序列出所有区域，**不允许遗漏**

#### **[Region A]** ____

| 属性 | 值 |
|------|----|
| **位置** | Top / Middle / Bottom / Floating |
| **布局方向** | Flex Row / Flex Col / Grid (cols: ____) / Stack / Absolute |
| **对齐方式** | justify: ____ / align: ____ |
| **定位类型** | static / sticky top / sticky bottom / fixed / absolute |
| **与父容器关系** | 直属子元素 / 嵌套于 [____] 内 |
| **背景** | 色: ____ / 渐变: ____ / 无 |
| **边框/分隔** | [ ] 无  [ ] 上  [ ] 下  [ ] 左  [ ] 右  [ ] 四周  描述: ____ |
| **内边距** | px-____ py-____ 或 p-____ |
| **外边距/间距** | mt-____ 或 与上方区域 gap: ____ |
| **溢出处理** | overflow-hidden / overflow-auto / 不限 |
| **包含子区域/组件** | （列出直接子元素名称） |

*(以下区域同格式重复)*

#### **[Region B]** ____
*(同上...)*

#### **[Region C]** ____
*(同上...)*

### 2.3 栅格系统分析 ☆

> 识别是否存在规律性栅格对齐

| 字段 | 值 |
|------|----|
| **基础单位** | 4px / 8px / 10px / 不规则 |
| **列数系统** | 12列 / 24列 / 自定义 (____列) / 无 |
| **列间距** | gap-____ (____px) |
| **页面侧边距** | px-____ (____px) |
| **识别依据** | （描述是从哪些元素对齐关系中推断出栅格的） |

### 2.4 空间关系矩阵 ★

| 关系类型 | 区域 A | 区域 B | 具体描述 |
|----------|--------|--------|---------|
| 左右并列 | | | |
| 上下堆叠 | | | |
| 包含嵌套 | | | |
| 分隔线 | | | |
| 绝对定位叠加 | | | |

---

## ★ Layer 3: 层叠上下文 (Z-Index & Stacking Context)

> **目标**: 精确描述所有有位置叠加关系的元素。**只要存在浮层、弹窗、Tooltip、下拉菜单、角标、固定导航中的任何一种，此 Layer 必填。**

### 3.1 层级快照图

> 从底层到顶层，依次列出所有层

```
Layer 层级图（从底层→顶层）:

z-0  [页面背景/基础内容]
z-10 [Sticky Header]
z-20 [Dropdown / Popover]
z-30 [Drawer / Side Panel]
z-40 [Modal Overlay 遮罩]
z-50 [Modal Content 内容]
z-60 [Toast / Snackbar 通知]
z-70 [Tooltip]
z-80 [全局 Loading 覆盖层]
```

*(根据实际截图调整，删除不存在的层)*

### 3.2 层叠实例表

| 元素名称 | position 类型 | z-index | 是否创建新的 stacking context | 触发条件 |
|----------|--------------|---------|-------------------------------|---------|
| Sticky Header | sticky | 10 | 是 (transform/opacity) | 页面滚动时 |
| Modal 遮罩 | fixed | 40 | 是 | 点击触发后 |
| Modal 内容 | fixed | 50 | 是 | 同上 |
| Tooltip | absolute | 70 | 是 | hover/focus |
| Toast | fixed | 60 | 是 | 操作反馈时 |

*(根据截图实际情况填写)*

### 3.3 特殊层叠注意事项

- [ ] 是否有 `overflow: hidden` 父级裁切了绝对定位子元素？位置: ____
- [ ] 是否有 `transform` / `filter` / `opacity < 1` 意外创建了新的 stacking context？位置: ____
- [ ] Modal 是否 portal 到 `<body>` 末尾（脱离原始 DOM 位置）？____
- [ ] 是否存在多层 Modal 嵌套？描述: ____

---

## ★ Layer 4: 组件实例 (Component Instances)

### 4.1 组件类型总览

| 组件 ID | 组件名称 | 出现次数 | 布局方式 | 是否有变体 |
|---------|----------|----------|---------|-----------|
| C01 | | | | [ ] 有 [ ] 无 |
| C02 | | | | [ ] 有 [ ] 无 |
| C03 | | | | [ ] 有 [ ] 无 |

### 4.2 组件详细定义

> **每种组件类型必须单独完整描述，不允许写"同上"**

#### **[C01]** ____(组件名称)____

**DOM 结构骨架**:
```html
<div class="[组件根元素类名]">
  <!-- 内部结构骨架 -->
</div>
```

**变体清单 (Variants)**:

| 实例编号 | 变化的属性 1 | 变化的属性 2 | 变化的属性 3 | 文本内容 |
|---------|------------|------------|------------|--------|
| Instance 1 | | | | |
| Instance 2 | | | | |

**共同样式**:
- 尺寸: w-____ h-____
- 圆角: rounded-____
- 内边距: p-____
- 背景: ____
- 边框: ____
- 阴影: ____
- 文字: text-____ font-____

*(其他组件重复以上格式)*

### 4.3 原子元素清单

| 元素类型 | 出现次数 | 说明 | 对应语义标签 |
|---------|----------|------|------------|
| 主标题 (H1) | | | `<h1>` |
| 二级标题 (H2/H3) | | | `<h2>/<h3>` |
| 正文段落 | | | `<p>` |
| 内联文字 | | | `<span>` |
| 主要按钮 | | | `<button>` |
| 次要按钮 | | | `<button>` |
| 图标按钮 | | | `<button aria-label="____">` |
| 链接 | | | `<a>` |
| 输入框 | | | `<input type="____">` |
| 多行输入 | | | `<textarea>` |
| 选择器 | | | `<select>` / 自定义 |
| 复选框 | | | `<input type="checkbox">` |
| 单选框 | | | `<input type="radio">` |
| 开关 Toggle | | | `<button role="switch">` |
| 图片 | | | `<img>` |
| 图标 (SVG) | | | `<svg>` / `<i>` |
| 分隔线 | | | `<hr>` / border |
| 徽章/标签 Tag | | | `<span>` |
| 进度条 | | | `<progress>` / div |
| 头像 Avatar | | | `<img>` / div |
| 表格 | | | `<table>` / grid |
| 面包屑 | | | `<nav aria-label="breadcrumb">` |
| 分页器 | | | `<nav>` |
| Toast/通知 | | | `<div role="alert">` |
| 加载指示器 | | | `<div role="status">` |

---

## ★ Layer 5: 视觉样式 (Visual Styles)

### 5.1 颜色系统 ★

> **要求**: 所有主要颜色必须精确提取（像素采样或视觉识别），禁止使用 "大约是蓝色" 这类描述。

#### 主色调

| Token 名 | HEX / RGB | Tailwind 最近类 | 用途描述 | 采样坐标参考 |
|---------|-----------|----------------|---------|------------|
| `color-primary` | | | | |
| `color-primary-hover` | | | | |
| `color-primary-active` | | | | |
| `color-secondary` | | | | |
| `color-accent` | | | | |

#### 中性色

| Token 名 | HEX / RGB | Tailwind 类 | 用途 |
|---------|-----------|------------|------|
| `bg-page` | | | 页面最底层背景 |
| `bg-surface` | | | 卡片/面板背景 |
| `bg-surface-raised` | | | 浮层/Modal 背景 |
| `bg-subtle` | | | 微弱区分背景 |
| `text-primary` | | | 主标题/重要文本 |
| `text-secondary` | | | 正文/描述文本 |
| `text-tertiary` | | | 辅助/Placeholder |
| `text-disabled` | | | 禁用状态文本 |
| `text-on-primary` | | | 主色背景上的文字 |
| `border-default` | | | 默认边框 |
| `border-strong` | | | 强调边框 |
| `border-focus` | | | 焦点环颜色 |

#### 语义色

| Token 名 | HEX | Tailwind 类 | 用途 |
|---------|-----|------------|------|
| `color-success` | | | 成功/确认 |
| `color-success-bg` | | | 成功背景 |
| `color-warning` | | | 警告/注意 |
| `color-error` | | | 错误/危险 |
| `color-info` | | | 信息/提示 |

#### 渐变 ☆

| Token 名 | 起始色 | 结束色 | 中间色 (如有) | 方向 | Tailwind / CSS |
|---------|--------|--------|--------------|------|---------------|
| | | | | | |

#### 暗色主题映射 ☆

> 如截图为暗色主题，或需要同时支持明暗切换，填写此项

| Light Token | Light 值 | Dark Token | Dark 值 |
|-------------|----------|------------|--------|
| `bg-page` | | `dark:bg-page` | |
| `bg-surface` | | `dark:bg-surface` | |
| `text-primary` | | `dark:text-primary` | |
| `border-default` | | `dark:border-default` | |

### 5.2 排版系统 ★

| 级别 | 字号 (px/rem) | 字重 (数值) | 行高 | 字符间距 | 大小写 | Tailwind 类 |
|------|--------------|------------|------|---------|--------|------------|
| Display | | | | | | |
| H1 | | | | | | |
| H2 | | | | | | |
| H3 | | | | | | |
| H4 | | | | | | |
| Body (default) | | | | | | |
| Body Small | | | | | | |
| Caption | | | | | | |
| Overline/Label | | | | | uppercase |  |
| Code | | | | | | |

**字体族声明**:
```css
/* 主字体 */
font-family: '____', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
/* 代码字体（如有） */
font-family: '____', 'Fira Code', monospace;
```

### 5.3 间距系统 ★

| 用途描述 | 像素值 | Tailwind 类 | 典型示例位置 |
|---------|--------|------------|------------|
| 页面水平侧边距 | | px-____ | Container 左右 |
| 页面垂直边距 | | py-____ | Container 上下 |
| 区域间间距 | | gap-____ | Sections 之间 |
| 组件内边距 (大) | | p-____ | Card padding |
| 组件内边距 (小) | | p-____ | Badge/Tag padding |
| 元素间间距 | | gap-____ | Items 之间 |
| 图标与文字间距 | | gap-____ | Icon + Label |
| 行高 (段落) | | leading-____ | 正文 |

### 5.4 圆角与阴影 ★

| 元素类型 | 圆角值 | Tailwind 类 | 阴影描述 | Tailwind 类 |
|---------|--------|------------|---------|------------|
| 页面卡片/面板 | | rounded-____ | | shadow-____ |
| 按钮 (大) | | rounded-____ | | |
| 按钮 (小/pill) | | rounded-full | | |
| 输入框 | | rounded-____ | 内嵌: | ring-____ |
| 图标容器 | | rounded-____ | | |
| 头像 | | rounded-full | | |
| Modal | | rounded-____ | 深阴影: | shadow-____ |
| Tooltip | | rounded-____ | | shadow-____ |
| Dropdown | | rounded-____ | | shadow-____ |
| Badge/Tag | | rounded-____ | | |

### 5.5 特殊视觉效果 ☆

| 效果类型 | 应用元素/位置 | 参数详情 | CSS / Tailwind 实现 |
|---------|-------------|---------|---------------------|
| Backdrop Blur | | blur(____px) | `backdrop-blur-____` |
| Gradient Background | | from-____  to-____ dir: ____ | `bg-gradient-to-__` |
| Glassmorphism | | bg: rgba(__%) + blur + border | |
| Inner Shadow | | inset 0 2px ____ rgba() | `shadow-inner` |
| Glow / Neon | | 0 0 ____px ____ | box-shadow 自定义 |
| Border Gradient | | | 伪元素 / mask |
| Noise / Grain Texture | | | background SVG |
| Animated Gradient | | | bg-animate + gradient |

---

## ★ Layer 6: 数据状态 (Data & UI States)

> **目标**: 描述 UI 在不同数据条件和操作状态下的视觉表现。忽略状态会导致实现不完整。

### 6.1 组件交互状态映射

| 组件名称 | Default | Hover | Focus | Active (按下) | Disabled | Loading |
|---------|---------|-------|-------|--------------|----------|---------|
| 主按钮 | | | ring-____ | scale(0.97) | opacity-50 cursor-not-allowed | spinner |
| 次要按钮 | | | | | | |
| 输入框 | border-____ | border-____ | ring-____ border-____ | | bg-____ | |
| 链接 | | underline | outline | | | |
| 卡片/列表项 | | shadow-up translateY(-2px) | | | | |
| Tab 项 | | | | border-b-2 border-primary | | |
| 开关 Toggle | off: bg-____ | | ring | on: bg-primary | opacity-50 | |
| 复选框 | border-____ | | ring | bg-primary + ✓ | opacity-50 | |
| Accordion/FAQ | 折叠 | bg-subtle | | 展开 + 旋转箭头 | | |

### 6.2 页面/容器级数据状态

> 任何展示数据列表、表格、卡片集的区域，必须填写以下状态

| 区域名称 | Loading 状态 | Empty 状态 | Error 状态 | 部分数据状态 |
|---------|------------|----------|----------|------------|
| | Skeleton 占位 / Spinner | 图示 + 文案 | 错误图示 + 文案 + 重试按钮 | 分页 / 加载更多 |

**Loading Skeleton 描述**:
- 骨架颜色: bg-____ (占位块) / animate-pulse 动画
- 骨架形状: 文字行 (h-____ rounded-____) / 图片块 / 卡片轮廓
- 骨架与真实内容的尺寸一致性: [ ] 一致  [ ] 近似  [ ] 固定占位

**Empty State 描述**:
- 图示: [ ] 插画  [ ] 图标  [ ] 无图  内容: ____
- 主文案: ____
- 副文案: ____
- 行动按钮: [ ] 有 (文案: ____)  [ ] 无

**Error State 描述**:
- 错误类型: 网络错误 / 权限错误 / 数据异常
- 图示: ____
- 文案: ____
- 恢复操作: [ ] 重试按钮  [ ] 跳转链接  [ ] 无

### 6.3 表单验证状态 ☆

> 存在任何表单输入元素时必填

| 输入字段名 | 正常态 | 聚焦态 | 有效态 | 错误态 | 禁用态 |
|----------|--------|--------|--------|--------|--------|
| | | ring border | ✓ 图标 + 绿色边框 | ✗ 图标 + 红色边框 + 错误文案 | |

**表单错误文案位置**: 输入框下方 / 右侧 / Tooltip / Toast
**错误文案样式**: text-____ text-error (____px)

---

## ★ Layer 7: 动效与交互行为 (Motion & Interaction)

### 7.1 微交互过渡 (Micro-Transitions)

| 触发元素 | 变化属性 | 持续时间 | 缓动函数 | Tailwind / CSS |
|---------|---------|---------|---------|---------------|
| 按钮 Hover | background-color | 150ms | ease | `transition-colors duration-150` |
| 按钮 Active | transform scale | 100ms | ease-out | `transition-transform active:scale-95` |
| 卡片 Hover | shadow + translateY | 200ms | ease-out | `transition-shadow hover:-translate-y-0.5` |
| 链接 Hover | color + underline | 150ms | ease | |
| 输入框 Focus | border + ring | 150ms | ease | |
| 开关切换 | background + thumb | 200ms | ease-in-out | |
| Accordion 展开 | max-height | 300ms | ease | `transition-[max-height]` |

### 7.2 入场/出场动画 ☆

> Modal、Dropdown、Toast、抽屉等有"出现/消失"动画的元素

| 元素 | 入场方向/效果 | 入场时长 | 出场方向/效果 | 出场时长 | 缓动 |
|------|------------|--------|------------|--------|------|
| Modal | fade-in + scale(0.95→1) | 200ms | fade-out + scale(1→0.95) | 150ms | ease-out |
| Drawer | slide-in from right | 300ms | slide-out to right | 250ms | ease-in-out |
| Dropdown | fade-in + translateY(-4px→0) | 150ms | fade-out | 100ms | ease |
| Toast | slide-in from bottom | 250ms | fade-out + slide-up | 200ms | ease |
| Tooltip | fade-in | 100ms | fade-out | 75ms | ease |

### 7.3 滚动行为

| 区域 | 滚动轴 | 触发条件 | 滚动条样式 | 特殊处理 |
|------|--------|---------|----------|---------|
| 页面主体 | Y | 内容超出视口 | 默认 | smooth scroll |
| Modal 内容 | Y | 内容超出 max-h | thin / 隐藏 | 独立滚动 |
| 侧边栏 | Y | 内容超出高度 | 隐藏/hover 显示 | |
| 代码块 | X | 内容超出宽度 | thin | |

### 7.4 Scroll-Triggered 动画 ☆

> 如有元素在进入视口时触发动画

| 元素 | 动画类型 | 触发阈值 | 延迟(级联) | 实现方式 |
|------|---------|---------|-----------|---------|
| | fade-in + translateY | 80% 可见 | 每项 +100ms | IntersectionObserver / AOS |

---

## ★ Layer 8: 资产清单 (Assets Inventory)

### 8.1 图标系统

| 图标位置/用途 | 图标内容描述 | 推断来源库 | 尺寸 (w×h) | 颜色 | 是否可交互 |
|-------------|------------|---------|-----------|------|----------|
| | | Lucide / Heroicons / FA / 自定义 | | | [ ] 是  [ ] 否 |

**图标库引入方式** (推断):
- [ ] React 组件 `import { Icon } from 'lucide-react'`
- [ ] SVG sprite
- [ ] 字体图标 `<i class="fa fa-____">`
- [ ] 内联 SVG
- [ ] CSS background-image

### 8.2 图片与媒体

| 位置 | 内容描述 | 类型 | 尺寸 | 加载策略 | Alt 描述 |
|------|---------|------|------|---------|--------|
| | | 图片/头像/插图/背景/视频封面 | | lazy / eager | |

**图片处理注意**:
- [ ] 头像需要圆角裁切 (rounded-full)
- [ ] 是否存在 object-fit: cover 填充容器
- [ ] 是否存在图片叠加渐变遮罩 (image + gradient overlay)
- [ ] Retina 图片: 是否需要 `srcset` / `2x` 版本

### 8.3 字体资产

| 字体名称 | 字重变体 | 加载来源 | 引入代码 |
|---------|---------|---------|---------|
| | Regular(400) / Medium(500) / SemiBold(600) / Bold(700) | Google Fonts / CDN / 本地 | `@import url(...)` |

---

## ★ Layer 9: 完整文本提取 (Full Text Extraction)

> **零容错标准**: 必须逐字提取，包含所有标点符号、空格、换行。

### 9.1 文本节点清单

| Node ID | 所属区域 | 所属组件 | 层级 (H1/H2/Body/Caption) | 文本内容 (原样) | 对齐方式 | 语言 |
|---------|---------|---------|--------------------------|----------------|---------|------|
| T001 | | | | | left/center/right | zh-CN/en |
| T002 | | | | | | |

### 9.2 占位符 / 提示文本

> 输入框 placeholder、搜索框提示等

| 位置 | Placeholder 内容 | 样式特征 |
|------|-----------------|---------|
| | | text-tertiary / italic |

### 9.3 动态数据占位

> 标注哪些文本是动态数据（不是写死的静态文案）

| 位置 | 占位描述 | 数据类型 | 格式示例 |
|------|---------|---------|---------|
| | 用户名 | string | "张三" |
| | 数字统计 | number | "1,234" |
| | 时间戳 | date | "2026-05-24" |
| | 状态标签 | enum | "进行中" / "已完成" |

### 9.4 特殊字符记录

| 字符 | Unicode | 出现位置 | 注意事项 |
|------|---------|---------|---------|
| 「」| U+300C/D | | 中文书名号，非英文引号 |
| … | U+2026 | | 省略号，非三个句点 |
| · | U+00B7 | | 间隔号 |
| — | U+2014 | | 破折号 |

---

## ★ Layer 10: 无障碍 (Accessibility)

> **此 Layer 不可省略。** 无障碍不仅是合规要求，也是高质量前端实现的判断标准。

### 10.1 颜色对比度检查

| 前景色 | 背景色 | 对比度比值 | WCAG AA (4.5:1) | WCAG AAA (7:1) |
|--------|--------|-----------|-----------------|----------------|
| 主标题 (text-primary) | bg-surface | | [ ] 通过  [ ] 不通过 | |
| 正文 (text-secondary) | bg-surface | | [ ] 通过  [ ] 不通过 | |
| 按钮文字 (text-on-primary) | color-primary | | [ ] 通过  [ ] 不通过 | |
| Placeholder | bg-input | | [ ] 通过  [ ] 不通过 | |
| 禁用文字 | bg-surface | | (豁免) | |

### 10.2 ARIA 语义角色

> 为关键交互元素标注应设置的 ARIA 属性

| 元素 | ARIA Role | 必要属性 | 说明 |
|------|----------|---------|------|
| Modal 弹窗 | `dialog` | `aria-modal="true"` `aria-labelledby="modal-title"` | 需焦点陷阱 |
| Modal 遮罩 | - | `aria-hidden="true"` | 不干扰屏幕阅读器 |
| 导航栏 | `navigation` | `aria-label="主导航"` | |
| 搜索输入 | - | `aria-label="搜索"` / `<label>` | |
| 图标按钮 | - | `aria-label="操作名称"` | 无文字时必须 |
| 加载中 | `status` | `aria-live="polite"` | |
| 错误提示 | `alert` | `aria-live="assertive"` | |
| 列表 | `list` | - | 视情况使用语义 `<ul>/<ol>` |
| Tab 组 | `tablist` | `aria-selected` `role="tab"` | |
| Accordion | `region` | `aria-expanded` | |
| Toggle 开关 | `switch` | `aria-checked` | |

### 10.3 焦点管理

| 场景 | 焦点行为 | 实现要求 |
|------|---------|---------|
| Modal 打开 | 焦点移入 Modal 首个可聚焦元素 | `autoFocus` / `focus()` |
| Modal 关闭 | 焦点返回触发元素 | 记录并恢复 |
| Modal 内 Tab 键 | 焦点陷阱在 Modal 内循环 | Focus Trap 逻辑 |
| 表单错误 | 焦点移至第一个错误字段 | 错误提交后聚焦 |
| 键盘可操作 | 所有点击操作支持回车/空格 | `onKeyDown` 处理 |

- [ ] 是否存在 `outline: none` 但没有替代焦点样式（可见度问题）？
- [ ] 所有 focus-visible 样式是否已标注（通常为 ring-____ ring-offset-____）？

---

## ✅ Layer 11: 完整性自检 (Pre-Stage-2 Gate Check)

> **进入代码生成阶段前，以下每项必须有明确的 YES 或已标注置信度**

### 门控检查表

#### 🏗 布局完整性
- [ ] ASCII 布局图已绘制，且与截图视觉一致
- [ ] 所有可见区域已列出，无遗漏
- [ ] 所有 Flex/Grid 方向已明确（Row vs Column）
- [ ] 并列关系（左右并排）已特别标注
- [ ] 定位特殊性（sticky/fixed/absolute）已标注
- [ ] 层叠上下文已处理（或显式标注为 skip: 无浮层）

#### 🧩 组件完整性
- [ ] 所有组件类型已识别，变体已列出
- [ ] 每种组件的 DOM 骨架已描述
- [ ] 数据状态（loading/empty/error）已填写
- [ ] 表单验证状态已填写（或 skip: 无表单）

#### 🎨 样式完整性
- [ ] 主要颜色已精确提取（HEX 值，非猜测）
- [ ] 字号、字重、行高已记录
- [ ] 关键间距（padding/gap）已记录
- [ ] 圆角、阴影已记录
- [ ] 暗色主题已标注（或 skip: 仅有亮色模式）

#### 📝 内容完整性
- [ ] 所有静态文本已逐字提取
- [ ] Placeholder 文本已记录
- [ ] 动态数据占位已标注
- [ ] 图标已逐一描述并推断来源

#### ♿ 无障碍完整性
- [ ] 关键颜色对比度已检查
- [ ] 主要交互元素的 ARIA 角色已标注
- [ ] Modal/Dialog 的焦点管理已描述

### 整体质量评估

| 指标 | 值 |
|------|----|
| **完整度评分** | ____% (目标 ≥ 90%) |
| **整体置信度** | 高 / 中 / 低 |
| **主要不确定点** | （列出最多 3 个最影响还原精度的模糊点） |
| **建议处理方式** | 直接推断 / 标注 TODO / 请求补充截图 |

**是否准予进入 Stage 2**: ✅ YES / ❌ NO — 需补充: ____

---

## 📎 附录 A: 快速参考卡

### 布局速查

| 视觉效果 | Tailwind 类 | 关键属性 |
|---------|------------|---------|
| 水平并排 | `flex flex-row` | `gap-N` `items-center` |
| 垂直堆叠 | `flex flex-col` | `gap-N` |
| 网格排列 | `grid grid-cols-N` | `gap-N` |
| 自动换行 | `flex flex-wrap` | `gap-N` |
| 居中定位 | `flex items-center justify-center` | |
| 绝对居中 | `absolute inset-0 m-auto` | |
| 粘性顶部 | `sticky top-0 z-10` | |
| 固定底部 | `fixed bottom-0 left-0 right-0 z-30` | |
| 撑满剩余 | `flex-1 min-h-0` | |

### 常见布局陷阱

| ❌ 常见错误 | ✅ 正确做法 |
|------------|------------|
| 左右并排写成上下堆叠 | 明确标注 `flex flex-row` |
| 忽略 sticky 定位 | 标注 `sticky top/bottom + z-index` |
| 遗漏 `overflow: hidden` 裁切行为 | 标注父容器的 overflow 值 |
| 猜测颜色不采样 | Canvas `getImageData` 或视觉精确识别 |
| 只描述默认态，忘记 hover/focus | 每个交互组件的状态都要填 |
| 忽视 z-index 层叠 | Layer 3 层叠分析必填 |
| 把 `transform` 引发的新 stacking context 忽略 | 显式标注创建 stacking context 的属性 |
| 无障碍完全跳过 | Layer 10 对比度检查不可省略 |

---

## 📎 附录 B: 置信度标注规范

> 在任何字段后附加 `[conf:高/中/低]`，说明判断依据

| 置信度 | 含义 | 处理方式 |
|--------|------|---------|
| **高** | 可清晰识别，无歧义 | 直接使用 |
| **中** | 有一定把握，存在小概率误差 | 标注后使用，可标 TODO |
| **低** | 视觉信息不足，主要依赖推断 | 必须在 Stage 2 代码中标注 `// TODO: 验证此值` |

---

## 🔄 版本历史

| 版本 | 日期 | 主要变更 |
|------|------|---------|
| v1.0 | 2024-xx-xx | 初版（针对 Modal 场景） |
| v2.0 | 2026-05-24 | 通用化重构（适用所有 UI 类型） |
| v3.0 | 2026-05-24 | **深度重构**: 新增 Layer 0 平台识别 / Layer 3 层叠上下文 / Layer 6 数据状态 / Layer 10 无障碍；完善数据状态机、暗色主题映射、资产清单、置信度体系；移除模板内嵌示例数据 |
| v3.1 | 2026-05-24 | **自适应路由**: 新增 Step 0 复杂度路由机制（Level 1–4 四档），按等级动态裁剪执行的 Layer 子集，避免简单场景的无效填写损耗 |

---

> 💡 **设计哲学**: 此模板有两层约束。外层是"**路由即效率**"——复杂度路由确保简单场景不被复杂模板拖累，AI 的注意力始终集中在当前截图真正需要分析的维度上。内层是"**约束即精度**"——在已激活的 Layer 内，每一个强制字段都对应一类在代码生成中容易出现偏差的维度。**简单截图轻装上阵；复杂截图全副武装。**
