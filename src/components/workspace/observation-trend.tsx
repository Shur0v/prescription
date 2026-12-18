"use client";

import { useState } from "react";
import { getPractice } from "@/lib/practice";
import { formatDate } from "@/lib/workspace";
import { useWorkspace } from "./provider";
import { Action, card, Pill, Select } from "./primitives";

export function ObservationTrend({ patientId }: { patientId: string }) {
  const { state } = useWorkspace(); const [series, setSeries] = useState("");
  const observations = getPractice(state).health.filter(r => r.patientId === patientId && r.data.category === "Observation" && r.status !== "Entered in error" && r.data.value?.trim() && Number.isFinite(+r.data.value));
  const keys = Array.from(new Set(observations.map(r => `${r.title} · ${r.data.unit || "no unit recorded"}`)));
  const active = keys.includes(series) ? series : keys[0]; const points = observations.filter(r => `${r.title} · ${r.data.unit || "no unit recorded"}` === active).sort((a, b) => a.date.localeCompare(b.date)).slice(-12);
  const values = points.map(r => +r.data.value); const min = Math.min(...values); const max = Math.max(...values); const span = max - min || 1;
  const coords = points.map((r, i) => ({ x: 50 + i * 700 / Math.max(1, points.length - 1), y: 150 - (+r.data.value - min) / span * 110, record: r }));
  return <section className={`${card} p-6`}><div className="flex flex-wrap items-center justify-between gap-5"><div><Pill>Recorded observations</Pill><h2 className="mt-4 text-[28px] tracking-[-.05em]">Their measurements over time.</h2></div>{keys.length > 0 ? <div className="max-w-full"><Select label="Observation series" value={active || ""} onChange={e => setSeries(e.target.value)}>{keys.map(key => <option key={key}>{key}</option>)}</Select></div> : <Action secondary href={`/dashboard/health?patient=${patientId}`}>Record an observation ↗</Action>}</div>{points.length > 0 ? <><svg viewBox="0 0 800 200" role="img" aria-label={`${active}: ${points.map(r => `${r.date}: ${r.data.value}`).join(", ")}`} className="mt-6 w-full"><line x1="50" y1="170" x2="750" y2="170" stroke="#ddd"/><polyline fill="none" stroke="#111" strokeWidth="2" points={coords.map(c => `${c.x},${c.y}`).join(" ")}/>{coords.map(c => <g key={c.record.id}><circle cx={c.x} cy={c.y} r="5" fill="#ffd80c" stroke="#111"/><text x={c.x} y={c.y - 12} textAnchor="middle" fontSize="12">{c.record.data.value}</text><text x={c.x} y="190" textAnchor="middle" fill="#888" fontSize="10">{formatDate(c.record.date, { day: "numeric", month: "short" })}</text></g>)}</svg><p className="mt-3 text-[10px] leading-relaxed text-black/45">Only entries with the same title and unit are plotted. Values are clinician-entered; no ranges, interpretation, or treatment advice are supplied.</p></> : <p className="mt-5 text-sm leading-relaxed text-black/45">Add dated observations with a numeric value and unit to see a matching series here.</p>}</section>;
}
