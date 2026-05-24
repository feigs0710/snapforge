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

## Pipeline (7 Stages — ALL stages are MANDATORY)

> **Critical**: You MUST execute every stage in order. Do NOT skip any stage.
> Each stage has explicit verification criteria. Only proceed after criteria are met.

---

### Stage 1: Input Analysis (MANDATORY — do not skip)

Identify the input type and prepare for code generation:

1. **Determine input type**:
   - Screenshot/Image → analyze directly with vision capability
   - Text description → interpret and plan the UI
   - URL → run `node scripts/capture-url.js <url>` to capture screenshot first

2. **Read `references/system-prompt.md`** — This is MANDATORY before proceeding. The file contains the complete constraint set that governs all code generation.

3. **Extract design tokens** — For screenshot/image inputs, you MUST perform color extraction:
   - Use Chrome DevTools MCP `evaluate_script` to load the original image into a Canvas
   - Sample pixel colors from key areas: backgrounds, primary colors, accent colors, text colors
   - Record exact RGB values and match them to the closest Tailwind color classes
   - This step is critical because LLM color perception is imprecise — pixel sampling provides ground truth
   - **Output the Design Token Schema** (mandatory format):

```json
{
  "colors": {
    "background": { "rgb": "rgb(R,G,B)", "tailwind": "gray-50" },
    "card1_bg": { "rgb": "rgb(R,G,B)", "tailwind": "teal-50/80" },
    "card2_bg": { "rgb": "rgb(R,G,B)", "tailwind": "indigo-50/80" },
    "primary_button": { "rgb": "rgb(R,G,B)", "tailwind": "teal-600" },
    "step1_number": { "rgb": "rgb(R,G,B)", "tailwind": "cyan-500" },
    "heading_text": { "rgb": "rgb(R,G,B)", "tailwind": "gray-900" },
    "body_text": { "rgb": "rgb(R,G,B)", "tailwind": "gray-600" }
  },
  "typography": {
    "title": { "size": "24px", "weight": "bold", "tailwind": "text-2xl font-bold" },
    "subtitle": { "size": "14px", "weight": "normal", "tailwind": "text-sm" }
  },
  "spacing": {
    "card_padding": "20px",
    "section_gap": "32px",
    "card_gap": "12px"
  }
}
```

4. **Identify component structure** — Before coding, analyze the screenshot's component hierarchy:
   - What are the major sections/regions? (header, cards, features, FAQ, footer)
   - What components repeat? (cards, list items, buttons)
   - What is the layout strategy? (grid columns, flex rows, stack)
   - Output a brief component tree:
     ```
     Modal
     ├── Header (icon + title + subtitle + close)
     ├── StepCards (3 cards in flex row with arrows)
     │   └── StepCard (number + title + desc + tags)
     ├── FeatureGrid (2x3 grid)
     │   └── FeatureItem (icon + title + desc)
     ├── FAQSection (stack of collapsible items)
     └── Footer (secondary button + primary button)
     ```

5. **Determine target stack** (default: `html_tailwind`, user can specify)
   - Available: `html_tailwind`, `html_css`, `react_tailwind`, `vue_tailwind`, `bootstrap`, `ionic_tailwind`, `svg`

**Verification**: Design tokens extracted? System prompt read? Stack determined? → Proceed to Stage 2.

---

### Stage 2: Code Generation (MANDATORY — do not skip)

1. **Read the corresponding `references/stack-guides/<stack>.md`** — This is MANDATORY. Do not generate code without reading the stack guide first.

2. **Use the Write tool** to create `index.html` with complete, runnable code
   - Apply the design tokens extracted in Stage 1 — use the exact Tailwind color classes matched from pixel sampling
   - Follow pixel-perfect restoration principles — colors, spacing, fonts, layout must match the design
   - Output complete runnable HTML. Do NOT wrap code in markdown fences. Do NOT output code in chat.
   - For multiple design options, use the Task tool to launch parallel subagents (see Stage 7)

3. **Self-check before proceeding**:
   - Did you use the colors from pixel sampling, not guessed colors?
   - Did you include all text content from the original image?
   - Did you match the layout structure (grid, flex, spacing)?

**Verification**: File written? Colors match sampled values? Text matches original? → Proceed to Stage 3.

---

### Stage 3: Visual Verification (MANDATORY — do not skip)

> This stage implements the **UI Polishing** mechanism from UI2Code_N:
> C^(t+1) = F(I, C^(t), R^(t)) — let AI "observe" its rendered output vs the original and self-correct.
> Key insight from RVPO research: CLIP global similarity doesn't work for UI comparison.
> Must use **region-by-region pairwise comparison** instead.

1. **Capture screenshot of generated page**:
   - Use Chrome DevTools MCP to open the generated HTML file
   - Adjust viewport to match original image proportions
   - Take screenshot and save it

2. **Perform pixel-level comparison**:
   - Read `references/visual-verify.md` for the complete verification protocol
   - Use Chrome DevTools MCP `evaluate_script` on the original image page to sample pixel colors
   - Compare sampled colors with the generated page's computed styles
   - Divide the page into sub-regions (header, cards, features, FAQ, footer) and compare each

