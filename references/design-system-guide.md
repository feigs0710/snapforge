# 设计系统提取与注入指南

基于 screenshot-to-code 的 design_system.py 和 routes/design_systems.py，定义 snapforge 技能的设计系统提取与注入流程。

## 什么是设计系统

设计系统是结构化的设计令牌（Design Tokens）集合，包括：

- **颜色**：主色、辅色、背景色、文字色、边框色等
- **字体**：字体族、字号、字重、行高
- **间距**：内边距、外边距、间距梯度
- **圆角**：border-radius 令牌
- **阴影**：box-shadow 令牌

## 提取流程

1. **分析视觉元素**：观察截图中的颜色、字体、间距等视觉特征
2. **识别重复模式**：找出在多处出现的相同样式值
3. **泛化为令牌**：将具体值抽象为语义化的令牌名称

示例：
```
观察到主色 #3B82F6 出现多次 → 提取为 --color-primary: #3B82F6
观察到标题字号 24px → 提取为 --font-size-heading: 24px
```

## 注入规则

- 设计系统优先级高于其他指令
- 使用 `<design_system>` XML 标签注入设计令牌
- 注入格式：

```xml
<design_system>
{
  "colors": {
    "primary": "#3B82F6",
    "secondary": "#10B981",
    "background": "#FFFFFF",
    "text": "#1F2937"
  },
  "fonts": {
    "heading": "Inter, sans-serif",
    "body": "Inter, sans-serif"
  },
  "spacing": {
    "xs": "4px",
    "sm": "8px",
    "md": "16px",
    "lg": "24px",
    "xl": "32px"
  },
  "borderRadius": {
    "sm": "4px",
    "md": "8px",
    "lg": "16px"
  },
  "shadows": {
    "sm": "0 1px 2px rgba(0,0,0,0.05)",
    "md": "0 4px 6px rgba(0,0,0,0.1)"
  }
}
</design_system>
```

## 持久化

### 保存设计系统

```bash
node scripts/design-system.js create --name="<name>" --content="<tokens>"
```

将提取的设计令牌保存到本地，供后续项目复用。

### 检索设计系统

列出所有已保存的设计系统：

```bash
node scripts/design-system.js list
```

加载指定设计系统：

```bash
node scripts/design-system.js get --id=<id>
```

## 使用时机

- **始终提取**：分析截图时，始终提取设计令牌
- **询问用户**：提取完成后，询问用户是否要保存设计系统以供复用
- **复用优先**：如果用户已有保存的设计系统，优先使用而非重新提取
