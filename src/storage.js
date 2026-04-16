// LocalStorage helpers for persisting the in-progress evaluation.

const KEY = "airubric.evaluation.v1";

export function loadEvaluation() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveEvaluation(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // quota or privacy mode — silent no-op
  }
}

export function clearEvaluation() {
  try { localStorage.removeItem(KEY); } catch {}
}
