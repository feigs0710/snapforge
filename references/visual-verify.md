# Visual Verification Protocol — 视觉验证对比协议 v3.0

> ⚠️ **CRITICAL RULE**: AI self-grading is PROHIBITED. All scores MUST come from `visual-score.js` objective output.
> Any "区域匹配度" or "视觉对比百分比" written by AI without script output = SELF_GRADING violation (-10 points).
> See `references/examples/objective-scoring-example.md` for the correct format.

> 生成代码后，自动对比原图与生成页面的视觉差异，并迭代修复。
> **v3.0 变更**: 7维评分体系 + allow-hidden-scroll视口模式 + 多框架事件检测。

---

## ⚠️ 核心原则：禁止自评自报

**AI 自评是虚假验证！** 以下行为被严格禁止：

| ❌ 禁止行为 | ✅ 正确做法 |
|------------|-----------|
| AI 写"97.6% 优秀" | 运行 `visual-score.js` 获取客观分数 |
| AI 写"完美匹配" | 运行 Lighthouse 获取可量化指标 |
| AI 自己打勾✅ | 用脚本检测 DOM 结构差异 |
| AI 写"视觉对比报告" | 用脚本输出 JSON 评分报告 |

**违规惩罚**: 自评自报 → 最终评分扣10分 (`SELF_GRADING` 惩罚)

---

## 核心理念：UI Polishing 循环 + 客观评分

传统 screenshot-to-code 工具的致命缺陷是：**AI 看不到自己生成的页面长什么样**。

UI2Code_N 的突破性发现：
> 系统将生成的代码渲染后截图 R^(t)，连同原图 I 一起输入回大模型，让模型"观察"偏差并自我纠错：C^(t+1) = F(I, C^(t), R^(t))

在 snapforge v3.0 中，我们通过三层验证实现这个循环：
1. **客观评分引擎** (`visual-score.js`) — 可量化、可复现的7维评分
2. **Lighthouse 审计** — 行业标准的可访问性/SEO/最佳实践评分
3. **AI 视觉反馈** — 补充性观察，发现自动化工具遗漏的差异

**关键洞察**（来自 RVPO 研究）：CLIP 全局相似度对 UI 对比无效，因为 UI 包含复杂的语义层级结构和像素级 DOM 约束。必须采用**分区域成对比较**而非全局打分。

---

## 为什么需要视觉验证

LLM 视觉理解存在以下局限：
- **颜色感知不精确**：LLM 倾向于用"最接近的 Tailwind 色板颜色"而非原图的实际颜色
- **布局比例偏差**：间距、字号、圆角等细节容易偏离原图
- **遗漏元素**：小图标、装饰线、阴影等细节容易被忽略
- **文字错误**：中文 OCR 不精确，容易产生错字漏字

视觉验证通过像素级采样和结构化对比，将"凭感觉还原"升级为"数据驱动还原"。

---

## 验证流程（7 Phases — 含客观评分）

### Phase 0: 客观评分引擎 (MANDATORY — 第一优先级)

> **这是最关键的步骤！必须在任何AI主观判断之前运行！**

运行客观评分引擎获取量化分数：

```bash
node scripts/visual-score.js --html=index.html --reference=references/analysis-reference.json --output=.
```

**评分维度 (7维100分)**:

| 维度 | 满分 | 检测内容 |
|------|------|----------|
| Layout Structure | 12 | 并列布局、Sticky/Fixed定位、Grid使用、区域数量、区域标记、分割线 |
| Viewport Integrity | 12 | 溢出策略、间距一致性、视口约束 |
| Component Proportion | 8 | 容器内边距、图标尺寸、边距使用、边框可见性 |
| Visual Balance | 8 | 宽度分布、间距均匀性、内容密度平衡 |
| Text Fidelity | 25 | 文本精确匹配(零容差) |
| Color & Detail | 20 | Tailwind类在HTML属性中的存在性、border-radius、阴影、分割线 |
| Interaction Readiness | 15 | 事件处理(onclick/addEventListener/React/Vue)、CSS Transition、Hover状态、JS函数 |

**门禁阈值**:

| 状态 | 分数范围 | 可交付？ |
|------|----------|---------|
| 🏆 EXCELLENT | 90-100 | ✅ |
| ✅ PASS | 80-89 | ✅ |
| ⚠️ CONDITIONAL | 60-79 | ❌ 需修复 |
| 🚫 BLOCKED | 0-59 | ❌ 必须修复 |

