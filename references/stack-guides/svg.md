# SVG Stack Guide

## CDN References

No external dependencies needed. Pure SVG + HTML + CSS.

## Core Rules

- Output a complete HTML document with inline SVG elements
- Use SVG markup directly in HTML — no `<img>` tag wrapping
- Make SVGs responsive via `viewBox` attribute (omit fixed `width`/`height` or use percentages)
- CSS in `<style>` tag for styling and animations
- Use `<defs>` for reusable elements (gradients, patterns, clip-paths, filters)
- Prefer SVG transforms and CSS animations over JavaScript animation
- Single HTML file output — everything inline
- Good for: icons, illustrations, diagrams, logos, data visualizations

## Layout Patterns

### Full-Page SVG Illustration
```html
<!DOCTYPE html>
<html>
<head>
  <style>
    body { margin: 0; display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #f8fafc; }
    svg { max-width: 100%; height: auto; }
  </style>
</head>
<body>
  <svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
    <!-- illustration content -->
  </svg>
</body>
</html>
```

### SVG with Defs (Reusable Elements)
```html
<svg viewBox="0 0 800 600" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3b82f6" />
      <stop offset="100%" style="stop-color:#8b5cf6" />
    </linearGradient>
    <filter id="shadow">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-opacity="0.15"/>
    </filter>
  </defs>
  <rect x="100" y="100" width="600" height="400" rx="16" fill="url(#grad1)" filter="url(#shadow)"/>
</svg>
```

### Grid of SVG Icons
```html
<style>
  .icon-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); gap: 1rem; padding: 2rem; }
  .icon-grid svg { width: 48px; height: 48px; margin: 0 auto; }
</style>
<div class="icon-grid">
  <svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z" fill="#3b82f6"/></svg>
  <!-- more icons -->
</div>
```

## Common Components

### Animated Element
```html
<style>
  @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
  .pulse { animation: pulse 2s ease-in-out infinite; transform-origin: center; }
</style>
<svg viewBox="0 0 200 200">
  <circle class="pulse" cx="100" cy="100" r="80" fill="#3b82f6"/>
</svg>
```

### Diagram with Text
```html
<svg viewBox="0 0 600 400" xmlns="http://www.w3.org/2000/svg">
  <style>
    .box { fill: #f1f5f9; stroke: #cbd5e1; stroke-width: 2; rx: 8; }
    .label { font-family: system-ui; font-size: 14px; fill: #1f2937; text-anchor: middle; }
    .arrow { stroke: #94a3b8; stroke-width: 2; marker-end: url(#arrowhead); }
  </style>
  <defs>
    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8"/>
    </marker>
  </defs>
  <rect class="box" x="50" y="150" width="140" height="60"/>
  <text class="label" x="120" y="185">Step 1</text>
  <line class="arrow" x1="190" y1="180" x2="250" y2="180"/>
  <rect class="box" x="250" y="150" width="140" height="60"/>
  <text class="label" x="320" y="185">Step 2</text>
</svg>
```

### Logo
```html
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="100%" stop-color="#ec4899"/>
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="90" fill="url(#logoGrad)"/>
  <text x="100" y="115" text-anchor="middle" font-family="system-ui" font-weight="bold" font-size="64" fill="white">S</text>
</svg>
```

---

## ❌ Anti-Patterns to Avoid (常见错误，禁止出现)

### 布局类
- ❌ 用 `position: absolute` 实现本可用 flex 的并列布局
- ❌ 给不需要滚动的模态框内容加 `overflow-y-auto`（会破坏一屏展示）
- ❌ 忘记给 sticky/fixed 元素设置 z-index，导致被内容覆盖
- ❌ SVG 内用固定 `width`/`height` 而不设 `viewBox`（无法响应式缩放）

### 颜色类
- ❌ 用 `fill-opacity` 或 `rgba()` 设置文字填充色（对比度不可预测）
- ❌ 在深色背景上用浅色 SVG 文字（如 `fill="#a5b4fc"` on `fill="#4f46e5"`），对比度不足

### 交互类
- ❌ SVG 按钮缺少 `role="button"` 和 `tabindex="0"`（键盘用户无法聚焦）
- ❌ SVG 交互元素缺少 `focus-visible` 轮廓样式
- ❌ Modal 关闭后不恢复焦点到触发按钮

### 语义类
- ❌ 用 `<div>` 做按钮而不用 `<button>` 或 `role="button"`（丢失键盘可操作性）
- ❌ SVG 图标缺少 `<title>` 子元素或 `aria-label`（屏幕阅读器无法识别操作）
- ❌ 装饰性 SVG 未加 `aria-hidden="true"`

---

## ✅ Accessibility Checklist (生成代码前必须确认)

- [ ] 所有 `<img>` 有 `alt` 属性（装饰性图片用 `alt=""`）
- [ ] 所有 SVG 图标有 `<title>` 子元素或父元素有 `aria-label`
- [ ] 装饰性 SVG 添加 `aria-hidden="true"`
- [ ] SVG 交互元素有 `role="button"` + `tabindex="0"` + `focus-visible` 样式
- [ ] 颜色对比度：正文文字 ≥ 4.5:1，大字体 ≥ 3:1
- [ ] 不单独依赖颜色传达状态（如错误状态同时有图标+文字+边框颜色）
- [ ] 所有 hover 状态同时有对应的 focus-visible 样式
- [ ] 跳过导航链接（skip link）在有导航栏的长页面中存在
