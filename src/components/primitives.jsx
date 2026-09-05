import { C, HF } from "../data/rubric.js";

export function ScoreBar({ score, max, label }) {
  const pct = max > 0 ? (score / max) * 100 : 0;
  const color = pct >= 70 ? C.green : pct >= 40 ? C.warning : C.danger;
  const bg = pct >= 70 ? C.greenLight : pct >= 40 ? C.warningLight : C.dangerLight;
  const fmt = (n) => (Number.isInteger(n) ? String(n) : (Math.round(n * 10) / 10).toFixed(1));
  return (
    <div style={{ marginBottom: 8 }}>
      {label && (
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 13, color: C.gray }}>
          <span>{label}</span>
          <span style={{ fontWeight: 700, color }}>{fmt(score)}/{fmt(max)}</span>
        </div>
      )}
      <div style={{ height: 8, borderRadius: 4, background: bg, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 4, background: color, transition: "width 0.5s ease" }} />
      </div>
    </div>
  );
}

export function NavTab({ label, active, onClick, icon }) {
  return (
    <button type="button" onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 6, padding: "10px 14px", border: "none",
      borderBottom: active ? `3px solid ${C.accent}` : "3px solid transparent",
      background: active ? "rgba(59,130,246,0.12)" : "transparent",
      color: active ? "#93c5fd" : "rgba(255,255,255,0.55)",
      fontFamily: HF, fontSize: 13, fontWeight: active ? 700 : 400,
      cursor: "pointer", transition: "all 0.2s ease", whiteSpace: "nowrap",
    }}>
      <span style={{ fontSize: 15 }}>{icon}</span> {label}
    </button>
  );
}

export function Card({ children, style, highlight }) {
  return (
    <div style={{
      background: C.white, border: `1px solid ${highlight ? C.accent : "#e5e7eb"}`,
      borderRadius: 8, padding: 20,
      boxShadow: highlight ? `0 0 0 2px ${C.accentLight}` : "0 1px 3px rgba(0,0,0,0.05)",
      transition: "all 0.2s ease", ...style,
    }}>{children}</div>
  );
}

export function Pill({ selected, color, bg, children, onClick, title }) {
  return (
    <button type="button" onClick={onClick} title={title} style={{
      padding: "6px 14px", borderRadius: 20,
      border: `2px solid ${selected ? color : C.grayMed}`, background: selected ? bg : C.white,
      color: selected ? color : C.dark, fontSize: 13, cursor: "pointer",
      fontWeight: selected ? 700 : 400, transition: "all 0.15s",
    }}>{children}</button>
  );
}

export function SectionTitle({ children }) {
  return <h2 style={{ fontFamily: HF, fontSize: 22, color: C.dark, marginBottom: 4, fontWeight: 700 }}>{children}</h2>;
}

export function SectionDesc({ children }) {
  return <p style={{ color: C.gray, fontSize: 14, marginBottom: 20, lineHeight: 1.6 }}>{children}</p>;
}
