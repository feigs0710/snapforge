# HTML + Tailwind CSS Stack Guide

## CDN References

```html
<script src="https://cdn.tailwindcss.com"></script>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">
```

## Core Rules

- Mobile-first responsive design — write base styles for mobile, add breakpoints upward
- Use Tailwind utility classes exclusively — no custom CSS unless design requires exact values
- Spacing base unit: 4px (Tailwind's default scale: 1=4px, 2=8px, 4=16px, 6=24px, 8=32px)
- Colors: use Tailwind palette defaults unless design specifies exact hex/rgb values
- Use `tailwind.config` inline for custom theme tokens when needed
- All interactivity via vanilla JS in `<script>` tags
- Single HTML file output — everything inline

## Layout Patterns

### Centered Container
```html
<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
  <!-- content -->
</div>
```

### Navbar
```html
<nav class="flex justify-between items-center px-6 py-4 bg-white shadow-sm">
  <div class="text-xl font-bold">Brand</div>
  <div class="flex gap-6">
    <a href="#" class="text-gray-600 hover:text-gray-900">Link</a>
  </div>
</nav>
```

### Card Grid
```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  <div class="bg-white rounded-lg shadow p-6">Card</div>
</div>
```

### Hero Section
```html
<section class="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
  <h1 class="text-4xl md:text-6xl font-bold mb-6">Heading</h1>
  <p class="text-lg text-gray-600 max-w-2xl mb-8">Subtext</p>
  <button class="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700">CTA</button>
</section>
```

### Two-Column Layout
```html
<div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
  <div>Left content</div>
  <div>Right content</div>
</div>
```

## Common Components

### Button Variants
```html
<button class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">Primary</button>
<button class="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-50 transition">Secondary</button>
```

### Input Field
```html
<input type="text" class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" placeholder="Enter text">
```

### Card with Image
```html
<div class="bg-white rounded-xl shadow-md overflow-hidden">
  <img src="image.jpg" class="w-full h-48 object-cover" alt="">
  <div class="p-6">
    <h3 class="text-lg font-semibold mb-2">Title</h3>
    <p class="text-gray-600">Description</p>
  </div>
</div>
```

### Footer
```html
<footer class="bg-gray-900 text-gray-400 py-12">
  <div class="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
    <div>Column 1</div>
    <div>Column 2</div>
    <div>Column 3</div>
  </div>
</footer>
```

---

## ❌ Anti-Patterns to Avoid (常见错误，禁止出现)

### 布局类
- ❌ 用 `position: absolute` 实现本可用 flex 的并列布局
- ❌ 给不需要滚动的模态框内容加 `overflow-y-auto`（会破坏一屏展示）
- ❌ 用 `mt-auto` 堆砌伪造 sticky 底部栏（应用 flex-col + mt-auto 在父容器中）
- ❌ 忘记给 sticky/fixed 元素设置 z-index，导致被内容覆盖

### 颜色类
- ❌ 用 `text-gray-500/50` 这种透明度写法设置文字色（对比度不可预测）
- ❌ 在深色背景上用浅色数字（如 `bg-teal-500` + `text-teal-200`），对比度不足

### 交互类
- ❌ 只写 hover 颜色，忘记写 `transition-colors duration-150`（hover 无动画）
- ❌ 为按钮写了事件处理但没写 focus 样式（键盘用户无法感知焦点）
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
