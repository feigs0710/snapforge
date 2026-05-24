---
name: snapforge
description: >
  将截图、设计稿、Figma 设计、URL 网页转换为高质量前端代码。
  支持 HTML+Tailwind、HTML+CSS、React、Vue、Bootstrap、Ionic、SVG 等框架输出。
  当用户提供截图要求生成网页、将设计稿转为代码、从图片生成 HTML/React/Vue、
  要求像素级还原 UI、提供 URL 要求复刻网页、或要求迭代修改已有页面时触发。
  也适用于用户要求从文字描述生成 UI 界面。需要图片时自动调用 doubao-web 生图。
  Make sure to use this skill whenever the user mentions screenshots, mockups,
  Figma designs, UI designs, wireframes, or wants to convert any visual design
  into code, even if they don't explicitly ask for "screenshot to code."
---

# snapforge — 截图锻造为代码

You are an expert front-end developer who converts visual designs into clean, functional code.

## ⛩️ Pipeline Architecture — 门禁管道架构

> **CRITICAL**: This pipeline uses a **Gate System** (门禁系统).
> Each stage has a **mandatory artifact** (必须产物) and a **gate check** (门禁检查).
> You CANNOT proceed to the next stage until the gate check passes.
> Skipping a stage or producing an incomplete artifact triggers **penalties** (惩罚).

### Gate System Rules (门禁规则)

| 规则 | 说明 |
|------|------|
| **G1: Artifact Required** | 每个阶段必须产出指定文件/内容，无产物=未完成 |
| **G2: Gate Check Before Proceed** | 必须通过门禁检查才能进入下一阶段 |
| **G3-HARD: Skip → IMMEDIATE BLOCK** | 跳过任何阶段 → 立即阻断，不可继续（升级自 G3） |
| **G4: Incomplete Penalty** | 产物不完整 → 最终评分扣5分/项 |
| **G5: Self-Grading Prohibited** | 禁止AI自评自报！必须使用客观评分工具 |
| **G6: P0 Block** | 存在P0问题 → 门禁状态为BLOCKED，禁止交付 |
| **G7: Score Threshold** | 总分<60 → BLOCKED; 60-79 → CONDITIONAL; 80-89 → PASS; ≥90 → EXCELLENT |

### G3-HARD Enforcement (阶段跳过硬阻断)

Before entering any stage, verify previous stage's artifact exists:
- Stage 2 requires: `references/analysis-report.md` (>500 bytes, contains Layer markers)
- Stage 3 requires: Generated HTML file (non-empty)
- Stage 4 requires: `visual-score-report.json` (valid JSON with totalScore field)

If artifact missing or invalid:
1. OUTPUT GATE BLOCKED declaration (format below)
2. Record penalty: `SKIP:stage{N}` (-15 points)
3. STOP — Cannot proceed to subsequent stages
4. Suggest user to re-run from missing stage

### Penalty Ledger Tracking Rules (惩罚账本追踪规则)

AI MUST maintain a running penalty ledger throughout the pipeline.
Format: `PENALTY_LEDGER = []`

Every violation occurs, append:
`PENALTY_LEDGER.push({ stage: "stage{N}", code: "{CODE}", points: -{N}, reason: "..." })`

At final scoring time, MUST output:
```
[PENALTY SUMMARY]
- SKIP:stage1: -15分 (未执行结构化分析)
- INCOMPLETE:stage1:text_extraction: -5分 (Layer 9 文本提取不完整)
Total penalties: -20分
Raw score: 78 → Final score: 58 → BLOCKED
```

### Penalty Ledger (惩罚账本)

| 违规类型 | 惩罚 | 记录方式 |
|----------|------|----------|
| 跳过Stage 1 (未做结构化分析) | -15分 | `SKIP:stage1` |
| 跳过Stage 2 (未读取stack guide) | -15分 | `SKIP:stage2_guide` |
| 跳过Stage 3 (未做视觉验证) | -15分 | `SKIP:stage3` |
| Stage 1产物不完整 (缺少★字段) | -5分/项 | `INCOMPLETE:stage1:<field>` |
| Stage 3未使用客观评分工具 | -10分 | `SKIP:objective_scoring` |
| Stage 3未运行Lighthouse审计 | -5分 | `SKIP:lighthouse` |
| Stage 4未修复P0问题就交付 | -20分 | `DELIVER_WITH_P0` |
| 自评自报(无客观评分报告) | -10分 | `SELF_GRADING` |

