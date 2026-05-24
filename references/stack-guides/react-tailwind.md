# React + Tailwind CSS Stack Guide

## CDN References

```html
<script src="https://unpkg.com/react@18/umd/react.development.js"></script>
<script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
<script src="https://cdn.tailwindcss.com"></script>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">
```

**Important:** Use Babel standalone from `unpkg.com`, NOT from `cdn.babeljs.io`.

## Core Rules

- Use `<script type="text/babel">` for JSX code
- Functional components with React hooks only (`useState`, `useEffect`, `useRef`, etc.)
- Tailwind utility classes for all styling
- Single HTML file — all components defined inline
- Mount app to a root `<div id="root">` via `ReactDOM.createRoot`
- Destructure hooks at top: `const { useState, useEffect } = React;`
- Use `className` instead of `class` in JSX

## App Bootstrap

```html
<div id="root"></div>
<script type="text/babel">
  const { useState, useEffect, useRef } = React;

  function App() {
    return (
      <div>
        <Navbar />
        <MainContent />
      </div>
    );
  }

  function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    return (
      <nav className="flex justify-between items-center px-6 py-4 bg-white shadow-sm">
        <span className="text-xl font-bold">Brand</span>
        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden">
          <i className="fas fa-bars"></i>
        </button>
      </nav>
    );
  }

  const root = ReactDOM.createRoot(document.getElementById("root"));
  root.render(<App />);
</script>
```

## Layout Patterns

### Card Grid with State
```jsx
function CardGrid({ items }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto px-4">
      {items.map((item, i) => (
        <div key={i} className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold">{item.title}</h3>
          <p className="text-gray-600 mt-2">{item.desc}</p>
        </div>
      ))}
    </div>
  );
}
```

### Hero with Interactive CTA
```jsx
function Hero() {
  const [clicked, setClicked] = useState(false);
  return (
    <section className="flex flex-col items-center justify-center min-h-screen text-center px-4">
      <h1 className="text-4xl md:text-6xl font-bold mb-6">Heading</h1>
      <button
        onClick={() => setClicked(true)}
        className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition"
      >
        {clicked ? "Thanks!" : "Get Started"}
      </button>
    </section>
  );
}
```

## Common Components

### Modal
```jsx
function Modal({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
```

### Tabs
```jsx
function Tabs({ tabs }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="flex border-b">
        {tabs.map((t, i) => (
          <button key={i} onClick={() => setActive(i)}
            className={`px-4 py-2 ${i === active ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="p-4">{tabs[active].content}</div>
    </div>
  );
}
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
- ❌ 为按钮写了 `onClick` 但没写 focus 样式（键盘用户无法感知焦点）
- ❌ Modal 关闭后不恢复焦点到触发按钮（React 中用 `useRef` 记录触发元素）

### 语义类
- ❌ 用 `<div onClick>` 做按钮而不用 `<button>`（丢失键盘可操作性）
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
