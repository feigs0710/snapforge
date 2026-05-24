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
- ❌ 为按钮写了 `@click` 但没写 focus 样式（键盘用户无法感知焦点）
- ❌ Modal 关闭后不恢复焦点到触发按钮（Vue 中用 `ref` 记录触发元素）

### 语义类
- ❌ 用 `<div @click>` 做按钮而不用 `<button>`（丢失键盘可操作性）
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
