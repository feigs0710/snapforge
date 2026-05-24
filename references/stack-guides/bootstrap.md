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