### Phase 0.5: Lighthouse 审计 (MANDATORY — 第二优先级)

> 使用 Chrome DevTools MCP 的 `lighthouse_audit` 工具获取行业标准评分。

运行 Lighthouse 审计：

```
Chrome DevTools MCP → lighthouse_audit
```

**关键审计维度**:

| 维度 | 及格线 | 优秀线 | 说明 |
|------|--------|--------|------|
| Accessibility | ≥80 | ≥95 | 可访问性（对比度、ARIA、语义标签） |
| Best Practices | ≥80 | ≥95 | 最佳实践（HTTPS、控制台错误、废弃API） |
| SEO | ≥80 | ≥95 | 搜索引擎优化（meta标签、标题、描述） |

**Lighthouse 评分惩罚**:
- Accessibility < 80 → P1 问题
- 任何维度 < 50 → P0 问题
- 所有维度 ≥ 90 → 额外加分 (在AI视觉反馈中体现)

### Phase 1: 截图捕获

生成代码后，立即对生成页面进行截图：

1. 使用 Chrome DevTools MCP 打开生成的 HTML 文件
2. 调整视口大小匹配原图比例
3. 执行 `take_screenshot` 保存生成页面截图
4. 如果页面有滚动内容，分别截取各区域

### Phase 2: 像素采样分析

对原图进行 Canvas 像素采样，提取关键区域的精确颜色值：

```
采样区域清单（必须逐一执行）：
├── 1. 背景色 — 整体背景、模态框背景、各区块背景
├── 2. 主色调 — 按钮、图标、编号圆圈、高亮元素
├── 3. 文字色 — 标题、正文、辅助文字、链接
├── 4. 边框/分割线 — 颜色和粗细
├── 5. 圆角大小 — 卡片、按钮、标签的 border-radius
├── 6. 间距 — padding、margin、gap 的像素值
└── 7. 字号 — 各级标题和正文的 font-size
```

**像素采样方法**（使用 Chrome DevTools MCP evaluate_script）：

```javascript
// 在原图页面上执行，提取指定区域的平均颜色
function avgColor(x, y, w, h) {
  const data = ctx.getImageData(x, y, w, h).data;
  let r = 0, g = 0, b = 0, count = 0;
  for (let i = 0; i < data.length; i += 4) {
    r += data[i]; g += data[i+1]; b += data[i+2]; count++;
  }
  return `rgb(${Math.round(r/count)},${Math.round(g/count)},${Math.round(b/n)})`;
}
```

### Phase 3: 分区域对比 + AI 视觉反馈

> 这是 UI Polishing 的核心步骤。不仅要像素采样，还要让 AI 用视觉能力直接"看"对比结果。

#### 3a. 分区域对比

将页面划分为多个子区域，逐一对比：

```
区域划分策略（根据实际页面结构调整）：
├── Header 区域 — 图标、标题、副标题、关闭按钮
├── 步骤/流程卡片区域 — 每个卡片独立对比
│   ├── 卡片1: 背景、编号、标题、描述、标签、插图
│   ├── 卡片2: 背景、编号、标题、描述、标签、插图
│   └── 卡片N: ...
├── 功能/特性区域 — 每个功能项独立对比
│   ├── 图标颜色和背景
│   └── 文字内容
├── FAQ/折叠面板区域 — 每个问答项独立对比
└── 底部操作栏 — 按钮颜色、文字
```

**对比维度**：

| 维度 | 检查方法 | 容差 |
|------|----------|------|
| 背景色 | 像素采样 vs computed style | ΔE < 10 |
| 图标/按钮色 | 像素采样 vs computed style | ΔE < 15 |
| 文字色 | 像素采样 vs computed style | ΔE < 10 |
| 字号 | 视觉对比 | ±2px |
| 间距 | 视觉对比 | ±4px |
| 圆角 | 视觉对比 | ±2px |
| 文字内容 | 逐字对比 | 零容差 |

#### 3b. AI 视觉反馈（UI Polishing 核心）

**关键步骤**：将生成页面的截图保存后，在对话中向 AI 展示原图和生成截图的对比。