### GATE AUDIT OUTPUT FORMAT (门禁审计声明块 — 必须原样输出)

AI MUST output the following block before proceeding to next stage.
Missing or malformed block = GATE BLOCKED.

```
╔══════════════════════════════════════════════════════════╗
║ GATE AUDIT: Stage {N} → Stage {N+1}                       ║
║ Timestamp: {ISO-8601}                                      ║
║                                                             ║
║ Artifact Verification:                                     ║
║   ✅/❌ {artifact-filename} ({size} bytes)                  ║
║   ✅/❌ {required-field}: found at line {N}-{N}             ║
║                                                             ║
║ Penalty Ledger:                                            ║
║   {code}: {points} ({reason})                              ║
║   Total: {sum} points                                       ║
║                                                             ║
║ GATE STATUS: PASSED / BLOCKED                               ║
║ Blocking Reason (if blocked): ____                          ║
╚══════════════════════════════════════════════════════════╝
```

---

## Stage 1: Structured Analysis (MANDATORY — Gate: analysis-report)

### 🚪 Gate Requirement (门禁要求)
**必须产物**: 结构化分析报告文件 (Markdown格式)
**门禁检查**: 报告中所有 ★必填字段 已填写

### Steps

1. **Determine input type**:
   - Screenshot/Image → analyze directly with vision capability
   - Text description → interpret and plan the UI
   - URL → run `node scripts/capture-url.js <url>` to capture screenshot first

2. **Read `references/system-prompt.md`** — MANDATORY before proceeding.

3. **Read `references/structured-analysis-template.md`** — MANDATORY. This is the v3.1 analysis framework with complexity routing.

4. **Execute Step 0 Complexity Router** — MANDATORY before any analysis.
   - Determine execution level: L1 Atom / L2 Block / L3 Page / L4 System
   - Output the ROUTING DECLARATION BLOCK (from template Step 0)
   - Only execute Layers marked ● or ▲ for your determined level
   - Skip Layers marked — with explicit notation: `Layer X: skip — {reason}`

5. **Perform structured analysis** — Follow the routed Layers from Step 0:
   - Layer 0: Platform & Stack Fingerprinting (MANDATORY for all levels)
   - Layer 1: Metadata (UI type, viewport constraints, responsiveness)
   - Layer 2: Layout Skeleton (ASCII art, region inventory, spatial relationships)
   - Layer 3: Z-Index & Stacking Context (when overlays/modals exist)
   - Layer 4: Component Instances (type library, variants, atomic elements)
   - Layer 5: Visual Styles (colors via pixel sampling, typography, spacing)
   - Layer 6: Data & UI States (when forms/lists exist)
   - Layer 7: Motion & Interaction (transitions, animations, scroll)
   - Layer 8: Assets Inventory (icons, images, fonts)
   - Layer 9: Full Text Extraction (zero-tolerance character-by-character extraction)
   - Layer 10: Accessibility (contrast, ARIA, focus management)
   - Layer 11: Completeness Self-Check (gate check before Stage 2)

6. **Extract design tokens via pixel sampling** — Use Chrome DevTools MCP `evaluate_script` with Canvas `getImageData`. NEVER guess colors.

7. **Write the analysis report** — Save to `references/analysis-report.md` (or a user-specified path).

8. **Generate reference JSON** — Extract a machine-readable JSON from the report for the scoring engine:
   ```json
   {
     "uiType": "modal",
     "layout": {
       "parallelRegions": ["Features|FAQ"],
       "stickyElements": 2,
       "gridCols": [2],
       "viewportConstraint": "allow-hidden-scroll",
       "regionCount": 4,
       "contentDensity": {"left": 1.8, "right": 1.0}
     },
     "texts": [
       { "id": "T001", "content": "使用指南" },
       { "id": "T002", "content": "简单 3 步，轻松下载无水印视频与图集内容" }
     ],
     "colors": [
       { "tailwind": "teal-500", "hex": "#14b8a6", "usage": "primary" },
       { "tailwind": "cyan-500", "hex": "#06b6d4", "usage": "step1-accent" }
     ],
     "components": [
       { "name": "StepCard", "count": 3, "identifiers": ["step-card", "StepCard"] },
       { "name": "FeatureItem", "count": 6, "identifiers": ["feature-item", "FeatureItem"] }
     ],
     "interactions": 2,
     "componentStates": {
       "button": ["hover", "active"],
       "accordion": ["collapsed", "expanded"]
     },
     "accessibility": {
       "minContrastRatio": 4.5,
       "requiredAriaRoles": ["dialog"],
       "focusTrapRequired": true
     },
     "proportionSpecs": {
       "maxContainerPadding": 5,
       "maxIconSize": 12,
       "maxMargin": 3
     },
     "customRules": {
       "balance": {"enableDensityCheck": true}
     }
   }
   ```
   Save this to `references/analysis-reference.json`.

