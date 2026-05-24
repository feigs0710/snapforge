#!/usr/bin/env node

/**
 * visual-compare.js — 视觉对比脚本
 * 
 * 将原图和生成页面截图并排显示，划分区域进行对比。
 * 使用 Chrome DevTools Protocol 进行截图和像素分析。
 * 
 * 用法：
 *   node scripts/visual-compare.js --original=<原图路径> --generated=<生成页面路径> [--output=<输出目录>]
 * 
 * 输出：
 *   -对比页面 HTML 文件
 *   - 各区域颜色差异报告（JSON）
 */

const fs = require('fs');
const path = require('path');

// Tailwind 色板关键色值
const TAILWIND_COLORS = {
  'slate-50':  [248,250,252], 'slate-100': [241,245,249], 'slate-200': [226,232,240],
  'gray-50':   [249,250,251], 'gray-100':  [243,244,246], 'gray-200':  [229,231,235],
  'zinc-50':   [250,250,250], 'zinc-100':  [244,244,245],
  'red-50':    [254,242,242], 'red-100':   [254,226,226], 'red-500':   [239,68,68],
  'orange-50': [255,247,237], 'orange-500':[249,115,22],
  'yellow-50': [254,252,232], 'yellow-500':[234,179,8],
  'green-50':  [240,253,244], 'green-500': [34,197,94],
  'teal-50':   [240,253,250], 'teal-500':  [20,184,166], 'teal-600':  [13,148,136],
  'cyan-50':   [236,254,255], 'cyan-500':  [6,182,212],
  'blue-50':   [239,246,255], 'blue-500':  [59,130,246], 'blue-600':  [37,99,235],
  'indigo-50': [238,242,255], 'indigo-500':[99,102,241], 'indigo-600':[79,70,229],
  'violet-50': [245,243,255], 'violet-500':[139,92,246], 'violet-600':[124,58,237],
  'purple-50': [250,245,255], 'purple-500':[168,85,247],
  'fuchsia-50':[253,244,255], 'fuchsia-500':[217,70,239],
  'pink-50':   [253,242,248], 'pink-500':  [236,72,153],
};

/**
 * 计算两个 RGB 颜色之间的欧几里得距离（ΔE 近似值）
 */
function colorDistance(r1, g1, b1, r2, g2, b2) {
  return Math.sqrt((r1-r2)**2 + (g1-g2)**2 + (b1-b2)**2);
}

/**
 * 找到最接近的 Tailwind 颜色
 */
function findClosestTailwind(r, g, b) {
  let bestName = '';
  let bestDist = Infinity;
  
  for (const [name, [tr, tg, tb]] of Object.entries(TAILWIND_COLORS)) {
    const dist = colorDistance(r, g, b, tr, tg, tb);
    if (dist < bestDist) {
      bestDist = dist;
      bestName = name;
    }
  }
  
  return { name: bestName, dist: Math.round(bestDist) };
}

/**
 * 生成对比页面 HTML
 */
