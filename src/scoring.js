// Scoring helpers. Pure functions — no React, no DOM. Easy to test and reason about.

import { LAYERS, DEFAULT_MULTIPLIERS, scenarioById } from "./data/rubric.js";

/**
 * Build the effective weight config for a scenario.
 * Returns { priorityLayers: Set, keyQuestions: Set, multipliers }.
 * When scenarioId is null/"none", everything has 1× multiplier (flat rubric).
 * Custom overrides (optional) let users tune multipliers on top of a scenario.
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
  return { scenarioId: scenario?.id ?? null, priorityLayers, keyQuestions, multipliers };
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
  if (optionIdx === undefined || optionIdx === null) return 0;
  const base = question.weights[optionIdx] ?? 0;
  return base * questionMultiplier(question.id, layerId, weighting);
}

/** { score, max } for a whole layer. */
export function layerScore(layerId, answers, weighting) {
  const layer = LAYERS.find((l) => l.id === layerId);
  let score = 0, max = 0;
  for (const q of layer.questions) {
    max += effectiveMax(q, layerId, weighting);
    score += effectiveScore(q, layerId, answers[q.id], weighting);
  }
  return { score, max };
}

/** { score, max } across all layers. */
export function totalScore(answers, weighting) {
  return LAYERS.reduce(
    (acc, l) => {
      const s = layerScore(l.id, answers, weighting);
      return { score: acc.score + s.score, max: acc.max + s.max };
    },
    { score: 0, max: 0 }
  );
}

/** Number of questions across all layers (for progress display). */
export function totalQuestionCount() {
  return LAYERS.reduce((a, l) => a + l.questions.length, 0);
}

/** Round a number to one decimal, strip trailing zeros. */
export function fmt(n) {
  if (!Number.isFinite(n)) return "0";
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/** Verdict text + colors given an overall percentage (0–100). */
export function verdictFor(pct, C) {
  if (pct >= 75) return { text: "Strong candidate for adoption", color: C.green, bg: C.greenLight };
  if (pct >= 50) return { text: "Usable with caveats — investigate weak areas", color: C.warning, bg: C.warningLight };
  return { text: "Significant concerns — proceed with caution", color: C.danger, bg: C.dangerLight };
}
