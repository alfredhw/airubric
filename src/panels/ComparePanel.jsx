import { C, HF, LAYERS, SCENARIOS } from "../data/rubric.js";
import { Card, SectionTitle, SectionDesc, FieldLabel, btnSecondary } from "../components/primitives.jsx";
import { resolveWeighting, layerScore, totalScore, fmt, UNKNOWN, isUnknown, isAnswered } from "../scoring.js";

// Compare state (tool slots, active slot, scenario) is owned by App and persisted,
// so it survives tab switches and reloads. Multipliers are shared with Evaluate.

export default function ComparePanel({ compare, setCompare, multipliers, evaluation }) {
  const { tools, activeToolIdx, scenarioId } = compare;
  const weighting = resolveWeighting(scenarioId, multipliers);
  const update = (patch) => setCompare({ ...compare, ...patch });
  const setTools = (n, idx = activeToolIdx) => update({ tools: n, activeToolIdx: Math.min(idx, n.length - 1) });

  const addTool = () => { if (tools.length < 5) setTools([...tools, { name: "", scores: {} }], tools.length); };
  const removeTool = (idx) => {
    if (tools.length > 2) setTools(tools.filter((_, i) => i !== idx));
  };
  const patchTool = (idx, patch) => {
    const n = [...tools]; n[idx] = { ...n[idx], ...patch }; setTools(n);
  };
  const setToolScore = (idx, qId, optIdx) => patchTool(idx, { scores: { ...tools[idx].scores, [qId]: optIdx } });
  const copyFromEvaluate = () => {
    if (!evaluation || Object.keys(evaluation.answers || {}).length === 0) return;
    patchTool(activeToolIdx, { name: tools[activeToolIdx].name || evaluation.toolName || "", scores: { ...evaluation.answers } });
  };
  const clearSlot = () => patchTool(activeToolIdx, { name: "", scores: {} });

  const hasAnyScores = tools.some((t) => Object.keys(t.scores).length > 0);
  const evalHasAnswers = evaluation && Object.keys(evaluation.answers || {}).length > 0;
  const barColors = [C.accent, "#7c3aed", C.green, C.goldDark, "#ec4899"];
  const active = tools[activeToolIdx];

  return (
    <div>
      <SectionTitle>Compare Tools</SectionTitle>
      <SectionDesc>Evaluate multiple tools side by side using the same rubric. Scores use the weighting selected below. Your slots are saved as you go.</SectionDesc>

      <Card style={{ marginBottom: 16 }}>
        <FieldLabel htmlFor="compare-scenario">Weighting (scenario preset)</FieldLabel>
        <select id="compare-scenario" value={scenarioId || ""} onChange={(e) => update({ scenarioId: e.target.value || null })} style={{ padding: "8px 12px", border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 14, background: C.white, minWidth: 280 }}>
          <option value="">None — flat rubric</option>
          {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.label}</option>)}
        </select>
        {scenarioId && (
          <div style={{ fontSize: 12, color: C.brownMed, marginTop: 8 }}>
            Multipliers: {weighting.uniformPriority ? "" : `priority-layer ×${fmt(weighting.multipliers.priorityLayer)}, `}key-question ×{fmt(weighting.multipliers.keyQuestion)}.
            {weighting.uniformPriority && " Every layer is a priority for this role, so the priority multiplier applies evenly and does not change rankings."}
            {" "}To adjust, use the Evaluate tab's "Tune multipliers" — changes apply here too.
          </div>
        )}
      </Card>

      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        {tools.map((t, i) => (
          <div key={i} style={{ position: "relative" }}>
            <button type="button" onClick={() => update({ activeToolIdx: i })} aria-pressed={activeToolIdx === i} style={{
              padding: "8px 16px", border: `1.5px solid ${activeToolIdx === i ? C.accent : C.grayMed}`, borderRadius: 8,
              background: activeToolIdx === i ? C.accentLight : C.white, color: activeToolIdx === i ? C.accentDark : C.dark,
              fontFamily: HF, fontSize: 13, fontWeight: activeToolIdx === i ? 700 : 400, cursor: "pointer",
            }}>
              <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: barColors[i % barColors.length], marginRight: 6 }} />
              {t.name || `Tool ${i + 1}`}
            </button>
            {tools.length > 2 && (
              <button type="button" onClick={() => removeTool(i)} aria-label={`Remove ${t.name || `Tool ${i + 1}`}`} style={{ position: "absolute", top: -6, right: -6, width: 18, height: 18, borderRadius: "50%", border: `1px solid ${C.grayMed}`, background: C.white, color: C.gray, fontSize: 11, cursor: "pointer" }}>×</button>
            )}
          </div>
        ))}
        {tools.length < 5 && (
          <button type="button" onClick={addTool} style={{ padding: "8px 14px", border: `1px dashed ${C.grayMed}`, borderRadius: 8, background: "transparent", color: C.gray, fontSize: 13, cursor: "pointer" }}>+ Add tool</button>
        )}
      </div>

      <Card>
        <div style={{ marginBottom: 16, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 240px", maxWidth: 320 }}>
            <label htmlFor="compare-tool-name" style={{ fontSize: 13, color: C.gray, display: "block", marginBottom: 4 }}>Tool name</label>
            <input id="compare-tool-name" type="text" value={active.name} onChange={(e) => patchTool(activeToolIdx, { name: e.target.value })} placeholder="e.g. Elicit, Consensus…" style={{ width: "100%", padding: "8px 12px", border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 14, outline: "none" }} />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" onClick={copyFromEvaluate} disabled={!evalHasAnswers} title={evalHasAnswers ? "Copy the Evaluate tab's answers into this slot" : "Answer some questions on the Evaluate tab first"} style={{ ...btnSecondary, opacity: evalHasAnswers ? 1 : 0.5 }}>
              ⤵ Copy from Evaluate tab
            </button>
            {Object.keys(active.scores).length > 0 && (
              <button type="button" onClick={clearSlot} style={{ ...btnSecondary, color: C.gray }}>Clear slot</button>
            )}
          </div>
        </div>
        {LAYERS.map((layer) => (
          <div key={layer.id} style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: HF, fontSize: 14, color: C.dark, marginBottom: 10, fontWeight: 700 }}>
              {layer.icon} {layer.label}
              {weighting.priorityLayers.has(layer.id) && !weighting.uniformPriority && <span style={{ marginLeft: 8, fontSize: 10, color: C.accentDark, fontWeight: 700 }}>×{fmt(weighting.multipliers.priorityLayer)}</span>}
            </div>
            {layer.questions.map((q) => {
              const isKey = weighting.keyQuestions.has(q.id);
              const current = active.scores[q.id];
              return (
                <div key={q.id} style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 13, color: C.dark, marginBottom: 6 }}>
                    {q.text}
                    {isKey && <span style={{ marginLeft: 6, fontSize: 10, color: C.accentDark, fontWeight: 700 }}>★×{fmt(weighting.multipliers.keyQuestion)}</span>}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {q.options.map((opt, oi) => {
                      const selected = current === oi;
                      const w = q.weights[oi];
                      const tone = w >= 3 ? [C.green, C.greenLight] : w >= 1 ? [C.warning, C.warningLight] : [C.danger, C.dangerLight];
                      return (
                        <button type="button" key={oi} onClick={() => setToolScore(activeToolIdx, q.id, oi)} aria-pressed={selected} style={{
                          padding: "4px 12px", borderRadius: 16,
                          border: `1.5px solid ${selected ? tone[0] : C.grayMed}`,
                          background: selected ? tone[1] : C.white,
                          color: selected ? tone[0] : C.dark,
                          fontSize: 12, cursor: "pointer", fontWeight: selected ? 700 : 400,
                        }}>{opt}</button>
                      );
                    })}
                    <button type="button" onClick={() => setToolScore(activeToolIdx, q.id, UNKNOWN)} aria-pressed={isUnknown(current)} title="Excluded from the score; listed as a question for the vendor" style={{
                      padding: "4px 12px", borderRadius: 16,
                      border: `1.5px dashed ${isUnknown(current) ? C.gray : C.grayMed}`,
                      background: isUnknown(current) ? C.grayLight : C.white,
                      color: C.gray, fontSize: 12, cursor: "pointer", fontWeight: isUnknown(current) ? 700 : 400,
                    }}>Not sure yet</button>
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
            <div style={{ fontFamily: HF, fontSize: 15, color: C.dark, marginBottom: 4, fontWeight: 700 }}>Comparison</div>
            <div style={{ fontSize: 12, color: C.gray, marginBottom: 16 }}>"Not sure yet" answers are left out of a tool's maximum, so percentages stay comparable even when coverage differs. Open counts are shown alongside.</div>
            {LAYERS.map((layer) => (
              <div key={layer.id} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.dark, marginBottom: 8 }}>{layer.icon} {layer.label}</div>
                {tools.map((t, i) => <CompareRow key={i} name={t.name || `Tool ${i + 1}`} color={barColors[i % barColors.length]} s={layerScore(layer.id, t.scores, weighting)} height={12} />)}
              </div>
            ))}
            <div style={{ paddingTop: 14, borderTop: `1px solid ${C.grayMed}` }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.dark, marginBottom: 8 }}>Overall</div>
              {tools.map((t, i) => <CompareRow key={i} name={t.name || `Tool ${i + 1}`} color={barColors[i % barColors.length]} s={totalScore(t.scores, weighting)} height={14} bold />)}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

function CompareRow({ name, color, s, height, bold }) {
  const pct = s.max > 0 ? (s.score / s.max) * 100 : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
      <span style={{ fontSize: 12, color: C.gray, width: 80, textAlign: "right", flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={name}>{name}</span>
      <div style={{ flex: 1, height, borderRadius: height / 2, background: C.grayLight, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, borderRadius: height / 2, background: color, transition: "width 0.4s ease" }} />
      </div>
      <span style={{ fontSize: 12, fontWeight: bold ? 700 : 400, color: bold ? C.dark : C.gray, width: 92, flexShrink: 0 }}>
        {fmt(s.score)}/{fmt(s.max)}{s.open > 0 && <span style={{ fontSize: 10, color: C.gray, fontWeight: 400 }}> · {s.open} open</span>}
      </span>
    </div>
  );
}
