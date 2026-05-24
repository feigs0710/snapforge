# 📐 通用参考配置模板 (Universal Reference Configuration Template)

> **版本**: v3.0 (通用版)
> **适用引擎**: visual-score.js v3.0 — Universal Visual Scoring Engine
> **核心原则**: 引擎零假设，所有特性通过配置定义

---

## 🎯 设计理念

### ❌ v2.0 的问题（已修复）
```javascript
// 硬编码示例 - 针对特定页面
const featureItems = html.match(/Feature \d:/g).length;  // 只适用于使用指南
const faqItems = html.match(/FAQ Item/g).length;          // 只适用于FAQ组件
```

### ✅ v3.0 的解决方案
```javascript
// 通用化示例 - 适用于任何UI
const containers = detectContainerComponents(html);       // 检测任意容器
const icons = detectIconElements(html);                    // 检测任意方形元素
const parallelRegions = detectParallelRegions(html);      // 检测任意并列区域
const customRules = reference.customRules?.proportion;    // 从配置读取阈值
```

---

## 📋 配置文件结构

```json
{
  "uiType": "modal|page|dashboard|form|component|other",
  
  "layout": {
    "parallelRegions": [],
    "stickyElements": 0,
    "gridCols": [],
    "viewportConstraint": "no-scroll|allow-scroll|allow-hidden-scroll|allow-both",
    "regionCount": 0,
    "contentDensity": { "left": 1.0, "right": 1.0 }
  },
  
  "texts": [
    { "id": "T001", "content": "文本内容" }
  ],
  
  "colors": [
    { "tailwind": "teal-500", "hex": "#14b8a6", "usage": "primary" }
  ],
  
  "components": [
    { "name": "ComponentName", "count": 1, "identifiers": ["class-name", "关键词"] }
  ],
  
  "interactions": 0,
  
  "proportionSpecs": {
    "maxContainerPadding": 6,
    "maxIconSize": 14,
    "maxMargin": 4,
    "referenceSizes": {}
  },
  "customRules": {
    "balance": {
      "enableDensityCheck": true
    }
  }
}
```

---

## 🔧 字段详解

### 1️⃣ uiType — UI类型标识
**必填**，用于日志和报告显示。

| 值 | 适用场景 | 示例 |
|---|---------|------|
| `modal` | 弹窗/对话框 | 使用指南、确认框 |
| `page` | 完整页面 | Landing Page、Article |
| `dashboard` | 仪表盘/控制台 | 数据面板、后台管理 |
| `form` | 表单 | 注册表、设置页 |
| `component` | 单个组件 | Button、Card、Navigation |
| `other` | 其他类型 | 自定义布局 |

---

### 2️⃣ layout — 布局配置

#### `parallelRegions` (可选)
描述并列区域的结构。
```json
"parallelRegions": ["Features|FAQ"]  // 左右并排的两个区域
// 或
"parallelRegions": ["Sidebar|Main|Aside"]  // 三栏布局
```
**用途**: 告诉引擎存在并列布局，需要检测flex/grid实现。

#### `stickyElements` (可选)
期望的Sticky/Fixed定位元素数量。
```json
"stickyElements": 2  // 例如：Modal Header + Footer
```
**用途**: 检测定位元素的完整性。

#### `gridCols` (可选)
期望的Grid列数列表。
```json
"gridCols": [2, 3]  // 存在2列和3列的Grid布局
```
**用途**: 检测Grid布局的完整性。

#### `viewportConstraint` ⭐ (关键)
视口约束要求，影响评分逻辑！
```json
"viewportConstraint": "no-scroll"     // 必须一屏展示，不允许滚动
"viewportConstraint": "allow-scroll"  // 允许垂直滚动
"viewportConstraint": "allow-hidden-scroll"  // 允许滚动但隐藏滚动条（推荐用于Modal/FAQ）
"viewportConstraint": "allow-both"    // 允许垂直+水平滚动
```
**影响**:
- `no-scroll`: 会严格检测overflow策略，禁止overflow-auto/scroll
- `allow-scroll`: 对overflow策略宽容处理
- `allow-hidden-scroll`: 允许 overflow-auto + scrollbar-hide，适用于需要展开内容但不显示滚动条的场景

