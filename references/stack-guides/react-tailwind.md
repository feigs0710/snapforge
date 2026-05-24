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
