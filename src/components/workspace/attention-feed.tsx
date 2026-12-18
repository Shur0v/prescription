"use client";

import Link from "next/link";
import { getPractice, moduleSpecs, type ModuleKey } from "@/lib/practice";
import { dateInput } from "@/lib/workspace";
import { useWorkspace } from "./provider";
import { Icon, Pill } from "./primitives";

export function AttentionFeed({ onNavigate }: { onNavigate: () => void }) {
  const { state } = useWorkspace(); const p = getPractice(state);
  const items = [
    ...p.appointments.filter(r => r.status === "Requested").map(r => ({ title: `Visit request: ${r.title}`, href: `/dashboard/appointments?q=${encodeURIComponent(r.title)}`, icon: "calendar", id: r.id })),
    ...p.messages.filter(r => r.data.sender === "Patient" && r.status === "Sent locally").map(r => ({ title: `Patient message: ${r.title}`, href: `/dashboard/messages?q=${encodeURIComponent(r.title)}`, icon: "mail", id: r.id })),
    ...p.investigations.filter(r => r.status === "Result available").map(r => ({ title: `Result to review: ${r.title}`, href: `/dashboard/investigations?q=${encodeURIComponent(r.title)}`, icon: "lab", id: r.id })),
    ...p.tasks.filter(r => r.date <= dateInput() && !["Completed", "Cancelled"].includes(r.status)).map(r => ({ title: `Task due: ${r.title}`, href: `/dashboard/tasks?q=${encodeURIComponent(r.title)}`, icon: "check", id: r.id })),
  ];
  return <div className="my-6 rounded-[16px] bg-black/5 p-4"><Pill>Needs your attention · {items.length}</Pill>{items.length ? <div className="mt-3 divide-y divide-black/10">{items.slice(0, 8).map(item => <Link href={item.href} key={item.id} onClick={onNavigate} className="flex items-center justify-between gap-4 py-4 text-sm"><span className="flex items-center gap-3"><Icon name={item.icon} size={18}/>{item.title}</span><Icon name="arrow" size={15}/></Link>)}</div> : <p className="mt-4 text-xs leading-relaxed text-black/45">No outstanding local requests, messages, reviews, or tasks due.</p>}<p className="mt-3 text-[10px] text-black/40">In-app demo activity only. No external notification is sent.</p></div>;
}

export function PracticeSearchResults({ query, onNavigate }: { query: string; onNavigate: () => void }) {
  const { state } = useWorkspace(); const p = getPractice(state);
  if (!query.trim()) return null;
  const hits = (Object.keys(moduleSpecs) as ModuleKey[]).flatMap(key => p[key].filter(r => `${r.title} ${r.patientId} ${r.id}`.toLowerCase().includes(query.toLowerCase())).map(record => ({ key, record }))).slice(0, 6);
  return <>{hits.map(({ key, record }) => <Link href={`/dashboard/${key}?q=${encodeURIComponent(record.title)}`} key={record.id} onClick={onNavigate} className="flex items-center justify-between gap-3 rounded-xl border border-black/10 p-4 hover:bg-accent"><span className="text-sm">{record.title}<span className="mt-2 block text-[10px] text-black/40">{moduleSpecs[key].eyebrow} · {record.patientId || "Practice record"}</span></span><Icon name={moduleSpecs[key].icon} size={17}/></Link>)}</>;
}
