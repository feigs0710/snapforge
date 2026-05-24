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
