import { AnalysisResult, OptimizationResult } from "../tools/types.js";

export function formatOptimizationResult(result: OptimizationResult): string {
  return `# OPTIMALIZÁLT PROMPT

${result.optimized_prompt}

---

## 📝 Elvégzett változtatások

${result.changes_made.map((change, i) => `${i + 1}. ${change}`).join("\n")}

---

## 💡 Indoklás

${result.improvement_rationale.map((rationale, i) => `${i + 1}. ${rationale}`).join("\n")}

---

## 🚀 További fejlesztési lehetőségek

${result.suggestions_for_further_improvement.map((suggestion, i) => `${i + 1}. ${suggestion}`).join("\n")}

---

**Becsült minőségjavulás:** ${result.estimated_quality_improvement}%
`;
}

export function formatAnalysisResult(result: AnalysisResult): string {
  const gradeEmoji = {
    A: "🏆",
    B: "✅",
    C: "⚠️",
    D: "❌",
    F: "🚫"
  };

  return `# PROMPT ELEMZÉS

## 📊 Pontszámok

| Dimenzió | Pontszám |
|----------|----------|
| Világosság | ${result.scores.clarity}/10 |
| Kontextus | ${result.scores.context}/10 |
| Struktúra | ${result.scores.structure}/10 |
| Specifikusság | ${result.scores.specificity}/10 |
| Hatékonyság | ${result.scores.effectiveness}/10 |

**Összesített pontszám:** ${result.scores.overall.toFixed(1)}/10
**Osztályzat:** ${gradeEmoji[result.scores.grade]} ${result.scores.grade}

---

## ✅ Erősségek

${result.strengths.map((strength, i) => `${i + 1}. ${strength}`).join("\n")}

---

## ⚠️ Gyengeségek

${result.weaknesses.map((weakness, i) => `${i + 1}. ${weakness}`).join("\n")}

---

## 💡 Javítási javaslatok

${result.suggestions.map((suggestion, i) => `${i + 1}. ${suggestion}`).join("\n")}

---

## 📝 Összegzés

${result.summary}
`;
}
