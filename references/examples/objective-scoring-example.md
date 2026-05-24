# 📊 客观评分输出示例 — visual-score-report.json 解读

> **版本**: v1.0
> **目的**: 替代已删除的 v2-verification-report.md（AI 自评示例）
> **核心原则**: 所有评分必须来自 `visual-score.js` 客观输出，禁止 AI 自评

---

## ⚠️ 禁止行为

| ❌ 禁止 | ✅ 正确 |
|---------|---------|
| AI 写"97.6% 优秀" | 运行 `visual-score.js` 获取客观分数 |
| AI 写"完美匹配" | 读取 `visual-score-report.json` 中的数据 |
| AI 自己打勾✅ | 用脚本检测 DOM 结构差异 |
| AI 写"视觉对比报告" | 用脚本输出 JSON 评分报告 |

**违规惩罚**: 自评自报 → 最终评分扣10分 (`SELF_GRADING` 惩罚)

---

## 如何运行客观评分

```bash
node scripts/visual-score.js --html=index.html --reference=references/analysis-reference.json --output=.
```

---

## 输出文件：visual-score-report.json

脚本运行后自动生成 `visual-score-report.json`，格式如下：

```json
{
  "timestamp": "2026-05-24T10:31:42.476Z",
  "totalScore": 90,
  "maxScore": 100,
  "percentage": 90,
  "gateStatus": "EXCELLENT",
  "uiType": "modal",
  "thresholds": {
    "excellent": 90,
    "pass": 80,
    "blocked": 60
  },
  "scores": {
    "layout": {
      "score": 12,
      "maxScore": 12,
      "details": [
        { "check": "并列布局存在", "status": "PASS", "points": "+5" },
        { "check": "定位元素 (2 sticky, 1 fixed)", "status": "PASS", "points": "+4" }
      ],
      "penalties": []
    },
    "viewport": {
      "score": 12,
      "maxScore": 12,
      "details": [
        { "check": "隐藏式滚动 (overflow-auto + scrollbar-hide)", "status": "PASS", "points": "+5" },
        { "check": "Spacing合理", "status": "PASS", "points": "+3" }
      ],
      "penalties": []
    },
    "proportion": {
      "score": 8,
      "maxScore": 8,
      "details": [
        { "check": "容器Padding合理 (3个容器)", "status": "PASS", "points": "+3" },
        { "check": "图标尺寸合理", "status": "PASS", "points": "+3" }
      ],
      "penalties": []
    },
    "balance": {
      "score": 8,
      "maxScore": 8,
      "details": [
        { "check": "宽度分配 (非均匀)", "status": "PASS", "points": "+5" },
        { "check": "Spacing基本一致", "status": "PASS", "points": "+2.5" }
      ],
      "penalties": []
    },
    "text": {
      "score": 25,
      "maxScore": 25,
      "details": [
        { "check": "文本匹配 (45精确 + 2模糊 / 47总计)", "status": "PASS", "points": "+24.6" }
      ],
      "penalties": []
    },
    "colorDetail": {
      "score": 14,
      "maxScore": 20,
      "details": [
        { "check": "颜色 teal-500", "status": "PASS", "points": "+1.1" },
        { "check": "圆角种类过多 (6种)", "status": "PARTIAL", "points": "+1" }
      ],
      "penalties": [
        { "check": "圆角种类过多", "penalty": "-1", "severity": "P1" }
      ]
    },
    "interaction": {
      "score": 11,
      "maxScore": 15,
      "details": [
        { "check": "事件处理 (5个)", "status": "PASS", "points": "+4" },
        { "check": "Hover状态", "status": "FAIL", "points": "+0" }
      ],
      "penalties": [
        { "check": "缺少Hover状态", "penalty": "-4", "severity": "P1" }
      ]
    }
  },
  "summary": {
    "p0Issues": 0,
    "p1Issues": 2,
    "totalPenalties": 2,
    "canDeliver": true,
    "requiresRepair": false
  }
}
```

---

## 如何解读评分报告

### 1. 看总分和门禁状态

| gateStatus | 分数范围 | 行动 |
|-----------|---------|------|
| 🏆 EXCELLENT | 90-100 | 可以交付 |
| ✅ PASS | 80-89 | 可以交付，但检查P1 |
| ⚠️ CONDITIONAL | 60-79 | 需修复后重新评分 |
| 🚫 BLOCKED | 0-59 | 必须修复P0问题 |

### 2. 看P0/P1问题

- **P0 问题**：必须修复才能交付（如：缺少视口约束、文本缺失、布局错误）
- **P1 问题**：应该修复但不阻断交付（如：缺少Hover状态、圆角种类过多）

### 3. 看各维度得分率

- 100% → 该维度完美
- 80-99% → 有轻微问题，检查 penalties
- <80% → 有明显问题，必须修复

### 4. 修复后重新评分

```bash
# 修复后重新运行
node scripts/visual-score.js --html=index.html --reference=references/analysis-reference.json --output=.
```

对比新旧 `totalScore`，确认分数提升。

---

## AI 在 Stage 3 的正确行为

1. 运行 `visual-score.js` → 生成 `visual-score-report.json`
2. 读取 JSON 报告中的 `totalScore`、`gateStatus`、`summary.p0Issues`
3. 将关键数据**原样引用**到对话中（如："客观评分: 94/100, EXCELLENT"）
4. **禁止**自行编写"区域对比报告"或"视觉匹配度百分比"
5. 如需补充观察，标注为"AI辅助观察（非评分依据）"

---

> 💡 **核心原则**: 评分来自脚本，解读来自 AI。AI 可以解读客观数据，但绝不能替代客观数据。
