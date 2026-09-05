// Export evaluation state as JSON (roundtrips via scoring.parseImport) or Markdown (human-readable).

import { LAYERS, RUBRIC_VERSION, DUE_DILIGENCE, CHECKLIST_STATUSES, scenarioById } from "./data/rubric.js";
import {
  layerScore, totalScore, effectiveScore, effectiveMax, fmt, questionMultiplier,
  isUnknown, isAnswered, vendorQuestions,
} from "./scoring.js";

export function buildExportPayload({ toolName, answers, notes, scenarioId, weighting, checklist }) {
  return {
    rubric: "airubric",
    rubricVersion: RUBRIC_VERSION,
    exportedAt: new Date().toISOString(),
    toolName: toolName || "",
    scenarioId: scenarioId || null,
    multipliers: weighting?.multipliers || null,
    answers: { ...answers },
    notes: { ...notes },
    checklist: { ...(checklist || {}) },
  };
}

export function downloadJSON(payload, filename) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  triggerDownload(blob, filename);
}

/** Markdown for just the vendor-question list (used by the copy button). */
export function buildVendorQuestionsMarkdown({ toolName, answers, checklist }) {
  const qs = vendorQuestions(answers, checklist);
  const lines = [`# Questions to ask the vendor${toolName ? `: ${toolName}` : ""}`, ""];
  if (qs.length === 0) { lines.push("_No open questions._"); return lines.join("\n"); }
  let lastLayer = null;
  for (const q of qs) {
    if (q.layer !== lastLayer) { lines.push(`## ${q.layerIcon} ${q.layer}`); lines.push(""); lastLayer = q.layer; }
    lines.push(`- ${q.ask}`);
    lines.push(`  - _Prompted by: ${q.text} (${reasonLabel(q.reason)})_`);
  }
  return lines.join("\n");
}

function reasonLabel(reason) {
  return reason === "unknown" ? "not sure yet" : reason === "low" ? "scored low" : "flagged in due diligence";
}

export function buildMarkdown({ toolName, answers, notes, scenarioId, weighting, checklist }) {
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
  if (total.open > 0) lines.push(`_${total.open} question${total.open === 1 ? "" : "s"} marked "not sure yet" and excluded from the score._`);
  lines.push("");
  for (const layer of LAYERS) {
    const ls = layerScore(layer.id, answers, weighting);
    const lpct = ls.max > 0 ? (ls.score / ls.max) * 100 : 0;
    lines.push(`### ${layer.icon} ${layer.label} — ${fmt(ls.score)} / ${fmt(ls.max)} (${fmt(lpct)}%)`);
    lines.push("");
    for (const q of layer.questions) {
      const optIdx = answers[q.id];
      const mult = questionMultiplier(q.id, layer.id, weighting);
      const maxPts = effectiveMax(q, layer.id, weighting);
      const multTag = mult > 1 ? ` _(×${fmt(mult)})_` : "";
      lines.push(`- **${q.text}**${multTag}`);
      if (isUnknown(optIdx)) {
        lines.push(`  - Answer: _not sure yet_ — excluded from score`);
      } else if (isAnswered(optIdx)) {
        const pts = effectiveScore(q, layer.id, optIdx, weighting);
        lines.push(`  - Answer: ${q.options[optIdx]} — ${fmt(pts)} / ${fmt(maxPts)}`);
      } else {
        lines.push(`  - Answer: _unanswered_ — 0 / ${fmt(maxPts)}`);
      }
      if (notes && notes[q.id]) {
        const noteLines = String(notes[q.id]).split(/\r?\n/).map((l) => `    > ${l}`).join("\n");
        lines.push(`  - Notes:`);
        lines.push(noteLines);
      }
    }
    lines.push("");
  }

  // Due-diligence checklist (unscored)
  const touched = DUE_DILIGENCE.filter((d) => checklist?.[d.id]?.status || checklist?.[d.id]?.note);
  lines.push(`## Due diligence checklist (unscored)`);
  lines.push("");
  if (touched.length === 0) {
    lines.push("_Not yet reviewed._");
  } else {
    for (const d of DUE_DILIGENCE) {
      const c = checklist?.[d.id] || {};
      const status = CHECKLIST_STATUSES.find((s) => s.id === c.status)?.label || "not reviewed";
      lines.push(`- ${d.icon} **${d.label}** — ${status}`);
      if (c.note) {
        const noteLines = String(c.note).split(/\r?\n/).map((l) => `    > ${l}`).join("\n");
        lines.push(noteLines);
      }
    }
  }
  lines.push("");

  // Vendor questions
  const vq = vendorQuestions(answers, checklist);
  lines.push(`## Questions to ask the vendor`);
  lines.push("");
  if (vq.length === 0) {
    lines.push("_No open questions._");
  } else {
    for (const q of vq) lines.push(`- [ ] ${q.ask} _(${q.layerIcon} ${q.layer}; ${reasonLabel(q.reason)})_`);
  }
  lines.push("");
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
