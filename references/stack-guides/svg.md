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
