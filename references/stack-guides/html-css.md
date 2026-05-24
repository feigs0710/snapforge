# HTML + CSS Stack Guide

## CDN References

```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">
```

No framework CDN needed — pure HTML/CSS/JS.

## Core Rules

- All CSS in a single `<style>` tag in `<head>`
- Use CSS custom properties for design tokens (colors, spacing, fonts)
- Flexbox and Grid for all layouts — no float-based layouts
- Mobile-first: base styles for mobile, use `@media (min-width: ...)` for larger screens
- All JS in a single `<script>` tag before `</body>`
- Single HTML file output — everything inline
- Use semantic HTML elements (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`)

## Design Tokens

```css
:root {
  --color-primary: #3b82f6;
  --color-secondary: #6366f1;
  --color-bg: #ffffff;
  --color-text: #1f2937;
  --color-muted: #6b7280;
  --color-border: #e5e7eb;
  --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  --radius: 0.5rem;
  --shadow: 0 1px 3px rgba(0,0,0,0.1);
}
```

## Layout Patterns

### Centered Container
```css
.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1rem;
}
@media (min-width: 640px) { .container { padding: 0 1.5rem; } }
@media (min-width: 1024px) { .container { padding: 0 2rem; } }
```

### Navbar
```css
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: var(--color-bg);
  box-shadow: var(--shadow);
}
.nav-links { display: flex; gap: 1.5rem; }
```

### Card Grid
```css
.card-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}
@media (min-width: 768px) { .card-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .card-grid { grid-template-columns: repeat(3, 1fr); } }
```

### Hero Section
```css
.hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  text-align: center;
  padding: 2rem 1rem;
}
```

## Common Components

### Button
```css
.btn {
  display: inline-block;
  padding: 0.625rem 1.5rem;
  border-radius: var(--radius);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-primary { background: var(--color-primary); color: #fff; border: none; }
.btn-primary:hover { filter: brightness(1.1); }
.btn-outline { background: transparent; border: 1px solid var(--color-border); color: var(--color-text); }
```

### Card
```css
.card {
  background: var(--color-bg);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
}
.card-body { padding: 1.5rem; }
```

### Input
```css
.input {
  width: 100%;
  padding: 0.625rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  outline: none;
  transition: border-color 0.2s;
}
.input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
```

---

## ❌ Anti-Patterns to Avoid (常见错误，禁止出现)

### 布局类
- ❌ 用 `position: absolute` 实现本可用 flex 的并列布局
- ❌ 给不需要滚动的模态框内容加 `overflow-y: auto`（会破坏一屏展示）
- ❌ 用 `margin-top: auto` 堆砌伪造 sticky 底部栏（应用 `display: flex; flex-direction: column` + `margin-top: auto` 在父容器中）
- ❌ 忘记给 sticky/fixed 元素设置 `z-index`，导致被内容覆盖

### 颜色类
- ❌ 用 `rgba()` 透明度设置文字色（对比度不可预测）
- ❌ 在深色背景上用浅色文字（如 `background: #0d9488; color: #99f6e4`），对比度不足

### 交互类
- ❌ 只写 `:hover` 颜色，忘记写 `transition`（hover 无动画）
- ❌ 为按钮写了事件处理但没写 `:focus-visible` 样式（键盘用户无法感知焦点）
- ❌ Modal 关闭后不恢复焦点到触发按钮

### 语义类
- ❌ 用 `<div>` 做按钮而不用 `<button>`（丢失键盘可操作性）
- ❌ 图标按钮缺少 `aria-label`（屏幕阅读器无法识别操作）
- ❌ 多级标题不按 h1→h2→h3 顺序（SEO 和可访问性问题）

---

## ✅ Accessibility Checklist (生成代码前必须确认)

- [ ] 所有 `<img>` 有 `alt` 属性（装饰性图片用 `alt=""`）
- [ ] 所有图标按钮有 `aria-label`
- [ ] 表单 `<input>` 关联了 `<label>` 或有 `aria-label`
- [ ] Modal 有 `role="dialog"` + `aria-modal="true"` + `aria-labelledby`
- [ ] 颜色对比度：正文文字 ≥ 4.5:1，大字体 ≥ 3:1
- [ ] 不单独依赖颜色传达状态（如错误状态同时有图标+文字+边框颜色）
- [ ] 所有 hover 状态同时有对应的 focus-visible 样式
- [ ] 跳过导航链接（skip link）在有导航栏的长页面中存在
