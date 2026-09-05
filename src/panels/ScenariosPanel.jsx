import { C, HF, LAYERS, SCENARIOS, findQuestion } from "../data/rubric.js";
import { Card, SectionTitle, SectionDesc } from "../components/primitives.jsx";

export default function ScenariosPanel({ activeScenarioId, onPickScenario, onGoEvaluate }) {
  return (
    <div>
      <SectionTitle>Who Are You?</SectionTitle>
      <SectionDesc>Select your role to get tailored guidance on what to prioritize, what to watch for, and which evaluation questions matter most. Picking a role also sets its weight preset for the Evaluate tab, ready when you are.</SectionDesc>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 24 }}>
        {SCENARIOS.map((s) => {
          const active = activeScenarioId === s.id;
          return (
            <button type="button" key={s.id} onClick={() => onPickScenario(active ? null : s.id)} style={{
              padding: "16px 12px", borderRadius: 8, cursor: "pointer",
              border: `2px solid ${active ? C.accent : "#e5e7eb"}`,
              background: active ? C.accentLight : C.white, textAlign: "center", transition: "all 0.15s",
            }}>
              <div style={{ fontSize: 32, marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontFamily: HF, fontSize: 12, color: active ? C.accentDark : C.dark, fontWeight: 700 }}>{s.label}</div>
            </button>
          );
        })}
      </div>
      {activeScenarioId && (() => {
        const s = SCENARIOS.find((sc) => sc.id === activeScenarioId);
        if (!s) return null;
        return (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <Card highlight>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <span style={{ fontSize: 36 }}>{s.icon}</span>
                <div>
                  <div style={{ fontFamily: HF, fontSize: 18, color: C.dark, fontWeight: 700, marginBottom: 4 }}>{s.label}</div>
                  <p style={{ fontSize: 14, color: C.gray, lineHeight: 1.6, margin: 0 }}>{s.desc}</p>
                </div>
              </div>
              <div style={{ marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <span style={{ fontSize: 12, color: C.brownMed, fontWeight: 700, lineHeight: "26px" }}>Priority layers:</span>
                {s.priorities.map((p) => {
                  const layer = LAYERS.find((l) => l.id === p);
                  return (
                    <span key={p} style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 12, background: C.accentLight, border: `1px solid ${C.accent}`, fontSize: 12, color: C.accentDark, fontWeight: 700 }}>
                      {layer.icon} {layer.label}
                    </span>
                  );
                })}
              </div>
            </Card>
            <div style={{ marginTop: 20 }}>
              <div style={{ fontFamily: HF, fontSize: 16, color: C.dark, marginBottom: 12, fontWeight: 700 }}>Guidance for {s.label}s</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {s.tips.map((tip, i) => (
                  <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <span style={{ width: 24, height: 24, borderRadius: "50%", background: C.accent, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                    <p style={{ fontSize: 14, color: C.dark, lineHeight: 1.6, margin: 0 }}>{tip}</p>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ marginTop: 20 }}>
              <div style={{ fontFamily: HF, fontSize: 16, color: C.dark, marginBottom: 12, fontWeight: 700 }}>Watch Out For</div>
              <div style={{ background: C.goldLight, border: `1px solid ${C.goldDark}`, borderRadius: 8, padding: 16 }}>
                {s.watchFor.map((w, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", marginBottom: i < s.watchFor.length - 1 ? 10 : 0 }}>
                    <span style={{ color: C.warning, fontSize: 16, flexShrink: 0, lineHeight: 1.4 }}>⚠</span>
                    <p style={{ fontSize: 13, color: C.brown, lineHeight: 1.5, margin: 0 }}>{w}</p>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ marginTop: 20 }}>
              <div style={{ fontFamily: HF, fontSize: 16, color: C.dark, marginBottom: 12, fontWeight: 700 }}>Your Key Evaluation Questions</div>
              <p style={{ color: C.gray, fontSize: 13, marginBottom: 14, lineHeight: 1.5 }}>These are the questions from the Evaluate tab that matter most for your role. Weighted 2× on the scoring rubric{s.priorities.length < LAYERS.length ? " (3× if they sit in a priority layer)" : ""}.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {s.keyQuestions.map((qId) => {
                  const q = findQuestion(qId);
                  if (!q) return null;
                  return (
                    <Card key={qId} style={{ padding: 14 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                        <span style={{ fontSize: 14 }}>{q.layerIcon}</span>
                        <span style={{ fontSize: 11, color: C.brownMed, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>{q.layer}</span>
                      </div>
                      <div style={{ fontSize: 14, color: C.dark, lineHeight: 1.5 }}>{q.text}</div>
                      {q.hint && <div style={{ fontSize: 12, color: C.brownMed, marginTop: 4, lineHeight: 1.4, fontStyle: "italic" }}>{q.hint}</div>}
                    </Card>
                  );
                })}
              </div>
            </div>
            <div style={{ marginTop: 24, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <button type="button" onClick={onGoEvaluate} style={{
                padding: "10px 18px", borderRadius: 8, border: "none",
                background: C.accent, color: C.white,
                fontFamily: HF, fontSize: 14, fontWeight: 700, cursor: "pointer",
              }}>
                Score a tool with these weights →
              </button>
              <span style={{ fontSize: 12, color: C.gray, lineHeight: 1.5 }}>
                The {s.label} weight preset is already applied on the Evaluate tab.
              </span>
            </div>
          </div>
        );
      })()}
      {!activeScenarioId && <div style={{ textAlign: "center", padding: 40, color: C.gray, fontSize: 14 }}>Select a role above to see tailored evaluation guidance.</div>}
    </div>
  );
}
