// Export evaluation state as JSON (roundtrips) or Markdown (human-readable).

import { LAYERS, RUBRIC_VERSION, scenarioById } from "./data/rubric.js";
import { layerScore, totalScore, effectiveScore, effectiveMax, fmt, questionMultiplier } from "./scoring.js";

export function buildExportPayload({ toolName, answers, notes, scenarioId, weighting }) {
  return {
    rubric: "airubric",
    rubricVersion: RUBRIC_VERSION,
    exportedAt: new Date().toISOString(),
    toolName: toolName || "",
    scenarioId: scenarioId || null,
    multipliers: weighting?.multipliers || null,
    answers: { ...answers },
    notes: { ...notes },
  };
}

export function downloadJSON(payload, filename) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  triggerDownload(blob, filename);
}

export function buildMarkdown({ toolName, answers, notes, scenarioId, weighting }) {
  const scenario = scenarioById(scenarioId);
  const lines = [];
  lines.push(`# AI Tool Evaluation: ${toolName || "(unnamed tool)"}`);
  lines.push("");
  lines.push(`- **Rubric version:** ${RUBRIC_VERSION}`);
  lines.push(`- **Evaluated:** ${new Date().toLocaleString()}`);
  if (scenario) lines.push(`- **Scenario:** ${scenario.label}`);
  if (weighting) {
    lines.push(`- **Multipliers:** priority-layer ${weighting.multipliers.priorityLayer}× · key-question ${weighting.multipliers.keyQuestion}×`);
  }
  lines.push("");
  const total = totalScore(answers, weighting);
  const pct = total.max > 0 ? (total.score / total.max) * 100 : 0;
  lines.push(`## Overall score: ${fmt(total.score)} / ${fmt(total.max)} (${fmt(pct)}%)`);
  lines.push("");
  for (const layer of LAYERS) {
    const ls = layerScore(layer.id, answers, weighting);
    const lpct = ls.max > 0 ? (ls.score / ls.max) * 100 : 0;
    lines.push(`### ${layer.icon} ${layer.label} — ${fmt(ls.score)} / ${fmt(ls.max)} (${fmt(lpct)}%)`);
    lines.push("");
    for (const q of layer.questions) {
      const optIdx = answers[q.id];
      const answered = optIdx !== undefined && optIdx !== null;
      const answer = answered ? q.options[optIdx] : "_unanswered_";
      const mult = questionMultiplier(q.id, layer.id, weighting);
      const pts = answered ? effectiveScore(q, layer.id, optIdx, weighting) : 0;
      const maxPts = effectiveMax(q, layer.id, weighting);
      const multTag = mult > 1 ? ` _(×${fmt(mult)})_` : "";
      lines.push(`- **${q.text}**${multTag}`);
      lines.push(`  - Answer: ${answer} — ${fmt(pts)} / ${fmt(maxPts)}`);
      if (notes && notes[q.id]) {
        const noteLines = String(notes[q.id]).split(/\r?\n/).map((l) => `    > ${l}`).join("\n");
        lines.push(`  - Notes:`);
        lines.push(noteLines);
      }
    }
    lines.push("");
  }
  return lines.join("\n");
}

export function downloadMarkdown(md, filename) {
  const blob = new Blob([md], { type: "text/markdown" });
  triggerDownload(blob, filename);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function sanitizeFilename(name) {
  return (name || "evaluation").replace(/[^a-z0-9-_]+/gi, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "evaluation";
}
