# Ionic + Tailwind CSS Stack Guide

## CDN References

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@ionic/core@7/css/ionic.bundle.css">
<script src="https://cdn.tailwindcss.com"></script>
<script type="module" src="https://cdn.jsdelivr.net/npm/@ionic/core@7/dist/ionic/ionic.esm.js"></script>
<script nomodule src="https://cdn.jsdelivr.net/npm/@ionic/core@7/dist/ionic/ionic.js"></script>
```

Place ionicons import near closing `</body>` tag:
```html
<script type="module" src="https://cdn.jsdelivr.net/npm/ionicons@7/dist/ionicons/ionicons.esm.js"></script>
<script nomodule src="https://cdn.jsdelivr.net/npm/ionicons@7/dist/ionicons/ionicons.js"></script>
```

**Important:** Use **ionicons** for icons, NOT Font Awesome. Ionic uses web components.

## Core Rules

- Use Ionic components for app structure: `ion-header`, `ion-toolbar`, `ion-content`, `ion-card`, etc.
- Use Tailwind for fine-grained spacing, typography, and layout within Ionic components
- Ionic handles navigation, gestures, and platform-adaptive styling
- Use `ion-icon` with `name` attribute for icons: `<ion-icon name="home-outline"></ion-icon>`
- Single HTML file output — everything inline
- Ionic web components are self-closing or have open/close tags

## Layout Patterns

### App Shell
```html
<ion-app>
  <ion-header>
    <ion-toolbar color="primary">
      <ion-title>App Name</ion-title>
    </ion-toolbar>
  </ion-header>
  <ion-content class="ion-padding">
    <!-- page content -->
  </ion-content>
</ion-app>
```

### Card List
```html
<ion-content>
  <div class="max-w-7xl mx-auto px-4 py-6">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <ion-card>
        <ion-card-header>
          <ion-card-title>Card Title</ion-card-title>
          <ion-card-subtitle>Subtitle</ion-card-subtitle>
        </ion-card-header>
        <ion-card-content>
          Description text here.
        </ion-card-content>
      </ion-card>
    </div>
  </div>
</ion-content>
```

### Tab Layout
```html
<ion-tabs>
  <ion-tab tab="home">
    <ion-header><ion-toolbar><ion-title>Home</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">Home content</ion-content>
  </ion-tab>
  <ion-tab tab="search">
    <ion-header><ion-toolbar><ion-title>Search</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">Search content</ion-content>
  </ion-tab>
  <ion-tab-bar slot="bottom">
    <ion-tab-button tab="home"><ion-icon name="home-outline"></ion-icon><ion-label>Home</ion-label></ion-tab-button>
    <ion-tab-button tab="search"><ion-icon name="search-outline"></ion-icon><ion-label>Search</ion-label></ion-tab-button>
  </ion-tab-bar>
</ion-tabs>
```

## Common Components

### List with Items
```html
<ion-list>
  <ion-item>
    <ion-icon name="person-outline" slot="start"></ion-icon>
    <ion-label>Profile</ion-label>
  </ion-item>
  <ion-item>
    <ion-icon name="settings-outline" slot="start"></ion-icon>
    <ion-label>Settings</ion-label>
  </ion-item>
</ion-list>
```

### Button
```html
<ion-button expand="block" color="primary">Primary Action</ion-button>
<ion-button fill="outline" color="medium">Secondary</ion-button>
<ion-button size="small">
  <ion-icon name="add-outline" slot="start"></ion-icon>
  Add Item
</ion-button>
```

### Input / Form
```html
<ion-list>
  <ion-item>
    <ion-input label="Email" type="email" placeholder="you@example.com"></ion-input>
  </ion-item>
  <ion-item>
    <ion-textarea label="Message" placeholder="Type here..."></ion-textarea>
  </ion-item>
</ion-list>
```

### Alert (JS API)
```html
<ion-button onclick="presentAlert()">Show Alert</ion-button>
<script>
  async function presentAlert() {
    const alert = document.createElement('ion-alert');
    alert.header = 'Confirm';
    alert.message = 'Are you sure?';
    alert.buttons = ['Cancel', 'OK'];
    document.body.appendChild(alert);
    await alert.present();
  }
</script>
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
- ❌ Modal / `ion-alert` 关闭后不恢复焦点到触发按钮

### 语义类
- ❌ 用 `<div>` 做按钮而不用 `<button>` 或 `<ion-button>`（丢失键盘可操作性）
- ❌ `ion-icon` 缺少 `aria-label`（屏幕阅读器无法识别操作）
- ❌ 多级标题不按 h1→h2→h3 顺序（SEO 和可访问性问题）

---

## ✅ Accessibility Checklist (生成代码前必须确认)

- [ ] 所有 `<img>` 有 `alt` 属性（装饰性图片用 `alt=""`）
- [ ] 所有 `ion-icon` 按钮有 `aria-label`
- [ ] 表单 `ion-input` 关联了 `label` 属性或有 `aria-label`
- [ ] Modal / `ion-modal` 有 `role="dialog"` + `aria-modal="true"` + `aria-labelledby`
- [ ] 颜色对比度：正文文字 ≥ 4.5:1，大字体 ≥ 3:1
- [ ] 不单独依赖颜色传达状态（如错误状态同时有图标+文字+边框颜色）
- [ ] 所有 hover 状态同时有对应的 focus-visible 样式
- [ ] 跳过导航链接（skip link）在有导航栏的长页面中存在