3. **AI Visual Feedback** (UI Polishing core — MANDATORY):
   - Save both the original screenshot and the generated page screenshot
   - Create a side-by-side comparison page (run `node scripts/visual-compare.js`)
   - Use AI's vision capability to observe the comparison and identify differences that pixel sampling misses
   - This catches: layout proportion issues, visual hierarchy problems, missing decorative elements, interaction state differences

4. **Output standardized difference report** (mandatory JSON format):
   ```json
   {
     "regions": [
       { "name": "header", "status": "match|partial_mismatch|mismatch", "differences": [...] }
     ],
     "summary": { "P0_count": 0, "P1_count": 0, "P2_count": 0, "needs_repair": false }
   }
   ```

5. **Classify differences**:
   - P0 (must fix): Color differences > ΔE 15, wrong color families, text errors
   - P1 (should fix): Spacing/font-size deviations, missing elements
   - P2 (nice to fix): Shadow/animation differences, minor decorative elements

**Verification**: All P0 differences identified? Comparison complete? → Proceed to Stage 4.

---

### Stage 4: Difference Repair (MANDATORY if P0 differences exist)

> This implements the iterative UI Polishing loop: fix → re-render → compare → fix again.
> Maximum 3 cycles to prevent infinite iteration.

1. **Fix P0 differences first** using the Edit tool:
   - Replace incorrect color classes with the correct ones from pixel sampling
   - Fix text content errors (zero tolerance for text differences)
   - Fix layout structure issues

2. **Fix P1 differences** if time permits:
   - Adjust spacing, font sizes, border radius

3. **Re-verify after each fix** (UI Polishing loop):
   - Take a new screenshot of the fixed page
   - Re-run pixel comparison on fixed areas
   - Use AI visual feedback to confirm the fix worked
   - Update the difference report
   - If P0 differences remain, repeat from step 1 (max 3 cycles total)

4. **Edit verification** (inspired by screenshot-to-code's edit_file):
   - After each Edit, use Read to confirm the change was applied correctly
   - If old_text match fails, re-Read the file and use a smaller unique snippet
   - Never rewrite the entire file for a small fix

**Verification**: All P0 differences resolved? No text errors? → Proceed to Stage 5.

---

### Stage 5: Image Handling (when design contains images)

1. Identify all image assets needed in the page
2. Run `node scripts/image-prompt-builder.js --description="<desc>" --context="<context>" --ratio="<ratio>"` to optimize the prompt
3. Call an available AI image generation skill (e.g. doubao-web, DALL-E, Stable Diffusion) to generate images using the optimized prompt. If no image generation skill is available, use placeholder images instead.
4. Embed the returned image paths into the HTML code
5. For background removal, use the image skill's image-to-image mode with the prompt "remove background, keep the subject"

For placeholder images when generation is not available: `https://placehold.co/800x400/eee/999?text=Placeholder`

---

### Stage 6: Iterative Editing (when user requests modifications)

1. Read `references/update-protocol.md` for the complete editing protocol
2. Use the **Read** tool first to confirm the current file content
3. Use the **Edit** tool with exact string matching (`old_text` → `new_text`)
4. Apply edits one at a time in top-to-bottom order — never rewrite the entire file
5. If `old_text` match fails, re-Read the file and use a smaller, unique text snippet

After each edit round, re-run Stage 3 (Visual Verification) to ensure changes are correct.

---

### Stage 7: Multi-variant Generation (Optional — when user wants options)

1. Use the **Task** tool to launch 2-3 parallel subagents
2. Each subagent generates code with a different approach or style
3. Write results to `variant-A.html`, `variant-B.html`, `variant-C.html`
4. After the user picks one, copy the chosen variant to `index.html`

---

## Tool Mapping

| Function | Tool | Notes |
|---|---|---|
| create file | **Write** / `create_file` | Path defaults to `index.html` |
| edit file | **Edit** / `edit_file` | Exact string match, one edit at a time |
| generate images | **AI image skill** (optional) | doubao-web / DALL-E / etc. Prompt optimized via `image-prompt-builder.js` |
| remove background | **AI image skill** (optional) | image-to-image mode with "remove background" prompt |
| retrieve option | **Read** variant file | Read `variant-A.html` etc. |
| screenshot capture | **Chrome DevTools MCP** | `take_screenshot` + `evaluate_script` for pixel analysis |
| color sampling | **Chrome DevTools MCP** | `evaluate_script` with Canvas `getImageData` |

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
- **Visual verification after coding is mandatory** — never deliver without comparing to the original

## Reference Files

Read these files when the corresponding situation arises — they contain detailed instructions that this file only summarizes:

- `references/system-prompt.md` — **ALWAYS read at Stage 1** for the complete prompt constraint set
- `references/stack-guides/<stack>.md` — **ALWAYS read at Stage 2** for the chosen stack's detailed guide
- `references/visual-verify.md` — **ALWAYS read at Stage 3** for the visual verification protocol
- `references/update-protocol.md` — Read at Stage 6 for the editing protocol
- `references/image-policy.md` — Read at Stage 5 for image generation strategy
- `references/design-system-guide.md` — Read when extracting or injecting design systems
