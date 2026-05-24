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
