import { C, HF } from "../data/rubric.js";
import { toneFor, fmt } from "../scoring.js";

const TONE = {
  green: { color: C.green, bg: C.greenLight },
  warning: { color: C.warning, bg: C.warningLight },
  danger: { color: C.danger, bg: C.dangerLight },
  gray: { color: C.gray, bg: C.grayLight },
};

/** Colour pair for a tone name ("green" | "warning" | "danger" | "gray"). */
export const toneColors = (tone) => TONE[tone] || TONE.gray;

export function ScoreBar({ score, max, label, open }) {
  const pct = max > 0 ? (score / max) * 100 : 0;
  const { color, bg } = toneColors(toneFor(pct));
  const openTag = open > 0 ? ` · ${open} open` : "";
  return (
    <div style={{ marginBottom: 8 }}>
      {label && (
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 13, color: C.gray }}>
          <span>{label}</span>
          <span><span style={{ fontWeight: 700, color }}>{fmt(score)}/{fmt(max)}</span><span style={{ fontSize: 11 }}>{openTag}</span></span>
        </div>
      )}
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}
        style={{ height: 8, borderRadius: 4, background: bg, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 4, background: color, transition: "width 0.5s ease" }} />
      </div>
    </div>
  );
}

export function NavTab({ label, active, onClick, icon }) {
  return (
    <button type="button" onClick={onClick} aria-current={active ? "page" : undefined} style={{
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

export function Card({ children, style, highlight, className }) {
  return (
    <div className={className} style={{
      background: C.white, border: `1px solid ${highlight ? C.accent : "#e5e7eb"}`,
      borderRadius: 8, padding: 20,
      boxShadow: highlight ? `0 0 0 2px ${C.accentLight}` : "0 1px 3px rgba(0,0,0,0.05)",
      transition: "all 0.2s ease", ...style,
    }}>{children}</div>
  );
}

export function Pill({ selected, color, bg, children, onClick, title, dashed }) {
  return (
    <button type="button" onClick={onClick} title={title} aria-pressed={!!selected} style={{
      padding: "6px 14px", borderRadius: 20,
      border: `2px ${dashed ? "dashed" : "solid"} ${selected ? color : C.grayMed}`, background: selected ? bg : C.white,
      color: selected ? color : dashed ? C.gray : C.dark, fontSize: 13, cursor: "pointer",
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

/** Small uppercase label used above form controls. */
export function FieldLabel({ children, htmlFor }) {
  return <label htmlFor={htmlFor} style={{ fontSize: 12, color: C.gray, display: "block", marginBottom: 4, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>{children}</label>;
}

export const btnPrimary = {
  padding: "8px 16px", borderRadius: 6, border: `1.5px solid ${C.accent}`,
  background: C.accent, color: C.white, fontSize: 13, fontWeight: 700, cursor: "pointer",
};
export const btnSecondary = {
  padding: "8px 16px", borderRadius: 6, border: `1px solid ${C.grayMed}`,
  background: C.white, color: C.dark, fontSize: 13, cursor: "pointer",
};
