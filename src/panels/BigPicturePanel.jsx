import { C, HF, CONSIDERATIONS, FUTURE_VISIONS, INFOLIT } from "../data/rubric.js";
import { Card, SectionTitle, SectionDesc } from "../components/primitives.jsx";

export default function BigPicturePanel() {
  return (
    <div>
      <SectionTitle>Major Considerations</SectionTitle>
      <SectionDesc>Beyond the technical layers, three questions should guide every adoption decision.</SectionDesc>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {CONSIDERATIONS.map((c) => (
          <Card key={c.id}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
              <span style={{ fontSize: 32, lineHeight: 1 }}>{c.icon}</span>
              <div>
                <div style={{ fontFamily: HF, fontSize: 16, color: C.dark, marginBottom: 4, fontWeight: 700 }}>{c.label}</div>
                <p style={{ fontSize: 14, color: C.gray, lineHeight: 1.6, margin: 0 }}>{c.question}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div style={{ marginTop: 32 }} />
      <SectionTitle>Visions of the Future</SectionTitle>
      <SectionDesc>Two trajectories for how AI research tools will evolve—and why one might win.</SectionDesc>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
        {FUTURE_VISIONS.map((f) => (
          <Card key={f.id} highlight={!!f.take}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{f.icon}</div>
            <div style={{ fontFamily: HF, fontSize: 15, color: C.dark, marginBottom: 6, fontWeight: 700 }}>{f.label}</div>
            <p style={{ fontSize: 13, color: C.gray, lineHeight: 1.5, margin: 0 }}>{f.desc}</p>
            {f.take && (
              <div style={{ marginTop: 12, padding: 10, borderRadius: 6, background: C.accentLight, border: `1px solid ${C.accent}`, fontSize: 12, color: C.accentDark, lineHeight: 1.5 }}>
                <strong>Alfred's take:</strong> {f.take}
              </div>
            )}
          </Card>
        ))}
      </div>

      <div style={{ marginTop: 32 }} />
      <SectionTitle>InfoLit of the Future?</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12, marginTop: 14 }}>
        {INFOLIT.map((il) => (
          <Card key={il.id}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{il.icon}</div>
            <div style={{ fontFamily: HF, fontSize: 15, color: C.dark, marginBottom: 6, fontWeight: 700 }}>{il.label}</div>
            <p style={{ fontSize: 13, color: C.dark, lineHeight: 1.5, marginBottom: 8 }}>{il.desc}</p>
            {il.caveat && <p style={{ fontSize: 12, color: C.warning, lineHeight: 1.5, margin: 0, fontStyle: "italic" }}>⚠️ {il.caveat}</p>}
            {il.benefit && <p style={{ fontSize: 12, color: C.green, lineHeight: 1.5, margin: 0, fontStyle: "italic" }}>✅ {il.benefit}</p>}
          </Card>
        ))}
      </div>
    </div>
  );
}
