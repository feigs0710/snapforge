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