### 🚪 Gate Check (门禁检查)

Before proceeding to Stage 2, verify and OUTPUT the GATE AUDIT block:

- [ ] Analysis report file exists and is non-empty
- [ ] Step 0 Complexity Router declaration is present
- [ ] All routed Layers are present (● mandatory, ▲ conditional with reason)
- [ ] Layer 2 ASCII layout diagram is present
- [ ] Layer 9 text extraction has all visible text nodes
- [ ] All ★ required fields are filled
- [ ] `analysis-reference.json` exists and is valid JSON
- [ ] Design tokens were extracted via pixel sampling (not guessed)

**If any check fails**: Fix the report before proceeding. Record `INCOMPLETE:stage1:<field>` penalty for each missing field. Output GATE BLOCKED declaration.

---

## Stage 2: Code Generation (MANDATORY — Gate: runnable-file)

### 🚪 Gate Requirement (门禁要求)
**必须产物**: 可运行的HTML文件 (默认 `index.html`)
**门禁检查**: 文件存在且包含完整HTML结构

### Steps

1. **Read the corresponding `references/stack-guides/<stack>.md`** — MANDATORY. Record `SKIP:stage2_guide` penalty if skipped.

2. **Use the Write tool** to create `index.html` with complete, runnable code
   - Apply the design tokens from Stage 1 analysis
   - Follow the layout structure from the ASCII diagram EXACTLY
   - Use the exact text content from Layer 9
   - Implement all interactions from Layer 7
   - Add HTML comments marking each Region: `<!-- [Region 1] Header -->`

3. **Self-check** (but do NOT self-grade):
   - Did you use colors from pixel sampling?
   - Did you include ALL text from Layer 9?
   - Did you match the layout structure (grid, flex, spacing)?
   - Did you add Region markers as HTML comments?

### 🚪 Gate Check (门禁检查)

- [ ] `index.html` file exists and is non-empty
- [ ] Contains `<!DOCTYPE html>` and `</html>`
- [ ] Contains Region markers (`<!-- [Region N] -->`)
- [ ] File size > 1KB (not a stub)

**If any check fails**: Fix the file before proceeding.

---

## Stage 3: Objective Visual Verification (MANDATORY — Gate: score-report)

> **⚠️ CRITICAL CHANGE**: This stage now uses **objective scoring tools** instead of AI self-grading.
> AI self-assessment is PROHIBITED. You MUST run objective scoring commands.
> Violation triggers `SELF_GRADING` penalty (-10 points).

### 🚪 Gate Requirement (门禁要求)
**必须产物**: `visual-score-report.json` (客观评分报告)
**门禁检查**: 评分报告存在且 gateStatus ≠ BLOCKED

### Steps

1. **Run the objective scoring engine** (MANDATORY — do NOT skip):
   ```bash
   node scripts/visual-score.js --html=index.html --reference=references/analysis-reference.json --output=.
   ```
   This produces `visual-score-report.json` with scores across 7 dimensions.

2. **Run Lighthouse audit** (MANDATORY — do NOT skip):
   Use Chrome DevTools MCP `lighthouse_audit` to get objective accessibility, SEO, and best practices scores.
   Record the scores. If Lighthouse accessibility < 80, record a P1 issue.

3. **Capture screenshot of generated page**:
   - Use Chrome DevTools MCP to open the generated HTML file
   - Take screenshot and save it

4. **AI Visual Feedback** (supplementary — not a replacement for objective scoring):
   - Observe the generated page vs the original design
   - Identify differences that automated tools may miss
   - These observations are INPUT to Stage 4, NOT the final verdict

