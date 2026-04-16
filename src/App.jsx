import { useEffect, useState } from "react";
import { C, HF } from "./data/rubric.js";
import { NavTab } from "./components/primitives.jsx";
import FrameworkPanel from "./panels/FrameworkPanel.jsx";
import ScenariosPanel from "./panels/ScenariosPanel.jsx";
import EvaluatorPanel from "./panels/EvaluatorPanel.jsx";
import ComparePanel from "./panels/ComparePanel.jsx";
import BigPicturePanel from "./panels/BigPicturePanel.jsx";
import { loadEvaluation, saveEvaluation } from "./storage.js";

export default function App() {
  const [tab, setTab] = useState("framework");

  // Evaluation state lives in App so it survives tab switches and auto-saves.
  const saved = loadEvaluation() || {};
  const [answers, setAnswers] = useState(saved.answers || {});
  const [notes, setNotes] = useState(saved.notes || {});
  const [toolName, setToolName] = useState(saved.toolName || "");
  const [scenarioId, setScenarioId] = useState(saved.scenarioId || null);
  const [multipliers, setMultipliers] = useState(saved.multipliers || null);

  // Auto-save on any change.
  useEffect(() => {
    saveEvaluation({ answers, notes, toolName, scenarioId, multipliers });
  }, [answers, notes, toolName, scenarioId, multipliers]);

  return (
    <div style={{ minHeight: "100vh", background: "#f8f8f6", fontFamily: "Arial, sans-serif", color: C.dark }}>
      <div style={{ background: C.darkSlate, color: C.white, padding: "24px 24px 0" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
            <div style={{ width: 5, height: 40, background: C.accent, borderRadius: 3, flexShrink: 0 }} />
            <h1 style={{ fontFamily: HF, fontSize: 26, fontWeight: 900, margin: 0, lineHeight: 1.3 }}>
              Evaluating AI Tools for Research
            </h1>
          </div>
          <p style={{ fontSize: 13, color: "rgba(255,255,255,0.6)", margin: "6px 0 16px", lineHeight: 1.5 }}>
            An interactive framework for navigating the present and future of generative intelligence in academic research
          </p>
          <nav style={{ display: "flex", gap: 0, overflowX: "auto", borderBottom: "1px solid rgba(255,255,255,0.15)" }}>
            <NavTab label="Framework" icon="🧩" active={tab === "framework"} onClick={() => setTab("framework")} />
            <NavTab label="Scenarios" icon="👤" active={tab === "scenarios"} onClick={() => setTab("scenarios")} />
            <NavTab label="Evaluate" icon="📋" active={tab === "evaluate"} onClick={() => setTab("evaluate")} />
            <NavTab label="Compare" icon="⚖️" active={tab === "compare"} onClick={() => setTab("compare")} />
            <NavTab label="Big Picture" icon="🔮" active={tab === "bigpicture"} onClick={() => setTab("bigpicture")} />
          </nav>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
        {tab === "framework" && <FrameworkPanel />}
        {tab === "scenarios" && (
          <ScenariosPanel
            activeScenarioId={scenarioId}
            onPickScenario={(id) => {
              setScenarioId(id);
              if (id) setTab("evaluate");
            }}
          />
        )}
        {tab === "evaluate" && (
          <EvaluatorPanel
            answers={answers} setAnswers={setAnswers}
            notes={notes} setNotes={setNotes}
            toolName={toolName} setToolName={setToolName}
            scenarioId={scenarioId} setScenarioId={setScenarioId}
            multipliers={multipliers} setMultipliers={setMultipliers}
          />
        )}
        {tab === "compare" && <ComparePanel scenarioId={scenarioId} multipliers={multipliers} />}
        {tab === "bigpicture" && <BigPicturePanel />}

        <div className="no-print" style={{ marginTop: 40, paddingTop: 16, borderTop: `2px solid ${C.accent}`, fontSize: 12, color: C.gray, textAlign: "center", lineHeight: 1.8 }}>
          Alfred Wallace · 2026<br />
          Based on "Evaluating AI Tools for Research and Instruction"<br />
          Search architecture analysis informed by Aaron Tay, <a href="https://aarontay.substack.com/p/the-horseless-carriage-of-ai-search" target="_blank" rel="noopener noreferrer" style={{ color: C.accent, textDecoration: "underline" }}>"The Horseless Carriage of AI Search"</a> (2026)
        </div>
      </div>
    </div>
  );
}