#### `regionCount` (可选)
期望的区域数量。
```json
"regionCount": 4  // Header + QuickStart + MainContent + Footer
```
**用途**: 检测区域划分的完整性。

#### `contentDensity` (可选)
并列区域的内容密度对比。
```json
"contentDensity": {
  "left": 1.8,   // 左侧内容密度（功能亮点：6项）
  "right": 1.0   // 右侧内容密度（FAQ：4项）
}
```
**用途**: 当左右宽度均分(flex-1)时，如果密度差异>0.3会扣分。

---

### 3️⃣ texts — 文本列表
**核心字段**，用于文本保真度评分。

```json
"texts": [
  { "id": "T001", "content": "使用指南" },
  { "id": "T002", "content": "简单 3 步，轻松下载无水印视频与图集内容" }
]
```

**匹配规则**:
1. **精确匹配**: HTML中完整包含该文本 → ✅ 100%得分
2. **模糊匹配**: 去除标点后包含 → ⚠️ 60%得分
3. **字符匹配**: 超过50%字符匹配 → ⚠️ 30%得分
4. **未匹配**: → ❌ 0分

---

### 4️⃣ colors — 颜色列表
用于颜色精确性评分。

```json
"colors": [
  { 
    "tailwind": "teal-500",       // Tailwind CSS类名（优先）
    "hex": "#14b8a6",             // HEX值（备选）
    "usage": "primary"            // 用途说明（仅注释）
  }
]
```

**匹配优先级**: `tailwind` > `hex`

---

### 5️⃣ components — 组件列表 (可选)
用于未来扩展，当前主要用于文档记录。

```json
"components": [
  { 
    "name": "StepCard",           // 组件名称
    "count": 3,                   // 期望数量
    "identifiers": [              // 识别特征（备用）
      "step-card",
      "StepCard",
      "步骤"
    ]
  }
]
```

---

### 6️⃣ interactions — 交互数量 (可选)
期望的事件处理函数数量。

```json
"interactions": 5  // 例如：关闭按钮、展开/收起FAQ等
```

---

### 7️⃣ customRules — 自定义规则 ⭐ (关键)
**完全参数化**，让用户自定义评分阈值！

#### proportionSpecs (组件比例规格)
```json
"proportionSpecs": {
  "maxContainerPadding": 5,    // 容器最大padding值 (默认: 6)
                               // p-5 = 20px, p-6 = 24px

  "maxIconSize": 12,           // 图标最大尺寸 (默认: 14)
                               // w-12 = 48px, w-14 = 56px

  "maxMargin": 3,              // 图标margin上限 (默认: 4)
                               // mt-3 = 12px, mb-4 = 16px

  "referenceSizes": {}         // 参考尺寸映射（可选）
}
```

**应用场景举例**:
- **紧凑型UI** (如移动端): `"maxContainerPadding": 4, "maxIconSize": 10, "maxMargin": 2`
- **宽松型UI** (如桌面端): `"maxContainerPadding": 8, "maxIconSize": 16, "maxMargin": 6`
- **默认值**: 不配置则使用默认阈值

#### balance (视觉平衡规则)
```json
"balance": {
  "enableDensityCheck": true  // 是否启用密度检查 (默认: false)
}
```

**启用后**: 当并列区域宽度均分且内容密度差异>0.3时扣分。

#### componentStates (组件状态规则)
```json
"componentStates": {
  "hover": true,       // 是否检测hover状态
  "focus": true,       // 是否检测focus状态
  "active": false      // 是否检测active状态
}
```

#### accessibility (无障碍规则)
```json
"accessibility": {
  "requireAriaLabels": true,   // 是否要求aria-label
  "requireAltText": true       // 是否要求img alt属性
}
```

#### animations (动画规则)
```json
"animations": {
  "maxDuration": 300,          // 动画最大时长(ms)
  "requireReducedMotion": true // 是否尊重prefers-reduced-motion
}
```

#### icons (图标规则)
```json
"icons": {
  "requireConsistentSize": true,  // 图标尺寸是否需要一致
  "maxSizeVariance": 4           // 图标尺寸最大偏差(px)
}
```

#### stackingLayers (层叠规则)
```json
"stackingLayers": {
  "maxZIndex": 50,            // z-index上限
  "requireLayerOrder": true   // 是否要求层叠顺序合理
}
```