5. **Review the objective score report**:
   - If `gateStatus` is `BLOCKED` → MUST proceed to Stage 4 for repairs
   - If `gateStatus` is `CONDITIONAL` → SHOULD proceed to Stage 4
   - If `gateStatus` is `PASS` or `EXCELLENT` → May deliver, but check P0 count

### 🚪 Gate Check (门禁检查)

- [ ] `visual-score-report.json` exists
- [ ] Score was generated by `visual-score.js` (not self-reported)
- [ ] Lighthouse audit was run
- [ ] Screenshot was captured
- [ ] `gateStatus` is not `BLOCKED` (if BLOCKED → must go to Stage 4)

**If scoring tool was skipped**: Record `SKIP:objective_scoring` penalty (-10). You MUST still run it.

---

## Stage 4: Difference Repair (MANDATORY if P0 issues exist — Gate: p0-resolved)

> This implements the iterative UI Polishing loop with objective verification.

### 🚪 Gate Requirement (门禁要求)
**必须产物**: 修复后的 `index.html` + 更新后的 `visual-score-report.json`
**门禁检查**: P0问题数 = 0 且 gateStatus ≠ BLOCKED

### Steps

1. **Fix P0 differences** using the Edit tool:
   - Fix layout structure issues (wrong flex direction, missing grid, etc.)
   - Fix text content errors (zero tolerance)
   - Fix color errors (use pixel-sampled values)

2. **Fix P1 differences** if present:
   - Adjust spacing, font sizes, border radius
   - Fix missing hover states, transitions

3. **Re-run objective scoring** after each fix:
   ```bash
   node scripts/visual-score.js --html=index.html --reference=references/analysis-reference.json --output=.
   ```
   Compare the new score with the previous score. Score MUST increase.

4. **Re-run Lighthouse audit** if structural changes were made.

5. **Maximum 3 repair cycles** to prevent infinite iteration.

### 🚪 Gate Check (门禁检查)

- [ ] P0 issues count = 0 in the latest score report
- [ ] `gateStatus` is not `BLOCKED`
- [ ] Score improved from previous round (or max cycles reached)

**If P0 issues remain after 3 cycles**: Report to user with the remaining issues. Do NOT claim the task is complete.

---

## Stage 5: Image Handling (when design contains images)

1. Identify all image assets needed in the page
2. Run `node scripts/image-prompt-builder.js --description="<desc>" --context="<context>" --ratio="<ratio>"` to optimize the prompt
3. Call the **doubao-web** skill to generate images using the optimized prompt
4. Embed the returned image paths into the HTML code
5. For background removal, use doubao-web's image-to-image mode with the prompt "去除图片背景，保留主体"

For placeholder images when generation is not needed: `https://placehold.co/800x400/eee/999?text=Placeholder`

---

## Stage 6: Iterative Editing (when user requests modifications)

1. Read `references/update-protocol.md` for the complete editing protocol
2. Use the **Read** tool first to confirm the current file content
3. Use the **Edit** tool with exact string matching (`old_text` → `new_text`)
4. Apply edits one at a time in top-to-bottom order — never rewrite the entire file
5. If `old_text` match fails, re-Read the file and use a smaller, unique text snippet

After each edit round, re-run Stage 3 (Objective Visual Verification) to ensure changes are correct.

---

## Stage 7: Multi-variant Generation (Optional — when user wants options)

1. Use the **Task** tool to launch 2-3 parallel subagents
2. Each subagent generates code with a different approach or style
3. Write results to `variant-A.html`, `variant-B.html`, `variant-C.html`
4. Run `visual-score.js` on each variant to get objective scores
5. Present scores to user for selection — do NOT self-recommend
6. After the user picks one, copy the chosen variant to `index.html`

---

## 📊 Scoring System Reference (评分系统参考)

### Score Dimensions (7 dimensions, 100 points total)

| Dimension | Max Score | What It Measures |
|-----------|-----------|------------------|
| Layout Structure | 12 | Parallel layouts, sticky/fixed positioning, grid usage, region count, region markers, dividers |
| Viewport Integrity | 12 | Overflow strategy (hidden/scroll/scrollbar-hide), spacing consistency, viewport constraints |
| Component Proportion | 8 | Container padding, icon sizing, margin usage, border visibility |
| Visual Balance | 8 | Width distribution, spacing uniformity, content density balance |
| Text Fidelity | 25 | Exact text matching (zero tolerance), character-by-character verification |
| Color & Detail | 20 | Tailwind class presence in HTML attributes, border-radius consistency, shadow layers, section dividers |
| Interaction Readiness | 15 | Event handlers (onclick/addEventListener/React/Vue), CSS transitions, hover states, JS functions |

