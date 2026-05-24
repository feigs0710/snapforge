# snapforge 🎨⚡

**将截图、设计稿、Figma 设计、URL 网页转换为高质量前端代码**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Type: Skill](https://img.shields.io/badge/Type-AI_Skill-blue.svg)](SKILL.md)

## ✨ 功能特性

- 🖼️ **截图转代码** - 将任何截图/设计稿转换为像素级精确的前端代码
- 🔗 **URL 网页复刻** - 输入 URL 即可复刻任意网页
- 🎨 **多框架支持** - HTML+Tailwind、HTML+CSS、React、Vue、Bootstrap、Ionic、SVG
- 🎯 **像素级还原** - 基于像素采样的精确颜色提取，不依赖 AI 猜测
- ✅ **视觉验证** - 自动化 UI 对比和差异修复流程
- 🖌️ **图片资源生成** - 支持集成 AI 生图工具自动生成所需图片（可选）
- 🔄 **迭代编辑** - 支持增量式修改，无需重写整个文件

## 🚀 快速开始

### 兼容环境

本技能遵循通用 Skill 规范（SKILL.md + references + scripts），兼容以下 AI 编码工具：

| 工具 | 支持方式 | 说明 |
|------|----------|------|
| [Claude Code](https://docs.anthropic.com/en/docs/claude-code) | 原生支持 | 通过 `.claude/skills/` 目录加载 |
| [Cursor](https://cursor.sh/) | 支持 | 通过项目规则或技能目录加载 |
| [Trae](https://www.trae.ai/) | 原生支持 | 通过技能市场或本地目录加载 |
| [Windsurf](https://codeium.com/windsurf) | 支持 | 通过项目配置加载 |
| 其他支持 Skill 规范的 AI 工具 | 兼容 | 只需支持读取 SKILL.md 和执行 scripts |

### 系统要求

- Node.js 16+（用于执行辅助脚本）
- Chrome/Chromium 浏览器（用于视觉验证和像素采样）
- AI 生图工具（可选，用于自动生成图片资源）

### 使用方式

1. **安装技能** - 将 `snapforge` 目录安装到你的 AI 技能库
2. **提供输入** - 截图、设计稿、Figma 链接或 URL
3. **自动生成** - 技能会自动执行 7 阶段流水线：
   - 输入分析 → 设计令牌提取 → 代码生成 → 视觉验证 → 差异修复 → 图片处理 → 迭代优化

### 示例用法

```
用户: "帮我把这个截图转换成 React + Tailwind 代码"
用户: "复刻这个网页 https://example.com"
用户: "把这个设计稿改成 Vue 版本"
```

## 📁 项目结构

```
snapforge/
├── SKILL.md                      # 主技能定义文件
├── index.html                    # 示例输出
├── scripts/                      # 工具脚本
│   ├── capture-url.js           # URL 截图捕获
│   ├── design-system.js         # 设计系统提取
│   ├── html-extract.js          # HTML 元素提取
│   ├── image-prompt-builder.js  # 图片提示词优化
│   └── visual-compare.js        # 视觉对比工具
└── references/                   # 参考文档
    ├── system-prompt.md         # 完整约束集
    ├── visual-verify.md         # 视觉验证协议
    ├── update-protocol.md       # 编辑更新协议
    ├── image-policy.md          # 图片生成策略
    ├── design-system-guide.md   # 设计系统指南
    └── stack-guides/            # 技术栈指南
        ├── html-tailwind.md
        ├── html-css.md
        ├── react-tailwind.md
        ├── vue-tailwind.md
        ├── bootstrap.md
        ├── ionic-tailwind.md
        └── svg.md
```

## 🔧 核心工作流 (7 Stages)

### Stage 1: 输入分析
- 识别输入类型（截图/URL/文字描述）
- 像素级颜色采样（Canvas getImageData）
- 提取设计令牌（Design Tokens）
- 分析组件结构

### Stage 2: 代码生成
- 读取对应技术栈指南
- 应用设计令牌生成代码
- 像素级还原原则

### Stage 3: 视觉验证
- 捕获生成页面截图
- 区域对比像素差异
- AI 视觉反馈
- 标准化差异报告

### Stage 4: 差异修复
- P0/P1/P2 差异分类
- 迭代修复循环（最多 3 次）
- 重新验证确认

### Stage 5: 图片处理
- 识别所需图片资源
- 优化生图提示词
- 调用已配置的 AI 生图工具生成（如未配置则使用占位图）

### Stage 6: 迭代编辑
- 精确字符串匹配编辑
- 自顶向下修改顺序
- 重新运行视觉验证

### Stage 7: 多变体生成（可选）
- 并行子代理生成多个方案
- 用户选择最优版本

## 🎨 支持的技术栈

| 技术栈 | 文件 | 特点 |
|--------|------|------|
| HTML + Tailwind | `html-tailwind.md` | 默认选项，实用优先 |
| HTML + CSS | `html-css.md` | 纯 CSS 实现 |
| React + Tailwind | `react-tailwind.md` | 组件化开发 |
| Vue + Tailwind | `vue-tailwind.md` | 渐进式框架 |
| Bootstrap | `bootstrap.md` | 经典 UI 框架 |
| Ionic + Tailwind | `ionic-tailwind.md` | 移动端优先 |
| SVG | `svg.md` | 矢量图形 |

## 🔬 核心技术亮点

### 1. 像素采样颜色提取
```javascript
// 使用 Canvas getImageData 进行精确颜色采样
const imageData = ctx.getImageData(x, y, width, height);
const [r, g, b, a] = imageData.data;
// 匹配到最接近的 Tailwind 颜色类
```

### 2. 区域对比验证
- 不是全局 CLIP 相似度
- 而是逐区域成对比较（header、cards、features...）
- 基于 RVPO 研究的 UI 对比方法论

### 3. UI 抛光机制
```
C^(t+1) = F(I, C^(t), R^(t))
```
让 AI "观察"自己的渲染输出 vs 原图并自我修正

## 📊 差异分类标准

| 级别 | 定义 | 处理方式 |
|------|------|----------|
| **P0** | 颜色差 > ΔE 15、错误色系、文字错误 | 必须修复 |
| **P1** | 间距/字体偏差、缺失元素 | 应该修复 |
| **P2** | 阴影/动画差异、装饰元素 | 可选修复 |

## 🛠️ 工具映射

| 功能 | 通用工具 | 说明 |
|------|----------|------|
| 创建文件 | Write / create_file | 各 AI 工具的文件写入接口 |
| 精确编辑 | Edit / edit_file | 精确字符串匹配替换 |
| AI 生图 | 可选生图技能 | DALL-E / Stable Diffusion 等 |
| 去除背景 | 可选生图技能 | image-to-image 模式 |
| 截图捕获 | Chrome DevTools MCP | 截图 + 像素分析 |
| 颜色采样 | Chrome DevTools MCP | Canvas getImageData 像素采样 |

## 📝 核心约束

- ✅ 所有代码通过 Write/Edit 工具输出，不在聊天中展示代码
- ✅ 像素采样优先于颜色猜测
- ✅ 视觉验证是强制步骤
- ✅ 单一 HTML 文件输出（默认 index.html）
- ✅ 使用 Google Fonts + Font Awesome（Ionic 用 ionicons）
- ✅ 始终使用用户语言回复

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 开启 Pull Request

## 📄 许可证

本项目基于 [MIT License](LICENSE) 开源。

**MIT 许可证意味着：**
- ✅ **商业使用** - 可以用于商业项目，包括闭源产品
- ✅ **修改分发** - 可以自由修改代码并分发
- ✅ **私有使用** - 可以私有使用，无需公开修改
- ⚠️ **唯一要求** - 保留版权声明和许可证文本

详见 [LICENSE](LICENSE) 文件。

## 🙏 致谢与参考

### 灵感来源与设计参考

本项目的核心设计理念借鉴了以下开源项目和研究：

#### 🎯 核心方法论
- **[screenshot-to-code](https://github.com/ABI/screenshot-to-code)** 
  - 借鉴了其 `edit_file` 的精确字符串匹配编辑策略
  - 参考了截图转代码的整体工作流设计
  
- **UI2Code_N 研究**
  - 采用其 UI Polishing 机制：`C^(t+1) = F(I, C^(t), R^(t))`
  - 实现了"AI 观察自身输出 vs 原图并自我修正"的迭代优化

- **RVPO (Region-based Visual Pairwise Comparison) Research**
  - 采用区域对比而非全局 CLIP 相似度的 UI 验证方法
  - 实现了逐区域（header、cards、features...）成对比较

#### 🔧 技术栈与工具依赖
- [Tailwind CSS](https://tailwindcss.com/) - 实用优先的 CSS 框架
- [Font Awesome](https://fontawesome.com/) - 图标库（Ionic 使用 ionicons）
- [Google Fonts](https://fonts.google.com/) - 字体服务
- [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/) - 浏览器自动化和像素采样

#### 🔌 可选集成
- AI 生图工具（doubao-web / DALL-E / Stable Diffusion 等）- 用于自动生成图片资源

### 第三方代码使用说明

**重要声明：**
- 本项目**未直接复制**任何受版权保护的代码
- 所有实现均为**原创编写**，仅参考了上述项目的**设计思路和算法理念**
- 如果使用了任何第三方代码片段，会在对应文件中明确标注来源

### 如何正确致谢

如果你在学术或商业项目中使用了 snapforge：

```bibtex
@misc{snapforge2026,
  author = {feigs0710},
  title = {snapforge: Screenshot-to-Code AI Skill},
  year = {2026},
  url = {https://github.com/feigs0710/snapforge},
  note = {MIT License}
}
```

---

**Made with ❤️ by [feigs0710](https://github.com/feigs0710)**

如果这个项目对你有帮助，请给一个 ⭐️！

## 📮 联系方式

- **GitHub Issues**: [提交问题或建议](https://github.com/feigs0710/snapforge/issues)
- **Star 这个项目**: 让更多人发现它！
