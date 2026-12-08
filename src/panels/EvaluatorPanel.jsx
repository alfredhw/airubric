import { useRef, useState } from "react";
import { C, HF, LAYERS, SCENARIOS, DEFAULT_MULTIPLIERS, DUE_DILIGENCE, CHECKLIST_STATUSES } from "../data/rubric.js";
import { Card, Pill, ScoreBar, SectionTitle, SectionDesc, FieldLabel, btnPrimary, btnSecondary, toneColors } from "../components/primitives.jsx";
import {
  resolveWeighting, questionMultiplier, effectiveMax, effectiveScore,
  layerScore, totalScore, totalQuestionCount, answerCounts, vendorQuestions,
  fmt, verdictFor, parseImport, UNKNOWN, isUnknown, isAnswered,
} from "../scoring.js";
import {
  buildExportPayload, downloadJSON, buildMarkdown, downloadMarkdown,
  buildVendorQuestionsMarkdown, sanitizeFilename,
} from "../exporters.js";
import { buildShareUrl } from "../share.js";

export default function EvaluatorPanel({
  answers, setAnswers,
  notes, setNotes,
  toolName, setToolName,
  scenarioId, setScenarioId,
  multipliers, setMultipliers,
  checklist, setChecklist,
  onImported,
}) {
  const [activeLayer, setActiveLayer] = useState("source");
  const [showWhy, setShowWhy] = useState({});
  const [showNotesFor, setShowNotesFor] = useState({});
  const [showMultControls, setShowMultControls] = useState(false);
  const [showChecklistNotes, setShowChecklistNotes] = useState({});
  const [flash, setFlash] = useState(null);
  const [shareUrl, setShareUrl] = useState(null);
  const fileInputRef = useRef(null);

  const weighting = resolveWeighting(scenarioId, multipliers);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId);

  const handleAnswer = (qId, optionIdx) => setAnswers({ ...answers, [qId]: optionIdx });
  const handleNote = (qId, text) => setNotes({ ...notes, [qId]: text });
  const setChecklistItem = (id, patch) => setChecklist({ ...checklist, [id]: { status: "", note: "", ...(checklist[id] || {}), ...patch } });

  const total = totalScore(answers, weighting);
  const counts = answerCounts(answers);
  const totalQs = totalQuestionCount();
  const allTouched = counts.untouched === 0;
  const verdict = allTouched && total.max > 0 ? verdictFor((total.score / total.max) * 100, C) : null;
  const vq = vendorQuestions(answers, checklist);
  const exportArgs = { toolName, answers, notes, scenarioId, weighting, checklist };
  const canExport = counts.answered + counts.unknown > 0;

  const say = (msg) => { setFlash(msg); setTimeout(() => setFlash(null), 2500); };

  const resetEverything = () => {
    if (confirm("Clear all answers, notes, checklist, and tool name?")) {
      setAnswers({}); setNotes({}); setToolName(""); setChecklist({});
    }
  };

  const doExportJSON = () => downloadJSON(buildExportPayload(exportArgs), `airubric-${sanitizeFilename(toolName)}.json`);
  const doExportMD = () => downloadMarkdown(buildMarkdown(exportArgs), `airubric-${sanitizeFilename(toolName)}.md`);
  const copyText = async (text, label) => {
    try { await navigator.clipboard.writeText(text); say(`${label} copied to clipboard.`); }
    catch { say("Clipboard copy failed. Use the download button instead."); }
  };
  const doCopyMD = () => copyText(buildMarkdown(exportArgs), "Markdown");
  const doCopyVendor = () => copyText(buildVendorQuestionsMarkdown(exportArgs), "Vendor questions");
  const doShare = async () => {
    const url = await buildShareUrl({ toolName, answers, notes, scenarioId, multipliers, checklist });
    setShareUrl(url);
    copyText(url, "Share link");
  };

  const doImport = async (file) => {
    if (!file) return;
    const result = parseImport(await file.text());
    if (!result.ok) { alert(result.error); return; }
    const hasWork = counts.answered + counts.unknown > 0 || Object.keys(notes).length > 0;
    if (hasWork && !confirm(`Replace the current evaluation with "${result.state.toolName || file.name}"?`)) return;
    const s = result.state;
    setAnswers(s.answers); setNotes(s.notes); setToolName(s.toolName);
    setScenarioId(s.scenarioId); setMultipliers(s.multipliers); setChecklist(s.checklist);
    onImported?.();
    say(`Imported ${s.toolName || file.name}.`);
  };

  return (
    <div>
      <SectionTitle>Evaluate a Tool</SectionTitle>
      <SectionDesc>Walk through each layer, answer the questions, and leave notes where context matters. Not sure about something? Say so, and it becomes a question for the vendor instead of a mark against the tool. Picking a role below applies that role's weight preset.</SectionDesc>

      {/* Tool name + Scenario + Multipliers */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
          <div>
            <FieldLabel htmlFor="eval-tool-name">Tool name</FieldLabel>
            <input id="eval-tool-name" type="text" value={toolName} onChange={(e) => setToolName(e.target.value)} placeholder="e.g. Scite, Elicit, SciSpace…" style={{ width: "100%", padding: "8px 12px", border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 14, outline: "none" }} />
          </div>
          <div>
            <FieldLabel htmlFor="eval-scenario">Scenario / weight preset</FieldLabel>
            <select id="eval-scenario" value={scenarioId || ""} onChange={(e) => setScenarioId(e.target.value || null)} style={{ width: "100%", padding: "8px 12px", border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 14, outline: "none", background: C.white }}>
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
                {weighting.uniformPriority ? (
                  <>All layers are priorities for this role, so only key questions shift the score. Key questions <strong>×{fmt(weighting.multipliers.keyQuestion)}</strong></>
                ) : (
                  <>Priority layers ({scenario.priorities.map((p) => LAYERS.find((l) => l.id === p).label).join(", ")}) <strong>×{fmt(weighting.multipliers.priorityLayer)}</strong>
                  {"  ·  "}
                  Key questions <strong>×{fmt(weighting.multipliers.keyQuestion)}</strong></>
                )}
              </span>
              <button type="button" onClick={() => setShowMultControls(!showMultControls)} aria-expanded={showMultControls} style={{
                padding: "4px 10px", borderRadius: 6, border: `1px solid ${C.grayMed}`, background: C.white, color: C.gray, fontSize: 12, cursor: "pointer",
              }}>{showMultControls ? "Hide" : "Tune"} multipliers</button>
            </div>
            {showMultControls && (
              <div style={{ marginTop: 12, display: "flex", gap: 20, flexWrap: "wrap" }}>
                <MultSlider
                  label="Priority-layer multiplier"
                  value={weighting.multipliers.priorityLayer}
                  disabled={weighting.uniformPriority}
                  hint={weighting.uniformPriority ? "No effect for this role: every layer is a priority." : null}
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
      <div className="no-print" role="tablist" aria-label="Rubric layers" style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {LAYERS.map((layer) => {
          const s = layerScore(layer.id, answers, weighting);
          const active = activeLayer === layer.id;
          return (
            <button type="button" role="tab" aria-selected={active} key={layer.id} onClick={() => setActiveLayer(layer.id)} style={{
              display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
              border: `1.5px solid ${active ? C.accent : C.grayMed}`, borderRadius: 8,
              background: active ? C.accentLight : C.white, color: active ? C.accentDark : C.dark,
              fontFamily: HF, fontSize: 13, fontWeight: active ? 700 : 400, cursor: "pointer",
            }}>
              {layer.icon} {layer.label}
              {(s.score > 0 || s.open > 0) && <span style={{ fontSize: 11, color: C.gray, marginLeft: 4 }}>{fmt(s.score)}/{fmt(s.max)}{s.open > 0 ? ` · ${s.open} open` : ""}</span>}
            </button>
          );
        })}
      </div>

      {/* Question cards — every layer is rendered so Print captures all of them;
          only the active layer is visible on screen. */}
      {LAYERS.map((layer) => {
        const isActive = layer.id === activeLayer;
        return (
          <Card key={layer.id} className={isActive ? undefined : "print-only"} style={{ marginBottom: isActive ? 0 : 20 }}>
            <div style={{ marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 22 }}>{layer.icon}</span>
              <span style={{ fontFamily: HF, fontSize: 17, color: C.dark, fontWeight: 700 }}>{layer.label}</span>
              {weighting.priorityLayers.has(layer.id) && !weighting.uniformPriority && (
                <span style={{ fontSize: 10, fontWeight: 700, color: C.accentDark, background: C.accentLight, padding: "2px 8px", borderRadius: 10, letterSpacing: "0.04em", textTransform: "uppercase" }}>
                  Priority ×{fmt(weighting.multipliers.priorityLayer)}
                </span>
              )}
            </div>

            {layer.questions.map((q, qi) => {
              const mult = questionMultiplier(q.id, layer.id, weighting);
              const isKey = weighting.keyQuestions.has(q.id);
              const whyOpen = !!showWhy[q.id];
              const notesOpen = !!showNotesFor[q.id] || !!notes[q.id];
              const maxPts = effectiveMax(q, layer.id, weighting);
              const current = answers[q.id];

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
                    {(q.why || q.where) && (
                      <button type="button" onClick={() => setShowWhy({ ...showWhy, [q.id]: !whyOpen })} aria-expanded={whyOpen} aria-label="Why this matters and where to look" title="Why this matters, and where to look" style={{
                        flexShrink: 0, width: 22, height: 22, borderRadius: "50%", border: `1px solid ${C.grayMed}`, background: whyOpen ? C.accentLight : C.white, color: C.gray, fontSize: 12, cursor: "pointer", lineHeight: 1,
                      }}>?</button>
                    )}
                  </div>
                  {q.hint && <div style={{ fontSize: 12, color: C.brownMed, marginBottom: 8, lineHeight: 1.4, fontStyle: "italic" }}>{q.hint}</div>}
                  {whyOpen && (
                    <div style={{ fontSize: 12, color: C.dark, marginBottom: 10, padding: 10, background: C.accentLight, borderRadius: 6, borderLeft: `3px solid ${C.accent}`, lineHeight: 1.5 }}>
                      {q.why && <div><strong>Why this matters:</strong> {q.why}</div>}
                      {q.where && <div style={{ marginTop: q.why ? 6 : 0 }}><strong>Where to look:</strong> {q.where}</div>}
                    </div>
                  )}

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                    {q.options.map((opt, oi) => {
                      const selected = current === oi;
                      const w = q.weights[oi];
                      const { color, bg } = toneColors(w >= 3 ? "green" : w >= 1 ? "warning" : "danger");
                      return (
                        <Pill key={oi} selected={selected} color={color} bg={bg} onClick={() => handleAnswer(q.id, oi)}
                          title={`${opt} — ${fmt(w * mult)} of ${fmt(maxPts)} points`}>
                          {opt}
                        </Pill>
                      );
                    })}
                    <Pill dashed selected={isUnknown(current)} color={C.gray} bg={C.grayLight} onClick={() => handleAnswer(q.id, UNKNOWN)}
                      title="Leave this out of the score and add it to the questions for the vendor">
                      Not sure yet
                    </Pill>
                    {isUnknown(current) && <span style={{ fontSize: 11, color: C.gray, marginLeft: 4 }}>excluded from score · on the vendor list</span>}
                    {isAnswered(current) && (
                      <span style={{ fontSize: 11, color: C.gray, marginLeft: 4 }}>
                        = {fmt(effectiveScore(q, layer.id, current, weighting))}/{fmt(maxPts)} pts
                      </span>
                    )}
                    <button type="button" onClick={() => setShowNotesFor({ ...showNotesFor, [q.id]: !notesOpen })} style={{
                      marginLeft: "auto", padding: "4px 10px", borderRadius: 6, border: `1px dashed ${C.grayMed}`, background: C.white, color: C.gray, fontSize: 12, cursor: "pointer",
                    }}>{notes[q.id] ? "✎ edit note" : notesOpen ? "hide note" : "+ add note"}</button>
                  </div>

                  {notesOpen && (
                    <textarea
                      aria-label={`Notes for: ${q.text}`}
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
        );
      })}

      {/* Due-diligence checklist (unscored) */}
      <div style={{ marginTop: 20 }}>
        <Card>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
            <span style={{ fontFamily: HF, fontSize: 15, color: C.dark, fontWeight: 700 }}>Due diligence</span>
            <span style={{ fontSize: 10, fontWeight: 700, color: C.brownMed, background: C.goldLight, border: `1px solid ${C.goldDark}`, padding: "2px 8px", borderRadius: 10, letterSpacing: "0.04em", textTransform: "uppercase" }}>Unscored</span>
          </div>
          <div style={{ fontSize: 12, color: C.gray, marginBottom: 14, lineHeight: 1.5 }}>
            Procurement questions that sit outside the three layers. They never change the score, but they ride along in exports, and anything marked "Need to ask" joins the vendor list.
          </div>
          {DUE_DILIGENCE.map((d, i) => {
            const c = checklist[d.id] || {};
            const noteOpen = !!showChecklistNotes[d.id] || !!c.note;
            return (
              <div key={d.id} style={{ padding: "12px 0", borderTop: i > 0 ? `1px solid ${C.grayLight}` : "none" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <span style={{ fontSize: 18, lineHeight: 1.2 }}>{d.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, color: C.dark, fontWeight: 700, marginBottom: 2 }}>{d.label}</div>
                    <div style={{ fontSize: 13, color: C.dark, lineHeight: 1.5 }}>{d.question}</div>
                    <div style={{ fontSize: 12, color: C.brownMed, marginTop: 4, lineHeight: 1.4, fontStyle: "italic" }}>Where to look: {d.where}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 8 }}>
                      {CHECKLIST_STATUSES.map((s) => {
                        const { color, bg } = toneColors(s.tone);
                        const selected = c.status === s.id;
                        return (
                          <Pill key={s.id} selected={selected} color={color} bg={bg} dashed={s.id === "ask"}
                            onClick={() => setChecklistItem(d.id, { status: selected ? "" : s.id })}>
                            {s.label}
                          </Pill>
                        );
                      })}
                      <button type="button" onClick={() => setShowChecklistNotes({ ...showChecklistNotes, [d.id]: !noteOpen })} style={{
                        marginLeft: "auto", padding: "4px 10px", borderRadius: 6, border: `1px dashed ${C.grayMed}`, background: C.white, color: C.gray, fontSize: 12, cursor: "pointer",
                      }}>{c.note ? "✎ edit note" : noteOpen ? "hide note" : "+ add note"}</button>
                    </div>
                    {noteOpen && (
                      <textarea
                        aria-label={`Notes for: ${d.label}`}
                        value={c.note || ""}
                        onChange={(e) => setChecklistItem(d.id, { note: e.target.value })}
                        placeholder="What you found, or a link to the policy page."
                        rows={2}
                        style={{ marginTop: 8, width: "100%", padding: 10, border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 13, fontFamily: "inherit", outline: "none", resize: "vertical", boxSizing: "border-box" }}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      </div>

      {/* Score summary */}
      <div style={{ marginTop: 20 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 12, flexWrap: "wrap" }}>
            <div style={{ fontFamily: HF, fontSize: 15, color: C.dark, fontWeight: 700 }}>
              {toolName ? `Score: ${toolName}` : "Score Summary"}
            </div>
            <div style={{ fontSize: 12, color: C.gray }}>
              {counts.answered}/{totalQs} answered{counts.unknown > 0 ? ` · ${counts.unknown} not sure yet` : ""}{counts.untouched > 0 ? ` · ${counts.untouched} to go` : ""}
            </div>
          </div>
          {LAYERS.map((l) => {
            const s = layerScore(l.id, answers, weighting);
            return <ScoreBar key={l.id} score={s.score} max={s.max} open={s.open} label={`${l.icon} ${l.label}`} />;
          })}
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.grayMed}` }}>
            <ScoreBar score={total.score} max={total.max} open={total.open} label="Overall" />
          </div>
          {verdict && (
            <div style={{ marginTop: 12, padding: 12, borderRadius: 6, background: verdict.bg, border: `1px solid ${verdict.color}`, color: verdict.color, fontSize: 14, fontWeight: 700, textAlign: "center" }}>
              {verdict.text}
              {counts.unknown > 0 && (
                <div style={{ fontSize: 12, fontWeight: 400, marginTop: 4 }}>
                  Based on {counts.answered} of {totalQs} questions. {counts.unknown} still open — see the vendor list below.
                </div>
              )}
            </div>
          )}

          <div className="no-print" style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button type="button" onClick={doExportMD} disabled={!canExport} style={btnPrimary}>⬇ Download Markdown</button>
            <button type="button" onClick={doShare} disabled={!canExport} style={btnSecondary} title="Copy a link that opens this evaluation">🔗 Share link</button>
            <button type="button" onClick={doExportJSON} disabled={!canExport} style={btnSecondary}>⬇ Download JSON</button>
            <button type="button" onClick={doCopyMD} disabled={!canExport} style={btnSecondary}>⧉ Copy Markdown</button>
            <button type="button" onClick={() => fileInputRef.current?.click()} style={btnSecondary} title="Load a JSON file exported from this rubric">⬆ Import JSON</button>
            <input ref={fileInputRef} type="file" accept="application/json,.json" hidden onChange={(e) => { doImport(e.target.files?.[0]); e.target.value = ""; }} />
            <button type="button" onClick={() => window.print()} style={btnSecondary}>🖨 Print</button>
            {canExport && (
              <button type="button" onClick={resetEverything} style={{ ...btnSecondary, marginLeft: "auto", color: C.danger, borderColor: C.danger }}>Reset</button>
            )}
          </div>
          {flash && <div role="status" style={{ marginTop: 10, fontSize: 12, color: C.green }}>{flash}</div>}
          {shareUrl && (
            <div className="no-print" style={{ marginTop: 12, padding: 12, borderRadius: 6, background: C.grayLight }}>
              <label htmlFor="share-url" style={{ fontSize: 12, color: C.gray, fontWeight: 700, display: "block", marginBottom: 4 }}>Share link</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input id="share-url" type="text" readOnly value={shareUrl} onFocus={(e) => e.target.select()}
                  style={{ flex: 1, minWidth: 0, padding: "6px 10px", border: `1px solid ${C.grayMed}`, borderRadius: 6, fontSize: 12, fontFamily: "monospace", background: C.white }} />
                <button type="button" onClick={() => setShareUrl(null)} style={{ ...btnSecondary, padding: "6px 12px" }}>Close</button>
              </div>
              <div style={{ fontSize: 11, color: C.gray, marginTop: 6, lineHeight: 1.5 }}>
                The evaluation, including your notes, is packed into the link itself. Nothing is stored on a server, so anyone with the link can see it. The link is a snapshot: later changes need a new link.
                {shareUrl.length > 2000 && <> <strong style={{ color: C.warning }}>This link is long ({shareUrl.length.toLocaleString()} characters) because of your notes; some email clients may cut it off. Download Markdown or JSON is safer for long notes.</strong></>}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Questions to ask the vendor */}
      <div style={{ marginTop: 20 }}>
        <Card highlight={vq.length > 0}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 4 }}>
            <span style={{ fontFamily: HF, fontSize: 15, color: C.dark, fontWeight: 700 }}>Questions to ask the vendor{vq.length > 0 ? ` (${vq.length})` : ""}</span>
            {vq.length > 0 && <button type="button" onClick={doCopyVendor} className="no-print" style={btnSecondary}>⧉ Copy list</button>}
          </div>
          <div style={{ fontSize: 12, color: C.gray, marginBottom: 12, lineHeight: 1.5 }}>
            Built from anything you marked "Not sure yet", anything that scored at the bottom, and due-diligence items marked "Need to ask." Take it into the demo or the sales call.
          </div>
          {vq.length === 0 ? (
            <div style={{ fontSize: 13, color: C.gray, fontStyle: "italic" }}>Nothing yet. As you answer, open questions and weak spots will collect here.</div>
          ) : (
            <ol style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 10 }}>
              {vq.map((q) => (
                <li key={q.id} style={{ fontSize: 14, color: C.dark, lineHeight: 1.5 }}>
                  {q.ask}
                  <div style={{ fontSize: 11, color: C.brownMed, marginTop: 2 }}>
                    {q.layerIcon} {q.layer} · {q.reason === "unknown" ? "not sure yet" : q.reason === "low" ? "scored low" : "flagged in due diligence"}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}

function MultSlider({ label, value, onChange, disabled, hint }) {
  const id = `mult-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div style={{ minWidth: 200, flex: 1, opacity: disabled ? 0.55 : 1 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: C.gray, display: "block", marginBottom: 4 }}>{label}: <strong style={{ color: C.dark }}>×{(Math.round(value * 10) / 10).toFixed(1)}</strong></label>
      <input
        id={id}
        type="range" min="1" max="3" step="0.1" value={value} disabled={disabled}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ width: "100%" }}
      />
      {hint && <div style={{ fontSize: 11, color: C.brownMed, marginTop: 2 }}>{hint}</div>}
    </div>
  );
}
