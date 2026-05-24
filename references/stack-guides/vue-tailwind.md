# Vue + Tailwind CSS Stack Guide

## CDN References

```html
<script src="https://registry.npmmirror.com/vue/3.4.21/files/dist/vue.global.prod.js"></script>
<script src="https://cdn.tailwindcss.com"></script>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.4/css/all.min.css">
```

**Important:** Use Vue global build from npmmirror. Use production build (`vue.global.prod.js`).

## Core Rules

- Use Vue 3 Composition API with `setup()` function
- Destructure from global: `const { createApp, ref, reactive, computed, onMounted, watch } = Vue;`
- Tailwind utility classes for all styling
- Single HTML file — mount to a `<div id="app">`
- Use `v-if`, `v-for`, `v-model`, `@click` directives
- Template syntax in HTML, logic in `setup()`

## App Bootstrap

```html
<div id="app">
  <navbar></navbar>
  <main-content></main-content>
</div>

<script>
const { createApp, ref, computed, onMounted } = Vue;

const app = createApp({
  setup() {
    const title = ref("My App");
    return { title };
  }
});

app.component("navbar", {
  template: `
    <nav class="flex justify-between items-center px-6 py-4 bg-white shadow-sm">
      <span class="text-xl font-bold">{{ brand }}</span>
      <div class="flex gap-6">
        <a href="#" class="text-gray-600 hover:text-gray-900">Link</a>
      </div>
    </nav>
  `,
  setup() {
    const brand = ref("Brand");
    return { brand };
  }
});

app.mount("#app");
</script>
```

## Layout Patterns

### Card Grid with v-for
```js
app.component("card-grid", {
  template: `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto px-4">
      <div v-for="(item, index) in items" :key="index" class="bg-white rounded-lg shadow p-6">
        <h3 class="text-lg font-semibold">{{ item.title }}</h3>
        <p class="text-gray-600 mt-2">{{ item.desc }}</p>
      </div>
    </div>
  `,
  setup() {
    const items = ref([
      { title: "Card 1", desc: "Description" },
      { title: "Card 2", desc: "Description" }
    ]);
    return { items };
  }
});
```

### Hero with v-model
```js
app.component("hero", {
  template: `
    <section class="flex flex-col items-center justify-center min-h-screen text-center px-4">
      <h1 class="text-4xl md:text-6xl font-bold mb-6">{{ heading }}</h1>
      <input v-model="heading" class="border px-4 py-2 rounded-lg mb-4" placeholder="Edit heading">
    </section>
  `,
  setup() {
    const heading = ref("Welcome");
    return { heading };
  }
});
```

## Common Components

### Modal
```js
app.component("modal", {
  props: ["open"],
  template: `
    <div v-if="open" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click="$emit('close')">
      <div class="bg-white rounded-xl p-6 max-w-md w-full mx-4" @click.stop>
        <slot></slot>
      </div>
    </div>
  `,
  emits: ["close"]
});
```

### Tabs
```js
app.component("tabs", {
  template: `
    <div>
      <div class="flex border-b">
        <button v-for="(tab, i) in tabs" :key="i" @click="active = i"
          :class="['px-4 py-2', active === i ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500']">
          {{ tab.label }}
        </button>
      </div>
      <div class="p-4">
        <div v-for="(tab, i) in tabs" :key="i" v-show="active === i">{{ tab.content }}</div>
      </div>
    </div>
  `,
  setup() {
    const active = ref(0);
    const tabs = ref([
      { label: "Tab 1", content: "Content 1" },
      { label: "Tab 2", content: "Content 2" }
    ]);
    return { active, tabs };
  }
});
```
