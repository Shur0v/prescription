"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { createPortal } from "react-dom";
import { PrescriptionViewport } from "./prescription-viewport";
import { formatDate, sectionNames, type Prescription, type Section } from "@/lib/workspace";

export const paperFont = (font: string) => font === "serif" ? "Georgia, 'Times New Roman', serif" : font === "sans" ? "Arial, Helvetica, sans-serif" : "BDOGrotesk, Arial, sans-serif";

export function PrescriptionPaper({ record, paperRef }: { record: Prescription; paperRef?: RefObject<HTMLElement | null> }) {
  const { template: t, doctor: d, patient: p } = record;
  const vitalText = [record.vitals.bp && `BP ${record.vitals.bp}`, record.vitals.pulse && `Pulse ${record.vitals.pulse}`, record.vitals.temperature && `Temp ${record.vitals.temperature}`, record.vitals.weight && `Weight ${record.vitals.weight}`].filter(Boolean).join("  ·  ");
  const style: CSSProperties = { width: 794, minHeight: t.paper === "letter" ? 1027 : 1123, padding: `${t.margin * 3.78}px`, fontFamily: paperFont(t.font), fontSize: `${t.fontSize * 1.33}px`, lineHeight: 1.6, color: "#171717", background: "white", position: "relative", overflowWrap: "anywhere", borderTop: t.layout === "hospital" ? `14px solid ${t.accent}` : undefined, borderLeft: t.layout === "sidebar" ? `20px solid ${t.accent}` : undefined, boxSizing: "border-box" };
  function section(key: Section) {
    if (key === "vitals" && !vitalText) return null;
    if (key === "complaints" && !record.complaints) return null;
    if (key === "diagnosis" && !record.diagnosis) return null;
    if (key === "advice" && !record.advice && !record.followUp) return null;
    if (key === "medicines" && !record.medicines.some(m => m.name)) return null;
    return <section key={key} style={{ marginTop: 24, breakInside: "avoid" }}><h3 style={{ fontSize: ".7em", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".12em", color: "#666", marginBottom: 10 }}>{sectionNames[key]}</h3>
      {key === "medicines" ? <table style={{ width: "100%", borderCollapse: "collapse", fontSize: ".87em" }}><thead><tr style={{ borderBottom: `2px solid ${t.accent}`, textAlign: "left" }}>{["Medication", "Dose", "Frequency", "Duration"].map(text => <th key={text} style={{ padding: "8px 8px 8px 0", fontWeight: 500 }}>{text}</th>)}</tr></thead><tbody>{record.medicines.filter(m => m.name).map((m, i) => <tr key={m.id} style={{ borderBottom: "1px solid #e8e8e8", breakInside: "avoid" }}><td style={{ padding: "13px 8px 13px 0", width: "42%" }}><strong style={{ fontWeight: 500 }}>{i + 1}. {m.name}</strong>{m.instruction && <small style={{ display: "block", marginTop: 3, color: "#777", fontSize: ".8em" }}>{m.instruction}</small>}</td><td style={{ paddingRight: 8 }}>{m.dose || "—"}</td><td style={{ paddingRight: 8 }}>{m.frequency || "—"}</td><td>{m.duration || "—"}</td></tr>)}</tbody></table> : <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{key === "vitals" ? vitalText : key === "advice" ? <>{record.advice}{record.followUp && <span style={{ display: "block", marginTop: 12, fontWeight: 500 }}>Follow-up: {formatDate(record.followUp)}</span>}</> : record[key]}</p>}
    </section>;
  }
  return <article ref={paperRef} className="prescription-paper" style={style} aria-label={`Prescription for ${p.name || "patient"}`}>
    {t.showBorder && <div aria-hidden="true" style={{ position: "absolute", inset: 20, border: `1px solid ${t.accent}`, pointerEvents: "none" }}/>}
    {t.watermark && <div aria-hidden="true" style={{ position: "absolute", top: "48%", left: "10%", width: "80%", transform: "rotate(-25deg)", textAlign: "center", fontSize: 60, opacity: .035, pointerEvents: "none" }}>{t.watermark}</div>}
    <header style={{ textAlign: t.align, paddingBottom: 26, borderBottom: t.layout === "minimal" ? "1px solid #222" : `3px solid ${t.accent}` }}>
      {t.layout === "hospital" && <p style={{ fontSize: ".78em", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 18 }}>{d.hospital}</p>}
      <div style={{ display: "flex", alignItems: "center", gap: 18, justifyContent: t.align === "center" ? "center" : "space-between", flexDirection: t.align === "center" ? "column" : "row" }}><div>{t.showLogo && d.logo && <img src={d.logo} alt="Hospital logo" style={{ width: 100, height: 50, objectFit: "contain", marginBottom: 10 }}/>}<h2 style={{ margin: 0, fontSize: `${t.headerSize * 1.33}px`, fontWeight: 500, lineHeight: 1.15, letterSpacing: "-.035em" }}>{d.name || "Doctor name"}</h2><p style={{ margin: "8px 0 0", color: "#555", fontSize: ".85em" }}>{d.qualification} · {d.specialty}</p>{d.registration && <p style={{ fontSize: ".7em", color: "#777", marginTop: 4 }}>Registration: {d.registration}</p>}</div>{t.showLogo && !d.logo && <div style={{ width: 58, height: 58, borderRadius: 16, background: t.accent, color: t.accent === "#111111" ? "white" : "#111", display: "flex", justifyContent: "center", alignItems: "center", fontSize: 36, flexShrink: 0 }}>+</div>}</div>
      <div style={{ marginTop: 20, fontSize: ".75em", color: "#777" }}>{t.layout !== "hospital" && <strong style={{ color: "#333", fontWeight: 500 }}>{d.hospital}<br/></strong>}{d.address}<br/>{[d.phone, d.email].filter(Boolean).join(" · ")}</div>
    </header>
    <div style={{ marginTop: 24, paddingBottom: 22, borderBottom: "1px solid #e7e7e7", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20 }}><div><span style={{ fontSize: ".65em", textTransform: "uppercase", color: "#888", letterSpacing: ".1em" }}>Patient</span><p style={{ margin: "3px 0 0", fontSize: "1.05em", fontWeight: 500 }}>{p.name || "Patient name"}</p><p style={{ margin: "3px 0 0", fontSize: ".75em", color: "#777" }}>{[p.age && `${p.age} years`, p.gender, t.showPatientId && p.id && `ID ${p.id}`].filter(Boolean).join(" · ")}</p></div><div style={{ textAlign: "right", fontSize: ".72em", color: "#777" }}><p style={{ margin: 0 }}>{formatDate(record.date)}</p><p style={{ margin: "4px 0 0" }}>{record.id}</p></div></div>
    <div style={{ marginTop: 26, fontFamily: "Georgia, serif", fontSize: 32, lineHeight: 1 }}>℞</div>
    {t.sections.map(section)}
    {t.showSignature && <div style={{ marginTop: 55, marginLeft: "auto", width: 190, textAlign: "center", breakInside: "avoid" }}><p style={{ fontFamily: "Georgia, serif", fontStyle: "italic", fontSize: "1.2em", marginBottom: 8 }}>{d.signature || d.name}</p><p style={{ paddingTop: 10, borderTop: "1px solid #ccc", fontSize: ".65em", color: "#777" }}>Doctor’s signature</p></div>}
    <footer style={{ marginTop: 50, borderTop: "1px solid #e7e7e7", paddingTop: 14, fontSize: ".65em", color: "#888", textAlign: "center", breakInside: "avoid" }}>{t.footer}{record.demo && <p style={{ marginTop: 4 }}>SAMPLE · Fictional demonstration content</p>}</footer>
  </article>;
}

