// Scoring helpers. Pure functions — no React, no DOM. Easy to test and reason about.

import { LAYERS, DEFAULT_MULTIPLIERS, DUE_DILIGENCE, scenarioById, findQuestion } from "./data/rubric.js";

/**
 * Sentinel stored in `answers[qId]` when the evaluator picks "Not sure yet".
 * An unknown question is excluded from both score and max (it neither helps nor
 * hurts), is counted as "open", and is surfaced in the vendor-question list.
 */
export const UNKNOWN = "unknown";
export const isUnknown = (v) => v === UNKNOWN;
export const isAnswered = (v) => v !== undefined && v !== null && !isUnknown(v);

/**
 * Build the effective weight config for a scenario.
 * Returns { priorityLayers: Set, keyQuestions: Set, multipliers, uniformPriority }.
 * When scenarioId is null/"none", everything has 1× multiplier (flat rubric).
 * Custom overrides (optional) let users tune multipliers on top of a scenario.
 * `uniformPriority` is true when every layer is a priority layer — the multiplier
 * then applies evenly and cancels out, so the UI should not advertise it.
 */
export function resolveWeighting(scenarioId, custom) {
  const scenario = scenarioById(scenarioId);
  const priorityLayers = new Set(scenario ? scenario.priorities : []);
  const keyQuestions = new Set(scenario ? scenario.keyQuestions : []);
  const c = custom || {};
  const multipliers = {
    priorityLayer: c.priorityLayer ?? DEFAULT_MULTIPLIERS.priorityLayer,
    keyQuestion: c.keyQuestion ?? DEFAULT_MULTIPLIERS.keyQuestion,
  };
  const uniformPriority = priorityLayers.size > 0 && LAYERS.every((l) => priorityLayers.has(l.id));
  return { scenarioId: scenario?.id ?? null, priorityLayers, keyQuestions, multipliers, uniformPriority };
}

/** Multiplier applied to a specific question given a weighting config. */
export function questionMultiplier(questionId, layerId, weighting) {
  if (!weighting) return 1;
  let m = 1;
  if (weighting.priorityLayers.has(layerId)) m *= weighting.multipliers.priorityLayer;
  if (weighting.keyQuestions.has(questionId)) m *= weighting.multipliers.keyQuestion;
  return m;
}

/** Effective max points for a question (highest weight × multiplier). */
export function effectiveMax(question, layerId, weighting) {
  const base = Math.max(...question.weights);
  return base * questionMultiplier(question.id, layerId, weighting);
}

/** Effective awarded points for a question given the user's selected option. */
export function effectiveScore(question, layerId, optionIdx, weighting) {
  if (!isAnswered(optionIdx)) return 0;
  const base = question.weights[optionIdx] ?? 0;
  return base * questionMultiplier(question.id, layerId, weighting);
}

/** { score, max, open } for a whole layer. Unknown answers drop out of max. */
export function layerScore(layerId, answers, weighting) {
  const layer = LAYERS.find((l) => l.id === layerId);
  let score = 0, max = 0, open = 0;
  for (const q of layer.questions) {
    const a = answers[q.id];
    if (isUnknown(a)) { open += 1; continue; }
    max += effectiveMax(q, layerId, weighting);
    score += effectiveScore(q, layerId, a, weighting);
  }
  return { score, max, open };
}

/** { score, max, open } across all layers. */
export function totalScore(answers, weighting) {
  return LAYERS.reduce(
    (acc, l) => {
      const s = layerScore(l.id, answers, weighting);
      return { score: acc.score + s.score, max: acc.max + s.max, open: acc.open + s.open };
    },
    { score: 0, max: 0, open: 0 }
  );
}

/** Number of questions across all layers (for progress display). */
export function totalQuestionCount() {
  return LAYERS.reduce((a, l) => a + l.questions.length, 0);
}