实现方式：
1. 截取生成页面截图，保存为文件
2. 截取原图截图，保存为文件
3. 在对话中描述对比结果，或创建并排对比页面让 AI 观察
4. AI 用视觉能力识别像素采样无法捕捉的差异（如整体布局感、视觉层次、装饰元素遗漏等）

**为什么需要这一步**：像素采样只能发现颜色差异，但 AI 视觉能力可以发现：
- 整体布局比例不对（如卡片太窄/太宽）
- 视觉层次不对（如阴影太重/太轻）
- 装饰元素遗漏（如小箭头、分割线、背景图案）
- 交互状态差异（如 hover 效果、展开/折叠状态）

#### 3c. 读取客观评分报告（禁止 AI 自写差异报告）

> ⚠️ **禁止 AI 自行编写区域匹配度或差异报告！** 所有评分必须来自 `visual-score.js` 的 JSON 输出。

**正确流程**：

1. **运行客观评分引擎**（如 Phase 0 未运行，则在此运行）：
   ```bash
   node scripts/visual-score.js --html=index.html --reference=references/analysis-reference.json --output=.
   ```

2. **读取 `visual-score-report.json`**，引用其中的客观数据：
   ```json
   {
     "totalScore": 72,
     "gateStatus": "CONDITIONAL",
     "summary": {
       "p0Issues": ["step1-number-bg: background-color ΔE=95.2 (cyan-500 vs blue-500)"],
       "p1Issues": ["header spacing: gap 8px vs 16px"]
     },
     "scores": {
       "layout":       { "score": 8,  "maxScore": 12 },
       "viewport":     { "score": 10, "maxScore": 12 },
       "proportion":   { "score": 6,  "maxScore": 8 },
       "balance":      { "score": 5,  "maxScore": 8 },
       "text":         { "score": 22, "maxScore": 25 },
       "colorDetail":  { "score": 10, "maxScore": 20 },
       "interaction":  { "score": 8,  "maxScore": 15 }
     }
   }
   ```

3. **引用报告数据**（而非 AI 自行编造）：
   - 引用 `totalScore` 和 `gateStatus` 说明当前质量等级
   - 引用 `summary.p0Issues` 列出必须修复的问题
   - 引用 `summary.p1Issues` 列出应该修复的问题
   - 引用各维度分数定位薄弱环节

4. **解读惩罚项并建议修复**：
   - 根据各维度的扣分项，给出具体的代码修复建议
   - 例如：`colorAndDetail` 仅 10/20 → 检查 `summary.p0Issues` 中的颜色偏差项 → 建议将 `bg-blue-500` 改为 `bg-cyan-500`

5. **修复后重新运行**验证改善：
   ```bash
   node scripts/visual-score.js --html=index.html --reference=references/analysis-reference.json --output=.
   ```
   确认 `totalScore` 提升、`gateStatus` 达到 PASS 或以上。

**违规示例**（绝对禁止）：
```json
// ❌ AI 自写的"差异报告" — SELF_GRADING 违规！
{
  "regions": [
    { "name": "header", "status": "match", "differences": [] }
  ],
  "summary": { "total_differences": 0, "needs_repair": false }
}
```

**正确示例**：引用 `visual-score-report.json` 的输出数据，参见 `references/examples/objective-scoring-example.md`。

### Phase 4: 差异修复

发现差异后，按优先级修复：

**P0 — 必须修复（颜色/文字错误）**：
- 编号圆圈颜色与原图不符 → 用像素采样值匹配最接近的 Tailwind 色
- 按钮/图标颜色偏差 > ΔE 15 → 调整色阶（如 -500 → -600）
- 标签(pill)颜色系列不匹配 → 调整为正确的色系
- 文字内容错误 → 逐字核对修正

**P1 — 应该修复（布局偏差）**：
- 间距明显偏大或偏小 → 调整 gap/padding/margin
- 字号明显偏差 → 调整 text-sm/text-xs 等
- 圆角明显偏差 → 调整 rounded-lg/rounded-xl

**P2 — 可以修复（细节差异）**：
- 阴影效果差异 → 微调 shadow 类
- 过渡动画差异 → 添加 transition 类
- 小装饰元素遗漏 → 补充 SVG/CSS 实现

### Phase 5: UI Polishing 验证循环

> 借鉴 UI2Code_N 的迭代打磨机制：C^(t+1) = F(I, C^(t), R^(t))

