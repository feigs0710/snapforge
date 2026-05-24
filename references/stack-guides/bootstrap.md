# Bootstrap Stack Guide

## CDN References

```html
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
```

## Core Rules

- Use Bootstrap grid system: `container` → `row` → `col-*`
- Use Bootstrap components (navbar, card, modal, accordion, etc.) as building blocks
- Custom CSS in `<style>` tag for overrides and design-specific styles
- Use Bootstrap utility classes for spacing (`mt-3`, `p-4`, `mb-0`) and text (`text-center`, `fw-bold`)
- Single HTML file output — everything inline
- Prefer Bootstrap's built-in responsive breakpoints over custom media queries
- Font Awesome for all icons

## Layout Patterns

### Navbar
```html
<nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
  <div class="container">
    <a class="navbar-brand fw-bold" href="#">Brand</a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
      <span class="navbar-toggler-icon"></span>
    </button>
    <div class="collapse navbar-collapse" id="navMenu">
      <ul class="navbar-nav ms-auto">
        <li class="nav-item"><a class="nav-link" href="#">Home</a></li>
        <li class="nav-item"><a class="nav-link" href="#">About</a></li>
        <li class="nav-item"><a class="nav-link" href="#">Contact</a></li>
      </ul>
    </div>
  </div>
</nav>
```

### Card Grid
```html
<div class="container py-5">
  <div class="row g-4">
    <div class="col-12 col-md-6 col-lg-4">
      <div class="card h-100 shadow-sm">
        <div class="card-body">
          <h5 class="card-title">Card Title</h5>
          <p class="card-text text-muted">Description text here.</p>
        </div>
      </div>
    </div>
  </div>
</div>
```

### Hero Section
```html
<section class="d-flex flex-column align-items-center justify-content-center min-vh-100 text-center px-3">
  <h1 class="display-4 fw-bold mb-3">Heading</h1>
  <p class="lead text-muted mb-4 col-lg-6 mx-auto">Subtext description</p>
  <a href="#" class="btn btn-primary btn-lg">Get Started</a>
</section>
```

### Two-Column Layout
```html
<div class="container py-5">
  <div class="row align-items-center g-5">
    <div class="col-lg-6">Left content</div>
    <div class="col-lg-6">Right content</div>
  </div>
</div>
```

## Common Components

### Button Variants
```html
<button class="btn btn-primary">Primary</button>
<button class="btn btn-outline-secondary">Secondary</button>
<button class="btn btn-success">Success</button>
<button class="btn btn-sm btn-light">Small Light</button>
```

### Card with Image
```html
<div class="card shadow-sm">
  <img src="image.jpg" class="card-img-top" alt="">
  <div class="card-body">
    <h5 class="card-title">Title</h5>
    <p class="card-text">Description</p>
    <a href="#" class="btn btn-primary">Action</a>
  </div>
</div>
```

### Modal
```html
<button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#myModal">Open</button>
<div class="modal fade" id="myModal" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title">Title</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body">Content here</div>
      <div class="modal-footer">
        <button class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
      </div>
    </div>
  </div>
</div>
```

### Footer
```html
<footer class="bg-dark text-light py-5">
  <div class="container">
    <div class="row g-4">
      <div class="col-md-4">Column 1</div>
      <div class="col-md-4">Column 2</div>
      <div class="col-md-4">Column 3</div>
    </div>
  </div>
</footer>
```

---

## ❌ Anti-Patterns to Avoid (常见错误，禁止出现)

### 布局类
- ❌ 用 `position: absolute` 实现本可用 flex 的并列布局
- ❌ 给不需要滚动的模态框内容加 `overflow-y-auto`（会破坏一屏展示）
- ❌ 用 `mt-auto` 堆砌伪造 sticky 底部栏（应用 `d-flex flex-column` + `mt-auto` 在父容器中）
- ❌ 忘记给 sticky/fixed 元素设置 z-index，导致被内容覆盖

### 颜色类
- ❌ 用 `text-black-50` 这种透明度写法设置文字色（对比度不可预测）
- ❌ 在深色背景上用浅色文字（如 `bg-primary` + `text-primary`），对比度不足

### 交互类
- ❌ 只写 hover 颜色，忘记写 `transition`（hover 无动画）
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
