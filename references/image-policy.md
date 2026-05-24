# 图片处理策略

基于 screenshot-to-code 的 policies.py 和 image_generation 模块，定义 snapforge 技能的图片处理策略。

## 决策树

```
截图是否包含需要还原的图片？
├── 是 → 尝试提取原图或生成新图
│   ├── 原图可提取 → 提取并使用
│   └── 原图不可提取 → 使用 doubao-web 生成
└── 否 → 判断是否需要装饰性图片
    ├── 需要 → 使用 doubao-web 生成或 CSS 效果替代
    └── 不需要 → 不添加图片
```

## doubao-web 文生图模式

使用 `scripts/image-prompt-builder.js` 优化提示词，然后调用 doubao-web 技能：

```bash
node <doubao-web-path>/scripts/_smart_generate.js "<prompt>" --output=<path>
```

步骤：
1. 分析截图中的图片内容，描述其视觉特征
2. 使用 image-prompt-builder.js 构建优化的提示词
3. 调用 doubao-web 生成图片
4. 将生成结果插入到代码中

## doubao-web 图生图模式

用于 remove_background 等场景：
- 上传原图作为参考
- 提示词："去除图片背景，保留主体"
- 相似度设置：70-80%

## 批量生成

- 逐张生成，不要并行
- 每张图片之间间隔 **35 秒以上**（防限流）
- 生成失败时等待 60 秒后重试，最多重试 2 次

## 占位符策略优先级

1. **doubao-web 生成**（最佳，真实图片）
2. **CSS 渐变/效果**（次优，纯代码实现）
3. **placehold.co**（最后手段，仅占位）

## placehold.co 格式

```
https://placehold.co/800x400/eee/999?text=Placeholder
```

参数说明：
- `800x400`：宽 x 高
- `eee`：背景色
- `999`：文字色
- `text=Placeholder`：显示文字

## 中文文字图片处理

当图片中包含中文文字时，在提示词末尾追加语言约束：

```
<prompt>, 所有文字必须为中文
```