修复后重新运行客观评分引擎验证，直到满足以下条件之一：
- `visual-score-report.json` 的 `gateStatus` 达到 PASS 或以上
- 已执行 3 轮修复循环（防止无限迭代）
- 用户确认满意

**每轮循环的步骤**：
1. 修复代码（Edit 工具）
2. 重新运行 `visual-score.js` 获取新的 `visual-score-report.json`
3. 读取 JSON 输出，对比 `totalScore` 是否提升
4. AI 视觉反馈确认修复效果（补充性观察）
5. 如果 `gateStatus` 仍为 CONDITIONAL 或 BLOCKED，继续修复 `p0Issues` 和 `p1Issues`

---

## 颜色匹配策略

### RGB → Tailwind 色板匹配

当像素采样得到 `rgb(R,G,B)` 后，找到最接近的 Tailwind 颜色：

```javascript
// Tailwind 色板关键色值（用于匹配）
const tailwindColors = {
  'slate-50':  [248,250,252], 'slate-100': [241,245,249], 'slate-200': [226,232,240],
  'gray-50':   [249,250,251], 'gray-100':  [243,244,246], 'gray-200':  [229,231,235],
  'zinc-50':   [250,250,250], 'zinc-100':  [244,244,245],
  'red-50':    [254,242,242], 'red-100':   [254,226,226], 'red-500':   [239,68,68],
  'orange-50': [255,247,237], 'orange-500':[249,115,22],
  'yellow-50': [254,252,232], 'yellow-500':[234,179,8],
  'green-50':  [240,253,244], 'green-500': [34,197,94],
  'teal-50':   [240,253,250], 'teal-500':  [20,184,166], 'teal-600':  [13,148,136],
  'cyan-50':   [236,254,255], 'cyan-500':  [6,182,212],
  'blue-50':   [239,246,255], 'blue-500':  [59,130,246], 'blue-600':  [37,99,235],
  'indigo-50': [238,242,255], 'indigo-500':[99,102,241], 'indigo-600':[79,70,229],
  'violet-50': [245,243,255], 'violet-500':[139,92,246], 'violet-600':[124,58,237],
  'purple-50': [250,245,255], 'purple-500':[168,85,247],
  'fuchsia-50':[253,244,255], 'fuchsia-500':[217,70,239],
  'pink-50':   [253,242,248], 'pink-500':  [236,72,153],
};

function findClosestTailwind(r, g, b) {
  let bestName = '', bestDist = Infinity;
  for (const [name, [tr, tg, tb]] of Object.entries(tailwindColors)) {
    const dist = Math.sqrt((r-tr)**2 + (g-tg)**2 + (b-tb)**2);
    if (dist < bestDist) { bestDist = dist; bestName = name; }
  }
  return { name: bestName, dist: bestDist };
}
```

### 颜色容差标准

- ΔE < 5：完美匹配，无需修改
- ΔE 5-15：可接受偏差，但优先修复
- ΔE 15-30：明显偏差，必须修复
- ΔE > 30：严重偏差，必须立即修复

---

## 并排对比页面方案

当需要直观对比时，创建一个临时对比页面：

```html
<!-- 对比页面：原图 vs 生成页面并排显示 -->
<div style="display:flex; gap:10px; padding:10px; background:#333; min-height:100vh;">
  <div style="flex:1;">
    <h3 style="color:white; text-align:center;">Original</h3>
    <img src="original.png" style="width:100%; border:2px solid #0f0;">
  </div>
  <div style="flex:1;">
    <h3 style="color:white; text-align:center;">Generated</h3>
    <img src="generated.png" style="width:100%; border:2px solid #f00;">
  </div>
</div>
```

**注意**：如果截图超时，改用分别截图 + 像素采样分析的方式。

---

## 执行约束

1. 视觉验证是管道的**必经阶段**，不可跳过
2. 像素采样至少覆盖：背景色、主色调（3个以上）、文字色
3. 颜色差异 > ΔE 15 的必须修复后才能交付
4. 文字内容差异零容差，必须逐字核对
5. 验证循环最多 3 轮，防止无限迭代
6. **AI 视觉反馈是必须步骤** — 不仅要像素采样，还要让 AI 用视觉能力直接观察对比结果
7. 差异评分必须来自 `visual-score.js` 输出的 `visual-score-report.json`，禁止 AI 自行编写差异报告（SELF_GRADING 违规）