export function PrescriptionPreview({ record, fitViewport = false }: { record: Prescription; fitViewport?: boolean }) {
  return fitViewport ? <PrescriptionViewport record={record}/> : <StaticPrescriptionPreview record={record}/>;
}

function StaticPrescriptionPreview({ record, fitViewport = false }: { record: Prescription; fitViewport?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLElement>(null);
  const [size, setSize] = useState({ scale: .65, height: 1123 });
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      if (stage.current && paper.current) {
        const viewport = fitViewport && matchMedia("(min-width: 75rem)").matches ? stage.current.closest(".panel-reveal") : null;
        const height = paper.current.scrollHeight;
        const heightScale = viewport && viewport.clientHeight > 120 ? Math.max(100, viewport.clientHeight - 85) / height : 1;
        setSize({ scale: Math.min(stage.current.clientWidth / 794, heightScale, 1), height });
      }
    });
    if (stage.current) observer.observe(stage.current);
    if (paper.current) observer.observe(paper.current);
    const viewport = fitViewport ? stage.current?.closest(".panel-reveal") : null;
    if (viewport) observer.observe(viewport);
    return () => observer.disconnect();
  }, [fitViewport]);
  return <div className="prescription-artboard rounded-xl p-3 sm:p-5"><p className="mb-3 text-center text-[9px] leading-relaxed tracking-[.1em] text-black/45 uppercase">{record.template.paper === "letter" ? "US Letter · 215.9 × 279.4 mm" : "A4 · 210 × 297 mm"}</p><div ref={stage} className="w-full min-w-0"><div className="prescription-sheet relative mx-auto bg-white" style={{ width: 794 * size.scale, height: size.height * size.scale }}><div className="absolute top-0 left-0" style={{ transform: `scale(${size.scale})`, transformOrigin: "top left" }}><PrescriptionPaper record={record} paperRef={paper}/></div></div></div></div>;
}

export function PrintDocument({ record }: { record: Prescription | null }) { return record ? createPortal(<div className="prescription-print-root"><style media="print">{`@page { size: ${record.template.paper === "letter" ? "letter" : "A4"} portrait; margin: 0; } .prescription-print-root .prescription-paper { width: ${record.template.paper === "letter" ? "215.9" : "210"}mm !important; min-height: ${record.template.paper === "letter" ? "279.4" : "297"}mm !important; }`}</style><PrescriptionPaper record={record}/></div>, document.body) : null; }