---

## 📝 不同UI类型的配置示例

### 示例1: Modal (弹窗)
```json
{
  "uiType": "modal",
  "layout": {
    "viewportConstraint": "no-scroll",
    "stickyElements": 1,
    "regionCount": 4,
    "contentDensity": { "left": 1.8, "right": 1.0 }
  },
  "proportionSpecs": {
    "maxContainerPadding": 5,
    "maxIconSize": 12,
    "maxMargin": 3,
    "referenceSizes": {}
  },
  "customRules": {
    "balance": {
      "enableDensityCheck": true
    }
  }
}
```
**特点**: 严格要求一屏展示，紧凑布局。

---

### 示例2: Page (完整页面)
```json
{
  "uiType": "page",
  "layout": {
    "viewportConstraint": "allow-scroll",
    "stickyElements": 1,  // 导航栏Sticky
    "gridCols": [3, 4],   // Hero区3列，Features区4列
    "regionCount": 6
  },
  "proportionSpecs": {
    "maxContainerPadding": 8,
    "maxIconSize": 16,
    "maxMargin": 5,
    "referenceSizes": {}
  }
}
```
**特点**: 允许滚动，更宽松的空间利用。

---

### 示例3: Dashboard (仪表盘)
```json
{
  "uiType": "dashboard",
  "layout": {
    "viewportConstraint": "allow-scroll",
    "parallelRegions": ["Sidebar|Main"],
    "gridCols": [2, 3, 4],
    "contentDensity": { "left": 0.8, "right": 2.5 }  // Sidebar简洁，Main信息密集
  },
  "proportionSpecs": {
    "maxContainerPadding": 6,
    "maxIconSize": 10,
    "maxMargin": 3,
    "referenceSizes": {}
  },
  "customRules": {
    "balance": {
      "enableDensityCheck": true
    }
  }
}
```
**特点**: Sidebar/Main非均分宽度，Main区域信息密集。

---

### 示例4: Form (表单)
```json
{
  "uiType": "form",
  "layout": {
    "viewportConstraint": "allow-scroll",
    "gridCols": [1, 2],     // 单列或双列表单项
    "regionCount": 3        // Header + FormBody + Actions
  },
  "proportionSpecs": {
    "maxContainerPadding": 6,
    "maxIconSize": 0,
    "maxMargin": 4,
    "referenceSizes": {}
  }
}
```
**特点**: 无图标元素，聚焦于输入框和按钮。

---

## 🚀 快速开始指南

### Step 1: 创建参考配置文件
```bash
# 复制模板
cp references/analysis-reference.json references/my-page-reference.json
```

### Step 2: 编辑配置
根据UI类型填写上述字段。

### Step 3: 运行评分
```bash
node scripts/visual-score.js \
  --html=dist/index.html \
  --reference=references/my-page-reference.json
```

### Step 4: 查看报告
```bash
cat visual-score-report.json
```

---

## 💡 最佳实践

### ✅ 推荐做法
1. **始终填写uiType** — 让报告更清晰
2. **viewportConstraint要准确** — 直接影响P0判定
3. **texts尽可能详细** — 提高文本保真度检测精度
4. **customRules按需调整** — 不要盲目使用默认值
5. **contentDensity仅在必要时提供** — 只有并列区域时才需要

### ❌ 避免做法
1. **不要留空texts** — 会跳过整个文本维度(25分)
2. **不要忽略viewportConstraint** — 可能导致误判
3. **customRules不要过度定制** — 保持合理范围
4. **不要复制粘贴不相关的配置** — 每个UI都应独立分析

---

## 🔄 版本历史

| 版本 | 日期 | 主要变化 |
|------|------|----------|
| v1.0 | 2026-01 | 初始版本，5维评分 |
| v2.0 | 2026-02 | 扩展至7维，但硬编码严重 |
| **v3.0** | **2026-03** | **完全通用化，参数化+启发式** |

---

## 📚 相关文档

- [visual-score.js 源码](../scripts/visual-score.js) — 引擎实现细节
- [结构化视觉分析报告模板](./structured-analysis-template.md) — 如何提取参考数据
- [SKILL.md](../SKILL.md) — snapforge技能主文档

---

**最后更新**: 2026-05-24
**维护者**: snapforge team
