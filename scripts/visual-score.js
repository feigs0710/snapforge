#!/usr/bin/env node

/**
 * visual-score.js v3.0 — 通用智能视觉评分引擎 (Universal Visual Scoring Engine)
 *
 * 🎯 设计目标：真正的通用性！适用于任何UI类型（Modal/Page/Dashboard/Form/List等）
 *
 * ✅ v3.0 核心改进：
 *   1. 完全参数化 — 所有阈值、模式、规则都从配置文件读取
 *   2. 启发式检测 — 使用通用HTML/CSS模式，不依赖特定class名或注释
 *   3. 配置驱动 — 通过reference.json定义页面特性，引擎零假设
 *   4. 自适应规则 — 根据UI类型自动调整检测策略
 *
 * 评分维度 (7大维度，满分100)：
 *   1. Layout Structure      (0-12) — 布局结构相似度
 *   2. Viewport Integrity    (0-12) — 视口完整性
 *   3. Component Proportion  (0-8)  — 组件比例合理性 [通用化]
 *   4. Visual Balance        (0-8)  — 视觉平衡性 [通用化]
 *   5. Text Fidelity         (0-25) — 文本保真度 [最高权重]
 *   6. Color & Detail        (0-20) — 颜色精确+细节保真
 *   7. Interaction Ready     (0-15) — 交互就绪度
 *
 * 用法：
 *   node scripts/visual-score.js --html=<生成页面> --reference=<参考配置JSON>
 *   node scripts/visual-score.js --html=index.html --reference=references/analysis-reference.json
 *
 * 参考配置格式 (references/analysis-reference.json):
 *   {
 *     "uiType": "modal|page|dashboard|form|component",
 *     "layout": { ... },
 *     "texts": [ ... ],
 *     "colors": [ ... ],
 *     "components": [ ... ],
 *     "customRules": { ... }  // 可选：自定义检测规则
 *   }
 */

'use strict';

const fs = require('fs');
const path = require('path');

// ═══════════════════════════════════════════════════════════════
// 评分常量
// ═══════════════════════════════════════════════════════════════

const WEIGHTS = {
  layout: 12,       // 弱启发式检测，降权
  viewport: 12,     // overflow 检测有价值
  proportion: 8,    // 需先依赖 reference 扩展
  balance: 8,       // 配置驱动，非纯客观
  text: 25,         // 最可靠维度，最高权重
  colorDetail: 20,  // 从 reference 读取颜色列表，相对可靠
  interaction: 15   // 待增强检测后可提升
};

const PASS_THRESHOLD = 80;
const EXCELLENT_THRESHOLD = 90;
const GATE_BLOCK_THRESHOLD = 60;

// ═══════════════════════════════════════════════════════════════
// 工具函数
// ═══════════════════════════════════════════════════════════════

function parseArgs(argv) {
  const args = {};
  for (const arg of argv.slice(2)) {
    const [key, value] = arg.replace(/^--/, '').split('=');
    args[key] = value || true;
  }
  return args;
}