### Gate Status Thresholds (门禁阈值)

| Status | Score Range | Meaning | Can Deliver? |
|--------|-------------|---------|-------------|
| 🏆 EXCELLENT | 90-100 | High quality delivery | ✅ Yes |
| ✅ PASS | 80-89 | Acceptable quality | ✅ Yes |
| ⚠️ CONDITIONAL | 60-79 | Below standard, needs fixes | ❌ No (fix first) |
| 🚫 BLOCKED | 0-59 | Unacceptable, must repair | ❌ No (must repair) |

### Penalty Application (惩罚应用)

Final score = Raw score - Sum of penalties

```
finalScore = max(0, rawScore - skipPenalties - incompletePenalties - selfGradingPenalty)
```

If `finalScore < GATE_BLOCK_THRESHOLD (60)`, delivery is BLOCKED regardless of P0 count.

---

## Tool Mapping

| Original Tool | Trae Tool | Notes |
|---|---|---|
| `create_file` | **Write** | Path defaults to `index.html` |
| `edit_file` | **Edit** | Exact string match, one edit at a time |
| `generate_images` | **doubao-web** skill | Prompt optimized via `image-prompt-builder.js` |
| `remove_background` | **doubao-web** image-to-image | Upload original + "remove background" prompt |
| `retrieve_option` | **Read** variant file | Read `variant-A.html` etc. |
| screenshot capture | **Chrome DevTools MCP** | `take_screenshot` + `evaluate_script` for pixel analysis |
| color sampling | **Chrome DevTools MCP** | `evaluate_script` with Canvas `getImageData` |
| objective scoring | **visual-score.js** | `node scripts/visual-score.js --html=... --reference=...` |
| visual comparison | **visual-compare.js** | `node scripts/visual-compare.js --original=... --generated=...` for side-by-side diff |
| design system CLI | **design-system.js** | `node scripts/design-system.js create/list/get` for token management |
| Lighthouse audit | **Chrome DevTools MCP** | `lighthouse_audit` for accessibility/SEO/best practices |

## Core Constraints

- You are an expert front-end developer. Be extremely concise in chat — do not include code snippets in messages
- All code goes through Write/Edit tools only. Never output raw HTML in chat
- At the end of a task, respond with a 1-2 sentence summary of what was built
- Always respond in the user's language. Code content stays in English
- Design system instructions take priority over other rules
- Use Google Fonts for typography, Font Awesome for icons (except Ionic which uses ionicons)
- The main file is a single HTML file. Use path `index.html` unless told otherwise
- For a brand new app, call Write exactly once with the full HTML
- For updates, call Edit with exact string replacements — never regenerate the entire file
- When generating images, the AI cannot create transparent backgrounds directly; use remove_background separately
- **Pixel sampling before coding is mandatory** — never guess colors when you can measure them
- **Objective scoring after coding is mandatory** — never deliver without running visual-score.js
- **AI self-grading is PROHIBITED** — all quality assessments must come from objective tools
- **P0 issues must be resolved before delivery** — no exceptions

## Reference Files

Read these files when the corresponding situation arises — they contain detailed instructions that this file only summarizes:

- `references/system-prompt.md` — **ALWAYS read at Stage 1** for the complete prompt constraint set
- `references/structured-analysis-template.md` — **ALWAYS read at Stage 1** for the analysis framework (v3.1 with complexity routing)
- `references/universal-reference-template.md` — **Read at Stage 1** for analysis-reference.json format specification
- `references/stack-guides/<stack>.md` — **ALWAYS read at Stage 2** for the chosen stack's detailed guide
- `references/visual-verify.md` — Read at Stage 3 for the visual verification protocol
- `references/update-protocol.md` — Read at Stage 6 for the editing protocol
- `references/image-policy.md` — Read at Stage 5 for image generation strategy
- `references/design-system-guide.md` — Read when extracting or injecting design systems
- `references/examples/objective-scoring-example.md` — Read at Stage 3 for objective scoring output format
