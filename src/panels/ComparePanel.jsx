import { useState } from "react";
import { C, HF, LAYERS, SCENARIOS, DEFAULT_MULTIPLIERS } from "../data/rubric.js";
import { Card, SectionTitle, SectionDesc } from "../components/primitives.jsx";
import { resolveWeighting, layerScore, totalScore, fmt } from "../scoring.js";

// Compare panel keeps its own tool slots, but uses the same scenario/multipliers
// as the Evaluate tab (passed in via props) so weighting stays consistent.

export default function ComparePanel({ scenarioId, multipliers }) {
  const [tools, setTools] = useState([
    { name: "", scores: {} },
    { name: "", scores: {} },
  ]);
  const [activeToolIdx, setActiveToolIdx] = useState(0);
  const [localScenarioId, setLocalScenarioId] = useState(scenarioId);
  const weighting = resolveWeighting(localScenarioId, multipliers);

  const addTool = () => { if (tools.length < 5) setTools([...tools, { name: "", scores: {} }]); };
  const removeTool = (idx) => {
    if (tools.length > 2) {
      const n = tools.filter((_, i) => i !== idx);
      setTools(n);
      if (activeToolIdx >= n.length) setActiveToolIdx(n.length - 1);
    }
  };
  const setToolName = (idx, name) => {
    const n = [...tools]; n[idx] = { ...n[idx], name }; setTools(n);
  };
  const setToolScore = (idx, qId, optIdx) => {
    const n = [...tools]; n[idx] = { ...n[idx], scores: { ...n[idx].scores, [qId]: optIdx } }; setTools(n);
  };

  const hasAnyScores = tools.some((t) => Object.keys(t.scores).length > 0);
  const barColors = [C.accent, "#7c3aed", C.green, C.goldDark, "#ec4899"];

  return (
    <div>
      <SectionTitle>Compare Tools</SectionTitle>
      <SectionDesc>Evaluate multiple tools side by side using the same rubric. Scores use the weighting selected below.</SectionDesc>

      <Card style={{ marginBottom: 16 }}>
        <label style={{ fontSize: 12, color: C.gray, display: "block", marginBottom: 4, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>Weighting (scenario preset)</label>
        <select value={localScenarioId || ""} onChange={(e) => setLocalScenarioId(e.target.value || null)} style={{ padding: "8px 12px", border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 14, background: C.white, minWidth: 280 }}>
          <option value="">None — flat rubric</option>
          {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.label}</option>)}
        </select>
        {localScenarioId && (
          <div style={{ fontSize: 12, color: C.brownMed, marginTop: 8 }}>
            Multipliers: priority-layer ×{fmt(weighting.multipliers.priorityLayer)}, key-question ×{fmt(weighting.multipliers.keyQuestion)}.
            To adjust, use the Evaluate tab's "Tune multipliers" — changes apply here too.
          </div>
        )}
      </Card>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        {tools.map((t, i) => (
          <div key={i} style={{ position: "relative" }}>
            <button type="button" onClick={() => setActiveToolIdx(i)} style={{
              padding: "8px 16px", border: `1.5px solid ${activeToolIdx === i ? C.accent : C.grayMed}`, borderRadius: 8,
              background: activeToolIdx === i ? C.accentLight : C.white, color: activeToolIdx === i ? C.accentDark : C.dark,
              fontFamily: HF, fontSize: 13, fontWeight: activeToolIdx === i ? 700 : 400, cursor: "pointer",
            }}>
              <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: barColors[i % barColors.length], marginRight: 6 }} />
              {t.name || `Tool ${i + 1}`}
            </button>
            {tools.length > 2 && (
              <button type="button" onClick={() => removeTool(i)} style={{ position: "absolute", top: -6, right: -6, width: 18, height: 18, borderRadius: "50%", border: `1px solid ${C.grayMed}`, background: C.white, color: C.gray, fontSize: 11, cursor: "pointer" }}>×</button>
            )}
          </div>
        ))}
        {tools.length < 5 && (
          <button type="button" onClick={addTool} style={{ padding: "8px 14px", border: `1px dashed ${C.grayMed}`, borderRadius: 8, background: "transparent", color: C.gray, fontSize: 13, cursor: "pointer" }}>+ Add tool</button>
        )}
      </div>

      <Card>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, color: C.gray, display: "block", marginBottom: 4 }}>Tool name</label>
          <input type="text" value={tools[activeToolIdx].name} onChange={(e) => setToolName(activeToolIdx, e.target.value)} placeholder="e.g. Elicit, Consensus…" style={{ width: "100%", maxWidth: 300, padding: "8px 12px", border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 14, outline: "none" }} />
        </div>
        {LAYERS.map((layer) => (
          <div key={layer.id} style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: HF, fontSize: 14, color: C.dark, marginBottom: 10, fontWeight: 700 }}>
              {layer.icon} {layer.label}
              {weighting.priorityLayers.has(layer.id) && <span style={{ marginLeft: 8, fontSize: 10, color: C.accentDark, fontWeight: 700 }}>×{fmt(weighting.multipliers.priorityLayer)}</span>}
            </div>
            {layer.questions.map((q) => {
              const isKey = weighting.keyQuestions.has(q.id);
              return (
                <div key={q.id} style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 13, color: C.dark, marginBottom: 6 }}>
                    {q.text}
                    {isKey && <span style={{ marginLeft: 6, fontSize: 10, color: C.accentDark, fontWeight: 700 }}>★×{fmt(weighting.multipliers.keyQuestion)}</span>}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {q.options.map((opt, oi) => {
                      const selected = tools[activeToolIdx].scores[q.id] === oi;
                      return (
                        <button type="button" key={oi} onClick={() => setToolScore(activeToolIdx, q.id, oi)} style={{
                          padding: "4px 12px", borderRadius: 16,
                          border: `1.5px solid ${selected ? C.accent : C.grayMed}`,
                          background: selected ? C.accentLight : C.white,
                          color: selected ? C.accentDark : C.dark,
                          fontSize: 12, cursor: "pointer", fontWeight: selected ? 700 : 400,
                        }}>{opt}</button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </Card>

      {hasAnyScores && (
        <div style={{ marginTop: 20 }}>
          <Card>
            <div style={{ fontFamily: HF, fontSize: 15, color: C.dark, marginBottom: 16, fontWeight: 700 }}>Comparison</div>
            {LAYERS.map((layer) => (
              <div key={layer.id} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.dark, marginBottom: 8 }}>{layer.icon} {layer.label}</div>
                {tools.map((t, i) => {
                  const s = layerScore(layer.id, t.scores, weighting);
                  const pct = s.max > 0 ? (s.score / s.max) * 100 : 0;
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                      <span style={{ fontSize: 12, color: C.gray, width: 80, textAlign: "right", flexShrink: 0 }}>{t.name || `Tool ${i + 1}`}</span>
                      <div style={{ flex: 1, height: 12, borderRadius: 6, background: C.grayLight, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 6, background: barColors[i % barColors.length], transition: "width 0.4s ease" }} />
                      </div>
                      <span style={{ fontSize: 12, color: C.gray, width: 56, flexShrink: 0 }}>{fmt(s.score)}/{fmt(s.max)}</span>
                    </div>
                  );
                })}
              </div>
            ))}
            <div style={{ paddingTop: 14, borderTop: `1px solid ${C.grayMed}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.dark, marginBottom: 8 }}>Overall</div>
              {tools.map((t, i) => {
                const s = totalScore(t.scores, weighting);
                const pct = s.max > 0 ? (s.score / s.max) * 100 : 0;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <span style={{ fontSize: 12, color: C.gray, width: 80, textAlign: "right", flexShrink: 0 }}>{t.name || `Tool ${i + 1}`}</span>
                    <div style={{ flex: 1, height: 14, borderRadius: 7, background: C.grayLight, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${pct}%`, borderRadius: 7, background: barColors[i % barColors.length], transition: "width 0.4s ease" }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: C.dark, width: 56, flexShrink: 0 }}>{fmt(s.score)}/{fmt(s.max)}</span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