function loadJSON(filePath) {
  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) {
    console.error(`❌ File not found: ${absPath}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(absPath, 'utf-8'));
  } catch (e) {
    console.error(`❌ Failed to parse JSON: ${absPath}\n   ${e.message}`);
    return null;
  }
}

function loadHTML(filePath) {
  const absPath = path.resolve(filePath);
  if (!fs.existsSync(absPath)) {
    console.error(`❌ File not found: ${absPath}`);
    return null;
  }
  return fs.readFileSync(absPath, 'utf-8');
}

/**
 * 通用工具：多框架事件处理器检测
 */
function countEventHandlers(html) {
  const patterns = [
    /onclick=/g,                        // HTML inline
    /addEventListener\s*\(/g,           // Vanilla JS
    /on[A-Z]\w+\s*=\s*\{/g,            // React JSX (onClick, onChange...)
    /@(?:click|change|input|submit|keydown|keyup)\b/g, // Vue shorthand
    /v-on:\w+/g,                        // Vue full syntax
  ];
  return patterns.reduce((sum, p) => sum + (html.match(p) || []).length, 0);
}

/**
 * 通用工具：更强的并列布局检测
 */
function detectParallelLayout(html) {
  const hasFlexRow = html.includes('flex-row') ||
                     (html.includes('flex') && !html.includes('flex-col'));
  const hasSiblingFlex = (html.match(/flex-1/g) || []).length >= 2 ||
                          (html.match(/w-1\/2/g) || []).length >= 2 ||
                          (html.match(/w-\[[\d.]+%\]/g) || []).length >= 2;
  const hasGrid = (html.match(/grid-cols-\d+/g) || []).length > 0;

  return (hasFlexRow && hasSiblingFlex) || hasGrid;
}

/**
 * 通用工具：仅在class属性中检测Tailwind颜色类
 */
function colorExistsInClasses(html, twClass) {
  const classAttrPattern = /class="([^"]+)"/g;
  let match;
  while ((match = classAttrPattern.exec(html)) !== null) {
    if (match[1].split(/\s+/).includes(twClass)) return true;
    if (match[1].includes(twClass)) return true; // supports variants like bg-teal-500/50
  }
  return false;
}

/**
 * 通用工具：提取HTML中所有CSS class的组合模式
 */
function extractClassPatterns(html) {
  const classes = [];
  const regex = /class="([^"]+)"/g;
  let match;
  while ((match = regex.exec(html)) !== null) {
    classes.push(...match[1].split(/\s+/));
  }
  return [...new Set(classes)];
}

/**
 * 通用工具：检测容器组件（具有padding、border、rounded等特征的元素）
 */
function detectContainerComponents(html) {
  const containers = [];
  
  // 匹配具有典型容器特征的元素：rounded + p- + border
  const containerPattern = /class="[^"]*(?:rounded-\w+)[^"]*(?:p-(\d+))[^"]*(?:border(?:-\w+)?)?[^"]*"/g;
  let match;
  while ((match = containerPattern.exec(html)) !== null) {
    containers.push({
      fullMatch: match[0],
      padding: match[1] ? parseInt(match[1]) : null,
      raw: match[0]
    });
  }
  
  return containers;
}

/**
 * 通用工具：检测图标/图片元素（具有固定尺寸的方形元素）
 */
function detectIconElements(html) {
  const icons = [];
  
  // 匹配 w-X h-X 模式（常见于图标容器）
  const iconPattern = /class="[^"]*w-(\d+)\s+h-(\d+)[^"]*"/g;
  let match;
  while ((match = iconPattern.exec(html)) !== null) {
    const w = parseInt(match[1]);
    const h = parseInt(match[2]);
    // 只收集接近正方形的元素（宽高比在0.8-1.2之间）
    if (w > 0 && h > 0 && Math.abs(w - h) / Math.max(w, h) < 0.2) {
      icons.push({ width: w, height: h, raw: match[0] });
    }
  }
  
  return icons;
}

/**
 * 通用工具：检测并列区域（flex row的直接子元素）
 */
function detectParallelRegions(html) {
  const regions = [];
  
  // 查找 flex 容器中的直接子元素
  const flexContainerPattern = /<div class="[^"]*flex[^"]*"[^>]*>([\s\S]*?)(?=<\/div>\s*(?:<\/div>|$))/gi;
  
  // 更简单的方法：查找连续的 flex-1 或类似并列子元素
  const parallelPattern = /(?:flex-1|flex-\[\d[\.\d]*\])/g;
  const matches = html.match(parallelPattern) || [];
  
  if (matches.length >= 2) {
    regions.push({
      count: matches.length,
      pattern: 'flex-based',
      isUniform: matches.every(m => m === 'flex-1') // 是否都是均分的
    });
  }
  
  return regions;
}

/**
 * 通用工具：计算区域内容密度（基于子元素数量）
 */
function calculateContentDensity(html, startMarker, endMarker) {
  if (!startMarker || !endMarker) return null;
  
  const startIndex = html.indexOf(startMarker);
  const endIndex = html.indexOf(endMarker, startIndex);
  
  if (startIndex === -1 || endIndex === -1) return null;
  
  const sectionContent = html.substring(startIndex, endIndex);
  
  // 统计内容元素数量
  const textElements = (sectionContent.match(/<(?:h[1-6]|p|span|li|td)\b/g) || []).length;
  const interactiveElements = (sectionContent.match(/<(?:button|a|input|select)\b/g) || []).length;
  const structuralElements = (sectionContent.match(/<(?:div|section|article)\b/g) || []).length;
  
  return {
    textDensity: textElements,
    interactiveDensity: interactiveElements,
    structuralDepth: structuralElements,
    total: textElements + interactiveElements + structuralElements * 0.3
  };
}

// ═══════════════════════════════════════════════════════════════
// 维度1: 基础布局结构评分 (Layout Structure) — 20分
// ═══════════════════════════════════════════════════════════════

function scoreLayout(html, reference) {
  const result = { score: 0, maxScore: WEIGHTS.layout, details: [], penalties: [] };
  const refLayout = reference.layout || {};

  let earnedPoints = 0;

  // 1. 并列布局检测 — 5分 (通用：检测任何flex/grid并列)
  if (refLayout.parallelRegions && refLayout.parallelRegions.length > 0) {
    const hasParallelLayout = detectParallelLayout(html);
    
    if (hasParallelLayout) {
      earnedPoints += 5;
      result.details.push({ check: `并列布局存在`, status: 'PASS', points: '+5' });
    } else {
      result.penalties.push({ check: `缺少并列布局`, penalty: '-5', severity: 'P0' });
      result.details.push({ check: '并列布局', status: 'FAIL', points: '+0' });
    }
  } else {
    earnedPoints += 5;
  }

  // 2. Sticky/Fixed定位 — 4分
  const stickyCount = (html.match(/sticky/g) || []).length;
  const fixedCount = (html.match(/\bfixed\b/g) || []).length;
  const expectedSticky = refLayout.stickyElements || 0;

  if (expectedSticky === 0 || stickyCount >= expectedSticky) {
    earnedPoints += 4;
    result.details.push({ check: `定位元素 (${stickyCount} sticky, ${fixedCount} fixed)`, status: 'PASS', points: '+4' });
  } else {
    earnedPoints += 2;
    result.penalties.push({ check: `定位元素不足 (期望${expectedSticky},实际${stickyCount})`, penalty: '-2', severity: 'P1' });
    result.details.push({ check: '定位元素', status: 'PARTIAL', points: '+2' });
  }

  // 3. Grid布局 — 3分
  const gridCols = (html.match(/grid-cols-(\d+)/g) || []).map(m => parseInt(m.match(/\d+/)[0]));
  const expectedGrid = refLayout.gridCols || [];

  if (expectedGrid.length === 0 || expectedGrid.every(eg => gridCols.includes(eg))) {
    earnedPoints += 3;
    result.details.push({ check: `Grid布局 (${gridCols.join(',') || '无'})`, status: 'PASS', points: '+3' });
  } else {
    earnedPoints += 1.5;
    result.penalties.push({ check: `Grid不完整`, penalty: '-1.5', severity: 'P1' });
    result.details.push({ check: 'Grid布局', status: 'PARTIAL', points: '+1.5' });
  }

  // 4. 区域数量 — 3分
  const regionCount = (html.match(/<!--\s*\[Region/g) || []).length ||
                       (html.match(/<section/g) || []).length ||
                       (html.match(/<main/g) || []).length;
  const expectedRegions = refLayout.regionCount || 0;

  if (expectedRegions === 0 || regionCount >= expectedRegions) {
    earnedPoints += 3;
    result.details.push({ check: `区域数量 (${regionCount})`, status: 'PASS', points: '+3' });
  } else {
    earnedPoints += 1;
    result.penalties.push({ check: `区域数量不足`, penalty: '-2', severity: 'P1' });
    result.details.push({ check: '区域数量', status: 'FAIL', points: '+1' });
  }

  // 5. 分割线存在性 — 2分 (通用：检测任何border-t/border-b/divider)
  const hasDivider = html.includes('border-t') || 
                     html.includes('border-b') ||
                     html.includes('divider') ||
                     html.includes('w-px');

  if (hasDivider) {
    earnedPoints += 2;
    result.details.push({ check: '分割线存在', status: 'PASS', points: '+2' });
  } else {
    earnedPoints += 0;
    result.penalties.push({ check: '分割线缺失', penalty: '-2', severity: 'P1' });
    result.details.push({ check: '分割线存在', status: 'FAIL', points: '+0' });
  }

  // 6. Region Marker完整性 — 3分
  const regionMarkers = (html.match(/<!--\s*\[Region\s+\d+\]\s*-->/g) || []).length;
  const expectedRegionCount = refLayout.regionCount || 0;

  if (expectedRegionCount === 0) {
    earnedPoints += 3;
    result.details.push({ check: 'Region Marker (无期望值)', status: 'SKIP', points: '+3' });
  } else if (regionMarkers === expectedRegionCount) {
    earnedPoints += 3;
    result.details.push({ check: `Region Marker完整 (${regionMarkers}/${expectedRegionCount})`, status: 'PASS', points: '+3' });
  } else if (regionMarkers > 0) {
    earnedPoints += 1;
    result.penalties.push({ check: `Region Marker不完整 (${regionMarkers}/${expectedRegionCount})`, penalty: '-2', severity: 'P1' });
    result.details.push({ check: `Region Marker部分 (${regionMarkers}/${expectedRegionCount})`, status: 'PARTIAL', points: '+1' });
  } else {
    earnedPoints += 0;
    result.penalties.push({ check: '缺少Region Marker注释', penalty: '-3', severity: 'P1' });
    result.details.push({ check: 'Region Marker (0)', status: 'FAIL', points: '+0' });
  }

  result.score = Math.min(Math.round(earnedPoints), result.maxScore);
  return result;
}

// ═══════════════════════════════════════════════════════════════
// 维度2: 视口完整性评分 (Viewport Integrity) — 15分
// ═══════════════════════════════════════════════════════════════

function scoreViewport(html, reference) {
  const result = { score: 0, maxScore: WEIGHTS.viewport, details: [], penalties: [] };
  const refLayout = reference.layout || {};

  let earnedPoints = 0;

  // 1. 容器尺寸约束 — 5分 (通用：检测max-h/max-w/vh/vw)
  const sizeConstraints = (html.match(/max-(?:h|w)-\[[^\]]+\]/g) || [])
                          .filter(c => c.includes('vh') || c.includes('vw'));
  
  const requiresViewportConstraint = refLayout.viewportConstraint === 'no-scroll';
  
  if (!requiresViewportConstraint) {
    earnedPoints += 5; // 无约束要求，默认通过
  } else if (sizeConstraints.length > 0) {
    const vhValue = sizeConstraints.find(s => s.includes('vh'))?.match(/\[(\d+)vh\]/)?.[1];
    if (vhValue && parseInt(vhValue) >= 80 && parseInt(vhValue) <= 98) {
      earnedPoints += 5;
      result.details.push({ check: `视口约束 (${vhValue}vh)`, status: 'PASS', points: '+5' });
    } else {
      earnedPoints += 3;
      result.details.push({ check: '视口约束存在但值可能不合理', status: 'PARTIAL', points: '+3' });
    }
  } else {
    earnedPoints += 0;
    result.penalties.push({ check: '缺少视口尺寸约束', penalty: '-5', severity: 'P0' });
    result.details.push({ check: '视口约束', status: 'FAIL', points: '+0' });
  }

  // 2. Overflow策略一致性 — 5分 (关键！检测矛盾)
  const hasOverflowAuto = html.includes('overflow-auto') || html.includes('overflow-y-auto') || html.includes('overflow-x-auto');
  const hasOverflowHidden = html.includes('overflow-hidden');
  const hasOverflowScroll = html.includes('overflow-scroll') || html.includes('overflow-y-scroll');
  
  // 检测是否使用了隐藏滚动条技术
  const hasScrollbarHide = html.includes('scrollbar-hide') || 
                           (html.includes('::-webkit-scrollbar') && html.includes('display: none')) ||
                           html.includes('scrollbar-width: none');

  // 新增：allow-hidden-scroll 模式 - 允许滚动但隐藏滚动条
  const allowHiddenScroll = refLayout.viewportConstraint === 'allow-hidden-scroll';

  if (!requiresViewportConstraint) {
    earnedPoints += 5;
    result.details.push({ check: 'Overflow策略', status: 'PASS', points: '+5' });
  } else if (allowHiddenScroll) {
    // allow-hidden-scroll 模式：允许 overflow-auto + 隐藏滚动条
    if ((hasOverflowAuto || hasOverflowScroll) && hasScrollbarHide) {
      earnedPoints += 5;
      result.details.push({ check: '隐藏式滚动 (overflow-auto + scrollbar-hide)', status: 'PASS', points: '+5' });
    } else if (hasOverflowAuto || hasOverflowScroll) {
      // 有滚动但未隐藏滚动条
      earnedPoints += 3;
      result.penalties.push({ 
        check: '存在overflow但未使用scrollbar-hide隐藏滚动条',
        penalty: '-2', 
        severity: 'P1',
        suggestion: '添加scrollbar-hide类或CSS来隐藏滚动条'
      });
      result.details.push({ check: 'Overflow策略', status: 'PARTIAL', points: '+3' });
    } else if (hasOverflowHidden) {
      // 使用hidden而非auto
      earnedPoints += 3;
      result.penalties.push({ 
        check: '配置为allow-hidden-scroll但实际使用overflow-hidden',
        penalty: '-2', 
        severity: 'P1',
        suggestion: '如需内容展开功能，应改用overflow-y-auto + scrollbar-hide'
      });
      result.details.push({ check: 'Overflow策略', status: 'PARTIAL', points: '+3' });
    } else {
      earnedPoints += 4;
      result.details.push({ check: 'Overflow策略', status: 'PARTIAL', points: '+4' });
    }
  } else if (!hasOverflowAuto && !hasOverflowScroll && hasOverflowHidden) {
    // 最佳情况：hidden且无auto/scroll → 内容必须在一屏内展示
    earnedPoints += 5;
    result.details.push({ check: '无内部滚动 (overflow-hidden)', status: 'PASS', points: '+5' });
  } else if (hasOverflowAuto || hasOverflowScroll) {
    // 问题：允许滚动 → 可能溢出
    earnedPoints += 1;
    result.penalties.push({ 
      check: '⚠️ 存在overflow-auto/scroll，内容可能需要滚动才能完整查看',
      penalty: '-4', 
      severity: 'P0',
      suggestion: requiresViewportConstraint ? 
        '如需一屏展示，应使用紧凑布局并设置overflow-hidden' :
        '确认是否确实需要滚动'
    });
    result.details.push({ check: 'Overflow策略', status: 'FAIL', points: '+1' });
  } else {
    earnedPoints += 3;
    result.details.push({ check: 'Overflow策略', status: 'PARTIAL', points: '+3' });
  }

  // 3. 布局矛盾检测 — 2分 (改进：识别合理的分层结构)
  const hasContradiction = (hasOverflowHidden && (hasOverflowAuto || hasOverflowScroll));
  
  if (!hasContradiction) {
    earnedPoints += 2;
    result.details.push({ check: 'Overflow策略一致', status: 'PASS', points: '+2' });
  } else if (allowHiddenScroll && hasScrollbarHide) {
    // allow-hidden-scroll模式下的合理分层：外层hidden + 内层auto+hide
    earnedPoints += 2;
    result.details.push({ 
      check: '分层Overflow策略 (外层hidden + 内层auto+scrollbar-hide)', 
      status: 'PASS', 
      points: '+2' 
    });
  } else {
    earnedPoints += 0;
    result.penalties.push({ 
      check: '⚠️ Overflow策略矛盾：同时存在hidden和auto/scroll',
      penalty: '-2', 
      severity: 'P0',
      suggestion: '统一overflow策略：要么全局hidden+紧凑布局，要么明确允许滚动'
    });
    result.details.push({ check: '策略一致性', status: 'FAIL', points: '+0' });
  }

  // 4. Spacing紧凑度 — 3分 (通用：检测过大的间距)
  const largeSpacingPatterns = [
    /py-(\d{2,})/g,     // py-10及以上
    /my-(\d{2,})/g,     // my-10及以上
    /gap-y-(\d{2,})/g,  // gap-y-10及以上
    /space-y-(\d{2,})/g // space-y-10及以上
  ];
  
  let excessiveSpacingCount = 0;
  for (const pattern of largeSpacingPatterns) {
    const matches = html.match(pattern) || [];
    excessiveSpacingCount += matches.length;
  }

  if (excessiveSpacingCount === 0) {
    earnedPoints += 3;
    result.details.push({ check: 'Spacing合理', status: 'PASS', points: '+3' });
  } else if (excessiveSpacingCount <= 2) {
    earnedPoints += 2;
    result.details.push({ check: `Spacing (${excessiveSpacingCount}处较大)`, status: 'PARTIAL', points: '+2' });
  } else {
    earnedPoints += 1;
    result.penalties.push({ check: `${excessiveSpacingCount}处过大Spacing`, penalty: '-2', severity: 'P1' });
    result.details.push({ check: 'Spacing', status: 'FAIL', points: '+1' });
  }

  result.score = Math.min(Math.round(earnedPoints), result.maxScore);
  return result;
}

// ═══════════════════════════════════════════════════════════════
// 维度3: 通用组件比例评分 (Component Proportion) — 10分 【完全通用化】
// ═══════════════════════════════════════════════════════════════

function scoreProportion(html, reference) {
  const result = { score: 0, maxScore: WEIGHTS.proportion, details: [], penalties: [] };

  // 从配置获取自定义规则，优先读取 proportionSpecs，兼容旧版 customRules.proportion
  const specs = reference.proportionSpecs || reference.customRules?.proportion || {};
  const maxPadding = specs.maxContainerPadding || specs.maxPadding || 6;   // 默认p-6(24px)为上限
  const maxIconSize = specs.maxIconSize || 14;     // 默认w-14(56px)为上限
  const maxMargin = specs.maxMargin || 4;          // 默认mt/mb-4(16px)为上限

  let earnedPoints = 0;

  // 1. 容器Padding合理性 — 3分 (通用：检测任意容器的padding)
  const containers = detectContainerComponents(html);
  
  if (containers.length === 0) {
    earnedPoints += 3; // 无容器元素，默认通过
    result.details.push({ check: '容器Padding (未检测到容器)', status: 'SKIP', points: '+3' });
  } else {
    const oversizedContainers = containers.filter(c => c.padding && c.padding > maxPadding);
    
    if (oversizedContainers.length === 0) {
      earnedPoints += 3;
      result.details.push({ check: `容器Padding合理 (${containers.length}个容器)`, status: 'PASS', points: '+3' });
    } else if (oversizedContainers.length <= containers.length * 0.3) {
      earnedPoints += 2;
      result.penalties.push({ 
        check: `${oversizedContainers.length}/${containers.length}个容器Padding偏大`,
        penalty: '-1', 
        severity: 'P1'
      });
      result.details.push({ check: '容器Padding', status: 'PARTIAL', points: '+2' });
    } else {
      earnedPoints += 1;
      result.penalties.push({ 
        check: `多数容器(${oversizedContainers.length}个)Padding过大，可能导致臃肿`,
        penalty: '-2', 
        severity: 'P0',
        suggestion: `建议将容器padding控制在p-${maxPadding}以内`
      });
      result.details.push({ check: '容器Padding', status: 'FAIL', points: '+1' });
    }
  }

  // 2. 图标/媒体元素尺寸 — 3分 (通用：检测任意方形元素)
  const icons = detectIconElements(html);
  
  if (icons.length === 0) {
    earnedPoints += 3;
    result.details.push({ check: '图标尺寸 (未检测到图标元素)', status: 'SKIP', points: '+3' });
  } else {
    const oversizedIcons = icons.filter(i => i.width > maxIconSize);
    
    if (oversizedIcons.length === 0) {
      earnedPoints += 3;
      result.details.push({ check: `图标尺寸合理 (${icons.length}个, 最大${Math.max(...icons.map(i => i.width))})`, status: 'PASS', points: '+3' });
    } else if (oversizedIcons.length <= 2) {
      earnedPoints += 2;
      result.penalties.push({ 
        check: `${oversizedIcons.length}个图标偏大 (>w-${maxIconSize})`,
        penalty: '-1', 
        severity: 'P1'
      });
      result.details.push({ check: '图标尺寸', status: 'PARTIAL', points: '+2' });
    } else {
      earnedPoints += 1;
      result.penalties.push({ 
        check: `${oversizedIcons.length}个图标过大，可能造成视觉不平衡`,
        penalty: '-2', 
        severity: 'P0',
        suggestion: `建议将图标尺寸控制在w-${maxIconSize}以内`
      });
      result.details.push({ check: '图标尺寸', status: 'FAIL', points: '+1' });
    }
  }

  // 3. Margin合理性 — 2分 (通用：检测mt/mb的一致性)
  const marginPatterns = html.match(/mt-(\d+)\s+mb-(\d+)/g) || [];
  let excessiveMargins = 0;
  
  for (const margin of marginPatterns) {
    const [mt, mb] = margin.match(/\d+/g).map(Number);
    if (mt > maxMargin || mb > maxMargin) {
      excessiveMargins++;
    }
  }

  if (marginPatterns.length === 0 || excessiveMargins === 0) {
    earnedPoints += 2;
    result.details.push({ check: 'Margin合理', status: 'PASS', points: '+2' });
  } else if (excessiveMargins <= 2) {
    earnedPoints += 1.5;
    result.details.push({ check: `Margin (${excessiveMargins}处偏大)`, status: 'PARTIAL', points: '+1.5' });
  } else {
    earnedPoints += 0.5;
    result.penalties.push({ check: `${excessiveMargins}处Margin过大`, penalty: '-1.5', severity: 'P1' });
    result.details.push({ check: 'Margin', status: 'FAIL', points: '+0.5' });
  }

  // 4. 边框可见性 — 2分 (通用：检测极浅边框)
  const lightBorderPatterns = [/border-\w+-100\/\d+/g];
  let lightBorderCount = 0;
  for (const pattern of lightBorderPatterns) {
    lightBorderCount += (html.match(pattern) || []).length;
  }
  
  const solidBorderCount = (html.match(/border-(?:gray|slate|zinc)-[23]\d{2}/g) || []).length +
                           (html.match(/border-[a-z]+-[23]\d{2}/g) || []).length;

  if (lightBorderCount === 0 || solidBorderCount >= lightBorderCount) {
    earnedPoints += 2;
    result.details.push({ check: '边框可见性', status: 'PASS', points: '+2' });
  } else if (lightBorderCount <= 3) {
    earnedPoints += 1.5;
    result.details.push({ check: '边框可见性 (部分浅色)', status: 'PARTIAL', points: '+1.5' });
  } else {
    earnedPoints += 0.5;
    result.penalties.push({ 
      check: `${lightBorderCount}处边框颜色极浅`,
      penalty: '-1.5', 
      severity: 'P1',
      suggestion: '使用更深颜色的边框或增加border宽度'
    });
    result.details.push({ check: '边框可见性', status: 'FAIL', points: '+0.5' });
  }

  result.score = Math.min(Math.round(earnedPoints), result.maxScore);
  return result;
}

// ═══════════════════════════════════════════════════════════════
// 维度4: 通用视觉平衡评分 (Visual Balance) — 10分 【完全通用化】
// ═══════════════════════════════════════════════════════════════

function scoreBalance(html, reference) {
  const result = { score: 0, maxScore: WEIGHTS.balance, details: [], penalties: [] };
  const customRules = reference.customRules?.balance || {};

  let earnedPoints = 0;

  // 1. 并列区域宽度分配 — 5分 (通用：基于内容密度自动判断)
  const parallelRegions = detectParallelRegions(html);
  
  if (parallelRegions.length === 0) {
    // 无并列区域
    earnedPoints += 5;
    result.details.push({ check: '宽度分配 (无并列区域)', status: 'SKIP', points: '+5' });
  } else if (parallelRegions[0].isUniform) {
    // 存在均分的并列区域
    
    // 尝试通过配置获取密度信息
    const densityConfig = reference.layout?.contentDensity;
    
    if (densityConfig && Math.abs(densityConfig.left - densityConfig.right) > 0.3) {
      // 有明确的密度差异信息
      earnedPoints += 1;
      result.penalties.push({ 
        check: `⚠️ 并列区域宽度均分，但内容密度差异显著(左${densityConfig.left.toFixed(1)} vs 右${densityConfig.right.toFixed(1)})`,
        penalty: '-4', 
        severity: 'P0',
        suggestion: '考虑使用非均分宽度分配（如flex-[1.2]/flex-[0.8]）以匹配内容密度'
      });
      result.details.push({ check: '宽度分配', status: 'FAIL', points: '+1' });
    } else {
      // 无密度差异信息或差异不显著，均分是合理的
      earnedPoints += 5;
      result.details.push({ check: '宽度分配 (均匀分布)', status: 'PASS', points: '+5' });
    }
  } else {
    // 非均分
    earnedPoints += 5;
    result.details.push({ check: '宽度分配 (非均匀)', status: 'PASS', points: '+5' });
  }

  // 2. Spacing均匀性 — 3分 (通用：检测垂直/水平spacing的一致性)
  const verticalSpacings = (html.match(/space-y-(\d+)/g) || []).map(s => s.match(/\d+/)[0]);
  const horizontalSpacings = (html.match(/space-x-(\d+)/g) || []).map(s => s.match(/\d+/)[0]);
  
  const allSpacings = [...verticalSpacings, ...horizontalSpacings];
  
  if (allSpacings.length <= 1) {
    earnedPoints += 3;
    result.details.push({ check: 'Spacing均匀性', status: 'SKIP', points: '+3' });
  } else {
    const uniqueSpacings = new Set(allSpacings);
    if (uniqueSpacings.size === 1) {
      earnedPoints += 3;
      result.details.push({ check: 'Spacing完全一致', status: 'PASS', points: '+3' });
    } else if (uniqueSpacings.size <= 2) {
      earnedPoints += 2.5;
      result.details.push({ check: `Spacing基本一致 (${uniqueSpacings.size}种)`, status: 'PASS', points: '+2.5' });
    } else {
      earnedPoints += 2;
      result.penalties.push({ check: `Spacing不统一 (${uniqueSpacings.size}种不同值)`, penalty: '-1', severity: 'P1' });
      result.details.push({ check: 'Spacing均匀性', status: 'PARTIAL', points: '+2' });
    }
  }

  // 3. 内容分布合理性 — 2分 (通用：基于启发式)
  // 检测是否存在明显的内容聚集或不均衡
  const sections = html.split(/<!--\s*\[Region/g).slice(1); // 按Region分割
  
  if (sections.length < 2) {
    earnedPoints += 2;
    result.details.push({ check: '内容分布', status: 'SKIP', points: '+2' });
  } else {
    // 计算每个区域的"内容权重"
    const sectionWeights = sections.map(section => {
      const textLen = section.replace(/<[^>]+>/g, '').trim().length;
      const elementCount = (section.match(/<\w+\b/g) || []).length;
      return textLen * 0.3 + elementCount * 0.7;
    });
    
    const avgWeight = sectionWeights.reduce((a, b) => a + b, 0) / sectionWeights.length;
    const maxDeviation = Math.max(...sectionWeights.map(w => Math.abs(w - avgWeight) / avgWeight));
    
    if (maxDeviation < 0.5) {
      earnedPoints += 2;
      result.details.push({ check: '内容分布较均匀', status: 'PASS', points: '+2' });
    } else if (maxDeviation < 1.0) {
      earnedPoints += 1.5;
      result.details.push({ check: '内容分布基本合理', status: 'PASS', points: '+1.5' });
    } else {
      earnedPoints += 1;
      result.details.push({ check: '内容分布差异较大', status: 'PARTIAL', points: '+1' });
    }
  }

  result.score = Math.min(Math.round(earnedPoints), result.maxScore);
  return result;
}

// ═══════════════════════════════════════════════════════════════
// 维度5: 文本保真度评分 (Text Fidelity) — 15分 [已通用]
// ═══════════════════════════════════════════════════════════════

function extractTextFromHTML(html) {
  let clean = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  clean = clean.replace(/<style[\s\S]*?<\/style>/gi, '');
  clean = clean.replace(/<[^>]+>/g, ' ');
  clean = clean.replace(/\s+/g, ' ').trim();
  return clean;
}

function scoreText(html, reference) {
  const result = { score: 0, maxScore: WEIGHTS.text, details: [], penalties: [] };
  const refTexts = reference.texts || [];

  if (refTexts.length === 0) {
    result.score = WEIGHTS.text;
    result.details.push({ check: '文本保真度', status: 'SKIP', points: `+${WEIGHTS.text}` });
    return result;
  }

  const htmlText = extractTextFromHTML(html);
  let matchedCount = 0;
  let partialCount = 0;
  let missingTexts = [];

  for (const refText of refTexts) {
    const text = refText.content || refText;
    if (htmlText.includes(text)) {
      matchedCount++;
    } else {
      const normalizedRef = text.replace(/[，。！？、；：""''「」【】《》（）\s]/g, '');
      const normalizedHtml = htmlText.replace(/[，。！？、；：""''「」【】《》（）\s]/g, '');
      if (normalizedHtml.includes(normalizedRef) || normalizedRef.length <= 2) {
        partialCount++;
      } else {
        let charMatches = 0;
        for (const ch of normalizedRef) {
          if (normalizedHtml.includes(ch)) charMatches++;
        }
        if (charMatches / normalizedRef.length >= 0.5) {
          partialCount += 0.5;
        } else {
          missingTexts.push(text.substring(0, 30) + (text.length > 30 ? '...' : ''));
        }
      }
    }
  }

  const totalPoints = refTexts.length;
  const earnedRatio = (matchedCount + partialCount * 0.6) / totalPoints;
  const earnedPoints = WEIGHTS.text * earnedRatio;

  result.score = Math.min(Math.round(earnedPoints), result.maxScore);
  result.details.push({
    check: `文本匹配 (${matchedCount}精确 + ${partialCount}模糊 / ${totalPoints}总计)`,
    status: earnedRatio >= 0.95 ? 'PASS' : earnedRatio >= 0.8 ? 'PARTIAL' : 'FAIL',
    points: `+${earnedPoints.toFixed(1)}`
  });

  if (missingTexts.length > 0) {
    result.penalties.push({
      check: `缺失文本 (${missingTexts.length}条)`,
      penalty: `-${(WEIGHTS.text * (1 - earnedRatio)).toFixed(1)}`,
      severity: missingTexts.length > 3 ? 'P0' : 'P1',
      missing: missingTexts
    });
  }

  return result;
}

// ═══════════════════════════════════════════════════════════════
// 维度6: 颜色精确+细节保真评分 (Color & Detail) — 15分 [已通用]
// ═══════════════════════════════════════════════════════════════

function scoreColorDetail(html, reference) {
  const result = { score: 0, maxScore: WEIGHTS.colorDetail, details: [], penalties: [] };
  const refColors = reference.colors || [];

  let earnedPoints = 0;

  // 1. 颜色匹配 — 9分
  if (refColors.length > 0) {
    let matchedColors = 0;
    for (const refColor of refColors) {
      const twClass = refColor.tailwind || '';
      const hex = refColor.hex || '';
      
      if (twClass && colorExistsInClasses(html, twClass)) {
        matchedColors++;
        result.details.push({ check: `颜色 ${twClass}`, status: 'PASS', points: `+${(9 / refColors.length).toFixed(1)}` });
      } else if (hex && html.includes(hex)) {
        matchedColors++;
        result.details.push({ check: `颜色 ${hex}`, status: 'PASS', points: `+${(9 / refColors.length).toFixed(1)}` });
      } else {
        result.penalties.push({
          check: `颜色缺失: ${twClass || hex}`,
          penalty: `-${(9 / refColors.length).toFixed(1)}`,
          severity: 'P1'
        });
        result.details.push({ check: `颜色 ${twClass || hex}`, status: 'FAIL', points: '+0' });
      }
    }
    earnedPoints += Math.round(9 * (matchedColors / refColors.length));
  } else {
    earnedPoints += 9;
  }

  // 2. 通用细节检测 — 6分
  
  // 2a. 区域分隔 — 2分 (通用：检测任何border-t/border-b)
  const hasSectionDivider = html.includes('border-t') || html.includes('border-b');
  if (hasSectionDivider) {
    earnedPoints += 2;
    result.details.push({ check: '区域分隔存在', status: 'PASS', points: '+2' });
  } else {
    earnedPoints += 0;
    result.penalties.push({ 
      check: '缺少区域间分隔线',
      penalty: '-2', 
      severity: 'P1',
      suggestion: '考虑在主要区块之间添加border-t/border-b分隔'
    });
    result.details.push({ check: '区域分隔', status: 'FAIL', points: '+0' });
  }

  // 2b. 圆角一致性 — 2分 (通用)
  const roundedClasses = (html.match(/rounded-\w+/g) || []);
  const uniqueRounded = new Set(roundedClasses);
  
  if (roundedClasses.length === 0) {
    earnedPoints += 2;
    result.details.push({ check: '圆角样式', status: 'SKIP', points: '+2' });
  } else if (uniqueRounded.size <= 2) {
    earnedPoints += 2;
    result.details.push({ check: `圆角一致 (${uniqueRounded.size}种)`, status: 'PASS', points: '+2' });
  } else if (uniqueRounded.size <= 4) {
    earnedPoints += 1.5;
    result.details.push({ check: `圆角样式 (${uniqueRounded.size}种)`, status: 'PARTIAL', points: '+1.5' });
  } else {
    earnedPoints += 1;
    result.details.push({ check: `圆角种类过多 (${uniqueRounded.size}种)`, status: 'PARTIAL', points: '+1' });
  }

  // 2c. 阴影层次 — 2分 (通用)
  const shadowClasses = (html.match(/shadow-\w+/g) || []);
  if (shadowClasses.length >= 2) {
    earnedPoints += 2;
    result.details.push({ check: `阴影层次 (${shadowClasses.length}处)`, status: 'PASS', points: '+2' });
  } else if (shadowClasses.length === 1) {
    earnedPoints += 1;
    result.details.push({ check: '阴影使用', status: 'PARTIAL', points: '+1' });
  } else {
    earnedPoints += 0.5;
    result.details.push({ check: '阴影缺失', status: 'FAIL', points: '+0.5' });
  }

  result.score = Math.min(Math.round(earnedPoints), result.maxScore);
  return result;
}

// ═══════════════════════════════════════════════════════════════
// 维度7: 交互就绪度评分 (Interaction Readiness) — 15分 [已通用]
// ═══════════════════════════════════════════════════════════════

function scoreInteraction(html, reference) {
  const result = { score: 0, maxScore: WEIGHTS.interaction, details: [], penalties: [] };
  let earnedPoints = 0;

  // 1. 事件处理 — 4分
  const eventHandlerCount = countEventHandlers(html);
  const refInteractions = reference.interactions || 0;
  if (refInteractions === 0 || eventHandlerCount >= refInteractions) {
    earnedPoints += 4;
    result.details.push({ check: `事件处理 (${eventHandlerCount}个)`, status: 'PASS', points: '+4' });
  } else if (eventHandlerCount > 0) {
    earnedPoints += 4 * (eventHandlerCount / refInteractions);
    result.details.push({ check: `事件处理 (${eventHandlerCount}/${refInteractions})`, status: 'PARTIAL', points: `+${(4 * eventHandlerCount / refInteractions).toFixed(1)}` });
  } else {
    result.penalties.push({ check: '缺少事件处理', penalty: '-4', severity: 'P0' });
    result.details.push({ check: '事件处理 (0)', status: 'FAIL', points: '+0' });
  }

  // 2. CSS Transition — 3分
  const hasTransition = html.includes('transition');
  if (hasTransition) {
    earnedPoints += 3;
    result.details.push({ check: 'CSS Transition', status: 'PASS', points: '+3' });
  } else {
    earnedPoints += 1;
    result.details.push({ check: 'CSS Transition', status: 'PARTIAL', points: '+1' });
  }

  // 3. Hover状态 — 4分
  const hasHover = html.includes('hover:');
  if (hasHover) {
    earnedPoints += 4;
    result.details.push({ check: 'Hover状态', status: 'PASS', points: '+4' });
  } else {
    result.penalties.push({ check: '缺少Hover状态', penalty: '-4', severity: 'P1' });
    result.details.push({ check: 'Hover状态', status: 'FAIL', points: '+0' });
  }

  // 4. JS函数 — 4分
  const jsFunctions = (html.match(/function\s+\w+/g) || []).length;
  if (jsFunctions >= 1) {
    earnedPoints += 4;
    result.details.push({ check: `JS函数 (${jsFunctions}个)`, status: 'PASS', points: '+4' });
  } else {
    result.penalties.push({ check: '缺少JS函数', penalty: '-4', severity: 'P1' });
    result.details.push({ check: 'JS函数 (0)', status: 'FAIL', points: '+0' });
  }

  result.score = Math.min(Math.round(earnedPoints), result.maxScore);
  return result;
}

// ═══════════════════════════════════════════════════════════════
// 主评分引擎
// ═══════════════════════════════════════════════════════════════

function runScoring(html, reference) {
  const scores = {
    layout: scoreLayout(html, reference),
    viewport: scoreViewport(html, reference),
    proportion: scoreProportion(html, reference),
    balance: scoreBalance(html, reference),
    text: scoreText(html, reference),
    colorDetail: scoreColorDetail(html, reference),
    interaction: scoreInteraction(html, reference)
  };

  const totalScore = Object.values(scores).reduce((sum, s) => sum + s.score, 0);
  const allPenalties = Object.values(scores).flatMap(s => s.penalties);
  const p0Count = allPenalties.filter(p => p.severity === 'P0').length;
  const p1Count = allPenalties.filter(p => p.severity === 'P1').length;

  let gateStatus;
  if (totalScore >= EXCELLENT_THRESHOLD) gateStatus = 'EXCELLENT';
  else if (totalScore >= PASS_THRESHOLD) gateStatus = 'PASS';
  else if (totalScore >= GATE_BLOCK_THRESHOLD) gateStatus = 'CONDITIONAL';
  else gateStatus = 'BLOCKED';

  return {
    version: '3.0',
    engineType: 'Universal Visual Scoring Engine',
    timestamp: new Date().toISOString(),
    uiType: reference.uiType || 'unknown',
    totalScore,
    maxScore: 100,
    percentage: totalScore,
    gateStatus,
    thresholds: { excellent: EXCELLENT_THRESHOLD, pass: PASS_THRESHOLD, blocked: GATE_BLOCK_THRESHOLD },
    scores,
    summary: {
      p0Issues: p0Count,
      p1Issues: p1Count,
      totalPenalties: allPenalties.length,
      canDeliver: gateStatus !== 'BLOCKED' && p0Count === 0,
      requiresRepair: p0Count > 0 || totalScore < PASS_THRESHOLD,
      criticalIssues: allPenalties.filter(p => p.severity === 'P0').map(p => ({
        issue: p.check,
        suggestion: p.suggestion
      }))
    },
    penalties: allPenalties
  };
}

// ═══════════════════════════════════════════════════════════════
// 格式化输出
// ═══════════════════════════════════════════════════════════════

function formatReport(report) {
  const lines = [];
  const bar = '═'.repeat(68);

  lines.push('');
  lines.push(`╔${bar}╗`);
  lines.push(`║  snapforge Visual Score v3.0 — 通用智能视觉评分报告${''.padEnd(8)}║`);
  lines.push(`║  Engine Type: ${report.engineType.padEnd(42)}║`);
  lines.push(`╚${bar}╝`);
  lines.push('');

  const grade = report.gateStatus === 'EXCELLENT' ? '🏆 EXCELLENT' :
                report.gateStatus === 'PASS' ? '✅ PASS' :
                report.gateStatus === 'CONDITIONAL' ? '⚠️ CONDITIONAL' : '🚫 BLOCKED';

  lines.push(`  📊 总分: ${report.totalScore}/100  ${grade}`);
  lines.push(`  📋 UI类型: ${report.uiType}`);
  lines.push(`  📅 时间: ${report.timestamp}`);
  lines.push('');

  lines.push('  ┌──────────────────────────────────────────────────────────────┐');
  lines.push('  │ 维度                        得分   满分   达成率              │');
  lines.push('  ├──────────────────────────────────────────────────────────────┤');

  const dimensionNames = {
    layout: '基础布局 Layout',
    viewport: '视口完整性 Viewport',
    proportion: '组件比例 Proportion',
    balance: '视觉平衡 Balance',
    text: '文本保真 Text',
    colorDetail: '颜色&细节 Color',
    interaction: '交互就绪 Interact'
  };

  for (const [key, score] of Object.entries(report.scores)) {
    const name = dimensionNames[key].padEnd(22);
    const pct = Math.max(0, Math.min(100, (score.score / score.maxScore) * 100)).toFixed(0);
    const barLen = Math.max(0, Math.min(10, Math.round(pct / 10)));
    const visualBar = '█'.repeat(barLen) + '░'.repeat(10 - barLen);
    lines.push(`  │ ${name} ${String(score.score).padStart(3)}    ${String(score.maxScore).padStart(3)}    ${visualBar} ${pct.padStart(3)}% │`);
  }

  lines.push('  └──────────────────────────────────────────────────────────────┘');
  lines.push('');

  lines.push('  🚧 门禁判定:');
  lines.push(`  ${grade === '🏆 EXCELLENT' ? '  🏆 EXCELLENT — 高质量交付！' :
            grade === '✅ PASS' ? '  ✅ PASS — 达到及格线，可以交付' :
            grade === '⚠️ CONDITIONAL' ? '  ⚠️ CONDITIONAL — 低于及格线，需修复后交付' :
            '  🚫 BLOCKED — 低于阻断线，禁止交付！'}`);
  lines.push('');

  if (report.summary.criticalIssues && report.summary.criticalIssues.length > 0) {
    lines.push('  🔴 关键问题及修复建议:');
    for (let i = 0; i < report.summary.criticalIssues.length; i++) {
      const issue = report.summary.criticalIssues[i];
      lines.push(`  ${i + 1}. ${issue.issue}`);
      if (issue.suggestion) {
        lines.push(`     💡 建议: ${issue.suggestion}`);
      }
    }
    lines.push('');
  }

  if (report.penalties.length > 0) {
    lines.push(`  🔴 P0 问题 (必须修复): ${report.summary.p0Issues}个`);
    lines.push(`  🟡 P1 问题 (应该修复): ${report.summary.p1Issues}个`);
    lines.push('');
  }

  lines.push('  📋 详细检查项:');
  for (const [key, score] of Object.entries(report.scores)) {
    lines.push(`  ── [${dimensionNames[key]}] ──`);
    for (const d of score.details) {
      const icon = d.status === 'PASS' ? '✅' : d.status === 'PARTIAL' ? '🔶' : d.status === 'FAIL' ? '❌' : '⏭️';
      lines.push(`    ${icon} ${d.check.padEnd(50)} ${d.points}`);
    }
  }

  lines.push('');
  lines.push(`  ${'─'.repeat(66)}`);
  lines.push(`  交付判定: ${report.summary.canDeliver ? '✅ 可以交付' : '🚫 禁止交付 (需修复P0问题)'}`);
  lines.push(`  需要修复: ${report.summary.requiresRepair ? '⚠️ 是 (' + report.summary.totalPenalties + '个问题)' : '✅ 否'}`);
  lines.push('');

  return lines.join('\n');
}

// ═══════════════════════════════════════════════════════════════
// Main
// ═══════════════════════════════════════════════════════════════

const args = parseArgs(process.argv);

if (!args.html) {
  console.error('');
  console.error('  ╔══════════════════════════════════════════════════════════╗');
  console.error('  ║  snapforge Visual Score v3.0                            ║');
  console.error('  ║  Universal Visual Scoring Engine                        ║');
  console.error('  ║  通用智能视觉评分引擎                                   ║');
  console.error('  ╚══════════════════════════════════════════════════════════╝');
  console.error('');
  console.error('  用法:');
  console.error('    node scripts/visual-score.js --html=<HTML文件> --reference=<参考配置>');
  console.error('');
  console.error('  参数说明:');
  console.error('    --html       (必填) 待评分的HTML文件路径');
  console.error('    --reference  (可选) 参考分析报告JSON (包含layout/texts/colors等)');
  console.error('    --output     (可选) 输出目录 (默认: HTML所在目录)');
  console.error('');
  console.error('  参考配置示例 (references/analysis-reference.json):');
  console.error('  {');
  console.error('    "uiType": "modal",           // UI类型: modal/page/dashboard/form...');
  console.error('    "layout": { ... },           // 布局配置');
  console.error('    "texts": [ ... ],           // 文本列表');
  console.error('    "colors": [ ... ],         // 颜色列表');
  console.error('    "components": [ ... ],     // 组件列表');
  console.error('    "customRules": {           // 自定义规则 (可选)');
  console.error('      "proportion": {          // 组件比例规则');
  console.error('        "maxPadding": 6,       // 最大padding值');
  console.error('        "maxIconSize": 14,     // 最大图标尺寸');
  console.error('        "maxMargin": 4         // 最大margin值');
  console.error('      },');
  console.error('      "balance": { ... }      // 视觉平衡规则');
  console.error('    }');
  console.error('  }');
  console.error('');
  process.exit(1);
}

const htmlContent = loadHTML(args.html);
if (!htmlContent) process.exit(1);

let reference = {};
if (args.reference) {
  reference = loadJSON(args.reference) || {};
}

const report = runScoring(htmlContent, reference);

console.log(formatReport(report));

const outputDir = args.output || path.dirname(path.resolve(args.html));
const reportPath = path.join(outputDir, 'visual-score-report.json');
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf-8');
console.log(`  📄 报告已保存: ${reportPath}`);

process.exit(report.summary.canDeliver ? 0 : 1);