/** { answered, unknown, untouched } counts over all rubric questions. */
export function answerCounts(answers) {
  let answered = 0, unknown = 0;
  for (const l of LAYERS) for (const q of l.questions) {
    const a = answers[q.id];
    if (isUnknown(a)) unknown += 1;
    else if (isAnswered(a)) answered += 1;
  }
  return { answered, unknown, untouched: totalQuestionCount() - answered - unknown };
}

/**
 * Questions worth putting to the vendor, grouped for display:
 *   - rubric questions marked "Not sure yet"        (reason: "unknown")
 *   - rubric questions scored at the lowest option  (reason: "low")
 *   - due-diligence items marked "Need to ask"      (reason: "ask")
 * Each entry: { id, layer, layerIcon, text, ask, reason }.
 */
export function vendorQuestions(answers, checklist) {
  const out = [];
  for (const l of LAYERS) for (const q of l.questions) {
    const a = answers[q.id];
    if (isUnknown(a)) out.push(entry(q, l, "unknown"));
    else if (isAnswered(a) && q.weights[a] === 0) out.push(entry(q, l, "low"));
  }
  for (const item of DUE_DILIGENCE) {
    if (checklist?.[item.id]?.status === "ask") {
      out.push({ id: item.id, layer: "Due diligence", layerIcon: item.icon, text: item.label, ask: item.ask, reason: "ask" });
    }
  }
  return out;
  function entry(q, l, reason) {
    return { id: q.id, layer: l.label, layerIcon: l.icon, text: q.text, ask: q.ask || q.text, reason };
  }
}

/** Round a number to one decimal, strip trailing zeros. */
export function fmt(n) {
  if (!Number.isFinite(n)) return "0";
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/**
 * Verdict thresholds. Shared by verdictFor() and ScoreBar colouring so a bar
 * never turns green while the verdict still says "usable with caveats".
 */
export const THRESHOLDS = { strong: 75, usable: 50 };

/** Tone for a percentage: "green" | "warning" | "danger". */
export function toneFor(pct) {
  if (pct >= THRESHOLDS.strong) return "green";
  if (pct >= THRESHOLDS.usable) return "warning";
  return "danger";
}

/** Verdict text + colors given an overall percentage (0–100). */
export function verdictFor(pct, C) {
  if (pct >= THRESHOLDS.strong) return { text: "Strong candidate for adoption", color: C.green, bg: C.greenLight };
  if (pct >= THRESHOLDS.usable) return { text: "Usable with caveats — investigate weak areas", color: C.warning, bg: C.warningLight };
  return { text: "Significant concerns — proceed with caution", color: C.danger, bg: C.dangerLight };
}

/**
 * Validate an imported JSON payload (from exporters.buildExportPayload).
 * Returns { ok: true, state } or { ok: false, error }.
 */
export function parseImport(raw) {
  let data;
  try { data = typeof raw === "string" ? JSON.parse(raw) : raw; }
  catch { return { ok: false, error: "That file isn't valid JSON." }; }
  if (!data || data.rubric !== "airubric") return { ok: false, error: "That file wasn't exported from this rubric." };
  const answers = {};
  for (const [k, v] of Object.entries(data.answers || {})) {
    const q = findQuestion(k);
    if (!q) continue;
    if (isUnknown(v) || (Number.isInteger(v) && v >= 0 && v < q.options.length)) answers[k] = v;
  }
  const checklist = {};
  for (const [k, v] of Object.entries(data.checklist || {})) {
    if (DUE_DILIGENCE.some((d) => d.id === k) && v && typeof v === "object") {
      checklist[k] = { status: v.status || "", note: typeof v.note === "string" ? v.note : "" };
    }
  }
  return {
    ok: true,
    state: {
      answers,
      notes: typeof data.notes === "object" && data.notes ? data.notes : {},
      toolName: typeof data.toolName === "string" ? data.toolName : "",
      scenarioId: scenarioById(data.scenarioId) ? data.scenarioId : null,
      multipliers: data.multipliers && typeof data.multipliers === "object" ? data.multipliers : null,
      checklist,
    },
  };
}
