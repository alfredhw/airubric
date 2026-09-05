import { useState } from "react";
import { C, HF, LAYERS, SCENARIOS, DEFAULT_MULTIPLIERS } from "../data/rubric.js";
import { Card, Pill, ScoreBar, SectionTitle, SectionDesc } from "../components/primitives.jsx";
import {
  resolveWeighting, questionMultiplier, effectiveMax, effectiveScore,
  layerScore, totalScore, totalQuestionCount, fmt, verdictFor,
} from "../scoring.js";
import { buildExportPayload, downloadJSON, buildMarkdown, downloadMarkdown, sanitizeFilename } from "../exporters.js";

export default function EvaluatorPanel({
  answers, setAnswers,
  notes, setNotes,
  toolName, setToolName,
  scenarioId, setScenarioId,
  multipliers, setMultipliers,
}) {
  const [activeLayer, setActiveLayer] = useState("source");
  const [showWhy, setShowWhy] = useState({});
  const [showNotesFor, setShowNotesFor] = useState({});
  const [showMultControls, setShowMultControls] = useState(false);

  const weighting = resolveWeighting(scenarioId, multipliers);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);

  const handleAnswer = (qId, optionIdx) => setAnswers({ ...answers, [qId]: optionIdx });
  const handleNote = (qId, text) => setNotes({ ...notes, [qId]: text });

  const total = totalScore(answers, weighting);
  const answeredCount = Object.keys(answers).length;
  const totalQs = totalQuestionCount();
  const currentLayer = LAYERS.find((l) => l.id === activeLayer);
  const verdict = answeredCount === totalQs ? verdictFor((total.score / total.max) * 100, C) : null;

  const resetEverything = () => {
    if (confirm("Clear all answers, notes, and tool name?")) {
      setAnswers({});
      setNotes({});
      setToolName("");
    }
  };

  const doExportJSON = () => {
    const payload = buildExportPayload({ toolName, answers, notes, scenarioId, weighting });
    downloadJSON(payload, `airubric-${sanitizeFilename(toolName)}.json`);
  };
  const doExportMD = () => {
    const md = buildMarkdown({ toolName, answers, notes, scenarioId, weighting });
    downloadMarkdown(md, `airubric-${sanitizeFilename(toolName)}.md`);
  };
  const doCopyMD = async () => {
    const md = buildMarkdown({ toolName, answers, notes, scenarioId, weighting });
    try { await navigator.clipboard.writeText(md); alert("Markdown copied to clipboard."); }
    catch { alert("Clipboard copy failed. Use the Download Markdown button instead."); }
  };

  return (
    <div>
      <SectionTitle>Evaluate a Tool</SectionTitle>
      <SectionDesc>Walk through each layer, answer the questions, and leave notes where context matters. Picking a role below applies that role's weight preset.</SectionDesc>

      {/* Tool name + Scenario + Multipliers */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, color: C.gray, display: "block", marginBottom: 4, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>Tool name</label>
            <input type="text" value={toolName} onChange={(e) => setToolName(e.target.value)} placeholder="e.g. Scite, Elicit, SciSpace…" style={{ width: "100%", padding: "8px 12px", border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 14, outline: "none" }} />
          </div>
          <div>
            <label style={{ fontSize: 12, color: C.gray, display: "block", marginBottom: 4, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>Scenario / weight preset</label>
            <select value={scenarioId || ""} onChange={(e) => setScenarioId(e.target.value || null)} style={{ width: "100%", padding: "8px 12px", border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 14, outline: "none", background: C.white }}>
              <option value="">None — flat rubric (all questions equal)</option>
              {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.label}</option>)}
            </select>
          </div>
        </div>
        {scenario && (
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${C.grayLight}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, color: C.brownMed, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>Active weighting</span>
              <span style={{ fontSize: 13, color: C.dark }}>
                Priority layers ({scenario.priorities.map((p) => LAYERS.find((l) => l.id === p).label).join(", ")}) <strong>×{fmt(weighting.multipliers.priorityLayer)}</strong>
                {"  ·  "}
                Key questions <strong>×{fmt(weighting.multipliers.keyQuestion)}</strong>
              </span>
              <button type="button" onClick={() => setShowMultControls(!showMultControls)} style={{
                padding: "4px 10px", borderRadius: 6, border: `1px solid ${C.grayMed}`, background: C.white, color: C.gray, fontSize: 12, cursor: "pointer",
              }}>{showMultControls ? "Hide" : "Tune"} multipliers</button>
            </div>
            {showMultControls && (
              <div style={{ marginTop: 12, display: "flex", gap: 20, flexWrap: "wrap" }}>
                <MultSlider
                  label="Priority-layer multiplier"
                  value={weighting.multipliers.priorityLayer}
                  onChange={(v) => setMultipliers({ ...(multipliers || DEFAULT_MULTIPLIERS), priorityLayer: v })}
                />
                <MultSlider
                  label="Key-question multiplier"
                  value={weighting.multipliers.keyQuestion}
                  onChange={(v) => setMultipliers({ ...(multipliers || DEFAULT_MULTIPLIERS), keyQuestion: v })}
                />
                <button type="button" onClick={() => setMultipliers(null)} style={{ alignSelf: "flex-end", padding: "4px 10px", borderRadius: 6, border: `1px solid ${C.grayMed}`, background: C.white, color: C.gray, fontSize: 12, cursor: "pointer" }}>Reset to defaults</button>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Layer tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {LAYERS.map((layer) => {
          const s = layerScore(layer.id, answers, weighting);
          const active = activeLayer === layer.id;
          return (
            <button type="button" key={layer.id} onClick={() => setActiveLayer(layer.id)} style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
              border: `1.5px solid ${active ? C.accent : C.grayMed}`, borderRadius: 8,
              background: active ? C.accentLight : C.white, color: active ? C.accentDark : C.dark,
              fontFamily: HF, fontSize: 13, fontWeight: active ? 700 : 400, cursor: "pointer",
            }}>
              {layer.icon} {layer.label}
              {s.score > 0 && <span style={{ fontSize: 11, color: C.gray, marginLeft: 4 }}>{fmt(s.score)}/{fmt(s.max)}</span>}
            </button>
          );
        })}
      </div>

      {/* Question card */}
      <Card>
        <div style={{ marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 22 }}>{currentLayer.icon}</span>
          <span style={{ fontFamily: HF, fontSize: 17, color: C.dark, fontWeight: 700 }}>{currentLayer.label}</span>
          {weighting.priorityLayers.has(currentLayer.id) && (
            <span style={{ fontSize: 10, fontWeight: 700, color: C.accentDark, background: C.accentLight, padding: "2px 8px", borderRadius: 10, letterSpacing: "0.04em", textTransform: "uppercase" }}>
              Priority ×{fmt(weighting.multipliers.priorityLayer)}
            </span>
          )}
        </div>

        {currentLayer.questions.map((q, qi) => {
          const mult = questionMultiplier(q.id, currentLayer.id, weighting);
          const isKey = weighting.keyQuestions.has(q.id);
          const whyOpen = !!showWhy[q.id];
          const notesOpen = !!showNotesFor[q.id] || !!notes[q.id];
          const maxPts = effectiveMax(q, currentLayer.id, weighting);

          return (
            <div key={q.id} style={{ padding: "14px 0", borderTop: qi > 0 ? `1px solid ${C.grayLight}` : "none" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: q.hint ? 4 : 8 }}>
                <div style={{ fontSize: 14, color: C.dark, lineHeight: 1.5, flex: 1 }}>
                  {q.text}
                  {isKey && (
                    <span style={{ marginLeft: 8, fontSize: 10, fontWeight: 700, color: C.accentDark, background: C.accentLight, padding: "2px 6px", borderRadius: 8, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                      ★ key
                    </span>
                  )}
                  {mult > 1 && (
                    <span style={{ marginLeft: 6, fontSize: 11, color: C.brownMed }} title="Effective weight multiplier for this question">
                      ×{fmt(mult)}
                    </span>
                  )}
                </div>
                {q.why && (
                  <button type="button" onClick={() => setShowWhy({ ...showWhy, [q.id]: !whyOpen })} title="Why does this question matter?" style={{
                    flexShrink: 0, width: 22, height: 22, borderRadius: "50%", border: `1px solid ${C.grayMed}`, background: whyOpen ? C.accentLight : C.white, color: C.gray, fontSize: 12, cursor: "pointer", lineHeight: 1,
                  }}>?</button>
                )}
              </div>
              {q.hint && <div style={{ fontSize: 12, color: C.brownMed, marginBottom: 8, lineHeight: 1.4, fontStyle: "italic" }}>{q.hint}</div>}
              {whyOpen && q.why && (
                <div style={{ fontSize: 12, color: C.dark, marginBottom: 10, padding: 10, background: C.accentLight, borderRadius: 6, borderLeft: `3px solid ${C.accent}`, lineHeight: 1.5 }}>
                  <strong>Why this matters:</strong> {q.why}
                </div>
              )}

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                {q.options.map((opt, oi) => {
                  const selected = answers[q.id] === oi;
                  const w = q.weights[oi];
                  const sc = w >= 3 ? C.green : w >= 1 ? C.warning : C.danger;
                  const bg = w >= 3 ? C.greenLight : w >= 1 ? C.warningLight : C.dangerLight;
                  const effPts = w * mult;
                  return (
                    <Pill key={oi} selected={selected} color={sc} bg={bg} onClick={() => handleAnswer(q.id, oi)}
                      title={`${opt} — ${fmt(effPts)} of ${fmt(maxPts)} points`}>
                      {opt}
                    </Pill>
                  );
                })}
                {answers[q.id] !== undefined && (
                  <span style={{ fontSize: 11, color: C.gray, marginLeft: 4 }}>
                    = {fmt(effectiveScore(q, currentLayer.id, answers[q.id], weighting))}/{fmt(maxPts)} pts
                  </span>
                )}
                <button type="button" onClick={() => setShowNotesFor({ ...showNotesFor, [q.id]: !notesOpen })} style={{
                  marginLeft: "auto", padding: "4px 10px", borderRadius: 6, border: `1px dashed ${C.grayMed}`, background: C.white, color: C.gray, fontSize: 12, cursor: "pointer",
                }}>{notes[q.id] ? "✎ edit note" : notesOpen ? "hide note" : "+ add note"}</button>
              </div>

              {notesOpen && (
                <textarea
                  value={notes[q.id] || ""}
                  onChange={(e) => handleNote(q.id, e.target.value)}
                  placeholder="Paste a quote, link, or observation. Shows up in exports."
                  rows={3}
                  style={{ marginTop: 10, width: "100%", padding: 10, border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 13, fontFamily: "inherit", outline: "none", resize: "vertical", boxSizing: "border-box" }}
                />
              )}
            </div>
          );
        })}
      </Card>

      {/* Score summary */}
      <div style={{ marginTop: 20 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 12, flexWrap: "wrap" }}>
            <div style={{ fontFamily: HF, fontSize: 15, color: C.dark, fontWeight: 700 }}>
              {toolName ? `Score: ${toolName}` : "Score Summary"}
            </div>
            <div style={{ fontSize: 12, color: C.gray }}>{answeredCount}/{totalQs} answered</div>
          </div>
          {LAYERS.map((l) => {
            const s = layerScore(l.id, answers, weighting);
            return <ScoreBar key={l.id} score={s.score} max={s.max} label={`${l.icon} ${l.label}`} />;
          })}
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.grayMed}` }}>
            <ScoreBar score={total.score} max={total.max} label="Overall" />
          </div>
          {verdict && (
            <div style={{ marginTop: 12, padding: 12, borderRadius: 6, background: verdict.bg, border: `1px solid ${verdict.color}`, color: verdict.color, fontSize: 14, fontWeight: 700, textAlign: "center" }}>
              {verdict.text}
            </div>
          )}

          <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={doExportMD} disabled={answeredCount === 0} style={btnPrimary}>⬇ Download Markdown</button>
            <button type="button" onClick={doExportJSON} disabled={answeredCount === 0} style={btnSecondary}>⬇ Download JSON</button>
            <button type="button" onClick={doCopyMD} disabled={answeredCount === 0} style={btnSecondary}>⧉ Copy Markdown</button>
            <button type="button" onClick={() => window.print()} style={btnSecondary}>🖨 Print</button>
            {answeredCount > 0 && (
              <button type="button" onClick={resetEverything} style={{ ...btnSecondary, marginLeft: "auto", color: C.danger, borderColor: C.danger }}>Reset</button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

const btnPrimary = {
  padding: "8px 16px", borderRadius: 6, border: `1.5px solid ${C.accent}`,
  background: C.accent, color: C.white, fontSize: 13, fontWeight: 700, cursor: "pointer",
};
const btnSecondary = {
  padding: "8px 16px", borderRadius: 6, border: `1px solid ${C.grayMed}`,
  background: C.white, color: C.dark, fontSize: 13, cursor: "pointer",
};

function MultSlider({ label, value, onChange }) {
  return (
    <div style={{ minWidth: 200, flex: 1 }}>
      <label style={{ fontSize: 12, color: C.gray, display: "block", marginBottom: 4 }}>{label}: <strong style={{ color: C.dark }}>×{(Math.round(value * 10) / 10).toFixed(1)}</strong></label>
      <input
        type="range" min="1" max="3" step="0.1" value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ width: "100%" }}
      />
    </div>
  );
}