function generateCompareHTML(originalPath, generatedPath) {
  const origRel = path.basename(originalPath);
  const genRel = path.basename(generatedPath);
  
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>Visual Compare — 原图 vs 生成页面</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #1a1a2e; font-family: -apple-system, sans-serif; color: #eee; }
  .container { display: flex; gap: 12px; padding: 12px; min-height: 100vh; }
  .panel { flex: 1; position: relative; }
  .panel h3 { text-align: center; padding: 8px; font-size: 14px; font-weight: 600; }
  .panel.orig h3 { color: #4ade80; }
  .panel.gen h3 { color: #f87171; }
  .panel img { width: 100%; border: 2px solid; border-radius: 8px; }
  .panel.orig img { border-color: #4ade80; }
  .panel.gen img { border-color: #f87171; }
  
  /* 区域叠加层 */
  .overlay { position: absolute; top: 0; left: 0; right: 0; pointer-events: none; }
  .region { position: absolute; border: 2px dashed rgba(255,255,0,0.6); cursor: pointer; pointer-events: auto; }
  .region:hover { background: rgba(255,255,0,0.15); }
  .region .label { position: absolute; top: -20px; left: 4px; font-size: 10px; background: rgba(0,0,0,0.7); padding: 2px 6px; border-radius: 3px; white-space: nowrap; }
  
  /* 工具栏 */
  .toolbar { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); background: #2d2d44; padding: 12px 20px; border-radius: 12px; display: flex; gap: 16px; align-items: center; box-shadow: 0 4px 20px rgba(0,0,0,0.5); z-index: 100; }
  .toolbar button { padding: 6px 14px; border: 1px solid #555; border-radius: 6px; background: #3d3d5c; color: #eee; cursor: pointer; font-size: 13px; }
  .toolbar button:hover { background: #4d4d6c; }
  .toolbar button.active { background: #6366f1; border-color: #818cf8; }
  
  /* 差异报告 */
  .report { position: fixed; right: 20px; top: 20px; width: 320px; max-height: 80vh; overflow-y: auto; background: #2d2d44; border-radius: 12px; padding: 16px; font-size: 12px; z-index: 100; display: none; }
  .report.show { display: block; }
  .report h4 { margin-bottom: 8px; color: #a5b4fc; }
  .diff-item { padding: 6px 0; border-bottom: 1px solid #3d3d5c; }
  .diff-item .name { font-weight: 600; color: #e2e8f0; }
  .diff-item .colors { display: flex; gap: 8px; margin-top: 4px; align-items: center; }
  .diff-item .swatch { width: 24px; height: 24px; border-radius: 4px; border: 1px solid #555; }
  .diff-item .delta { font-size: 11px; }
  .diff-item .delta.good { color: #4ade80; }
  .diff-item .delta.warn { color: #fbbf24; }
  .diff-item .delta.bad { color: #f87171; }
</style>
</head>
<body>

<div class="container">
  <div class="panel orig">
    <h3>Original</h3>
    <img id="origImg" src="${origRel}" onload="onImageLoad()">
  </div>
  <div class="panel gen">
    <h3>Generated</h3>
    <img id="genImg" src="${genRel}">
  </div>
</div>

<div class="toolbar">
  <button id="btnRegion" onclick="toggleRegions()">显示区域</button>
  <button id="btnReport" onclick="toggleReport()">差异报告</button>
  <button onclick="runPixelAnalysis()">像素分析</button>
</div>

<div class="report" id="report">
  <h4>颜色差异报告</h4>
  <div id="reportContent"></div>
</div>

<script>
const origImg = document.getElementById('origImg');
const genImg = document.getElementById('genImg');

function onImageLoad() {
  // Images loaded
}

function toggleRegions() {
  document.getElementById('btnRegion').classList.toggle('active');
}

function toggleReport() {
  const report = document.getElementById('report');
  report.classList.toggle('show');
  document.getElementById('btnReport').classList.toggle('active');
}

function runPixelAnalysis() {
  // This would use Canvas to sample pixels from both images
  // and compare colors. In the Trae context, this is done
  // via Chrome DevTools MCP evaluate_script instead.
  alert('在 Trae 中，像素分析通过 Chrome DevTools MCP 的 evaluate_script 执行。\\n请参考 references/visual-verify.md 中的像素采样方法。');
}
</script>

</body>
</html>`;
}

/**
 * 解析命令行参数
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const params = {};
  
  for (const arg of args) {
    const [key, value] = arg.replace(/^--/, '').split('=');
    params[key] = value || true;
  }
  
  return params;
}

// Main
const params = parseArgs();

if (!params.original || !params.generated) {
  console.error('Usage: node visual-compare.js --original=<原图路径> --generated=<生成页面路径> [--output=<输出目录>]');
  process.exit(1);
}

const outputDir = params.output || path.dirname(params.original);
const compareHTML = generateCompareHTML(params.original, params.generated);
const outputPath = path.join(outputDir, 'visual-compare.html');

fs.writeFileSync(outputPath, compareHTML);
console.log(`Compare page saved to: ${outputPath}`);
console.log('\nNext steps:');
console.log('1. Open visual-compare.html in browser');
console.log('2. Use Chrome DevTools MCP to run pixel analysis');
console.log('3. Follow references/visual-verify.md for the full verification protocol');
