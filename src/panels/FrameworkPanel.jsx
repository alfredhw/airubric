import { useState } from "react";
import { C, HF, LAYERS, SEARCH_SPECTRUM, SEARCH_EXAMPLES_AS_OF, VENDOR_TYPES } from "../data/rubric.js";
import { Card, SectionTitle, SectionDesc } from "../components/primitives.jsx";

export default function FrameworkPanel() {
  const [expandedLayer, setExpandedLayer] = useState(null);
  const [showSpectrum, setShowSpectrum] = useState(false);
  return (
    <div>
      <SectionTitle>What Makes Up the Tool?</SectionTitle>
      <SectionDesc>Every AI research tool is a composite of three layers. Understanding each layer helps you evaluate what you're actually getting—and where the pitfalls lie.</SectionDesc>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {LAYERS.map((layer) => {
          const open = expandedLayer === layer.id;
          const panelId = `layer-${layer.id}-detail`;
          return (
            <Card key={layer.id} highlight={open}>
              <button type="button" onClick={() => setExpandedLayer(open ? null : layer.id)}
                aria-expanded={open} aria-controls={panelId}
                style={{ width: "100%", padding: 0, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", gap: 12, textAlign: "left", font: "inherit", color: "inherit" }}>
                <span style={{ fontSize: 28 }}>{layer.icon}</span>
                <span style={{ flex: 1 }}>
                  <span style={{ display: "block", fontFamily: HF, fontSize: 17, color: C.dark, fontWeight: 700 }}>{layer.label}</span>
                  <span style={{ display: "block", fontSize: 13, color: C.gray }}>{layer.short}</span>
                </span>
                <span aria-hidden="true" style={{ fontSize: 16, color: C.gray, transition: "transform 0.2s", transform: open ? "rotate(180deg)" : "none" }}>▼</span>
              </button>
              {open && (
                <div id={panelId} style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #e5e7eb" }}>
                  <p style={{ fontSize: 14, color: C.dark, lineHeight: 1.6, marginBottom: 12 }}>{layer.desc}</p>
                  <div style={{ background: C.goldLight, border: `1px solid ${C.goldDark}`, borderRadius: 6, padding: 12, fontSize: 13, color: C.brown, lineHeight: 1.5 }}>
                    <strong>⚠️ Pitfall:</strong> {layer.pitfall}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <div style={{ marginTop: 32 }} />
      <SectionTitle>How Does the Tool Search?</SectionTitle>
      <SectionDesc>Not all "AI search" is created equal. Some tools just convert your question into Boolean keywords — the "horseless carriage" of AI search. Others use fundamentally different retrieval methods.</SectionDesc>
      <button type="button" onClick={() => setShowSpectrum(!showSpectrum)} aria-expanded={showSpectrum} style={{
        padding: "10px 18px", borderRadius: 8, border: `1.5px solid ${C.accent}`,
        background: showSpectrum ? C.accentLight : C.white, color: C.accent,
        fontFamily: HF, fontSize: 14, fontWeight: 700, cursor: "pointer", marginBottom: 16,
      }}>{showSpectrum ? "Hide" : "Show"} the Search Architecture Spectrum</button>
      {showSpectrum && (
        <div style={{ position: "relative", marginBottom: 8 }}>
          <div style={{ height: 8, borderRadius: 4, background: `linear-gradient(to right, ${C.danger}, ${C.warning}, ${C.accent}, ${C.green})`, marginBottom: 20 }} />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: C.gray, marginTop: -14, marginBottom: 16 }}>
            <span>Less sophisticated</span><span>More sophisticated</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
            {SEARCH_SPECTRUM.map((s) => (
              <div key={s.id} style={{ borderRadius: 8, padding: 14, borderTop: `4px solid ${s.color}`, background: C.white, border: `1px solid #e5e7eb` }}>
                <div style={{ fontFamily: HF, fontSize: 14, color: C.dark, fontWeight: 700, marginBottom: 6 }}>{s.label}</div>
                <p style={{ fontSize: 12, color: C.dark, lineHeight: 1.5, marginBottom: 8 }}>{s.desc}</p>
                <div style={{ fontSize: 11, color: C.brownMed, fontStyle: "italic" }}>e.g., {s.examples}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 6, background: C.goldLight, border: `1px solid ${C.goldDark}`, fontSize: 12, color: C.brown, lineHeight: 1.5 }}>
            <strong>Examples as reported {SEARCH_EXAMPLES_AS_OF}.</strong> Vendors change search architecture without announcing it, so treat a product's placement here as a starting point and verify it yourself before relying on it. The Evaluate tab's "where to look" notes tell you how.
          </div>
          <div style={{ marginTop: 8, fontSize: 12, color: C.brownMed, lineHeight: 1.5, fontStyle: "italic" }}>
            Based on Aaron Tay, <a href="https://aarontay.substack.com/p/the-horseless-carriage-of-ai-search" target="_blank" rel="noopener noreferrer" style={{ color: C.accent, textDecoration: "underline" }}>"The Horseless Carriage of AI Search"</a> (March 2026).
          </div>
        </div>
      )}

      <div style={{ marginTop: 32 }} />
      <SectionTitle>Who Creates the Tool?</SectionTitle>
      <SectionDesc>The tool's origin shapes its incentives, strengths, and blind spots.</SectionDesc>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
        {VENDOR_TYPES.map((v) => (
          <Card key={v.id}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{v.icon}</div>
            <div style={{ fontFamily: HF, fontSize: 15, color: C.dark, marginBottom: 6, fontWeight: 700 }}>{v.label}</div>
            <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.5, marginBottom: 10 }}>{v.desc}</p>
            <div style={{ fontSize: 13, color: C.accentDark, fontWeight: 700, marginBottom: 4 }}>Where value lies:</div>
            <p style={{ fontSize: 12, color: C.dark, lineHeight: 1.5, marginBottom: 10 }}>{v.value}</p>
            <div style={{ fontSize: 12, color: C.brownMed, fontStyle: "italic", borderTop: `1px solid ${C.grayLight}`, paddingTop: 8 }}>{v.where}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
