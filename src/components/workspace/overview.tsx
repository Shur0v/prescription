"use client";

import Link from "next/link";
import { useState } from "react";
import { useWorkspace } from "./provider";
import { card, Action, Icon, Pill, PageHeading, Empty } from "./primitives";
import { dateInput, formatDate, ownPrescriptions } from "@/lib/workspace";
import { CareCenter } from "./care-center";

function Stats() {
  const { state } = useWorkspace();
  const records = ownPrescriptions(state);
  const saved = records.filter(p => p.status === "saved");
  const unique = new Set(records.filter(p => p.patient.name).map(p => p.patient.id || p.patient.name.toLowerCase()));
  return <div className="grid gap-[5px] sm:grid-cols-2 xl:grid-cols-4">{[
    { label: "Prescriptions written", value: saved.length, icon: "file", hint: "Saved across your lifetime" },
    { label: "Patients cared for", value: unique.size, icon: "users", hint: "Unique patient records" },
    { label: "Shared with patients", value: saved.filter(p => p.deliveries.length).length, icon: "send", hint: "Copies in this local demo" },
    { label: "Drafts to finish", value: records.filter(p => p.status === "draft").length, icon: "edit", hint: "Ready when you are" },
  ].map(stat => <div key={stat.label} className={`${card} flex min-h-[190px] flex-col justify-between p-6`}><div className="flex items-start justify-between gap-4"><p className="max-w-[130px] text-sm leading-tight">{stat.label}</p><Icon name={stat.icon} size={22}/></div><div className="mt-5 flex items-end justify-between gap-3"><p className="text-[64px] leading-[.85] tracking-[-.07em]">{String(stat.value).padStart(2, "0")}</p><span className="max-w-[100px] text-right text-[10px] leading-relaxed text-black/40">{stat.hint}</span></div></div>)}</div>;
}

export function ActivityChart({ large = false }: { large?: boolean }) {
  const { state } = useWorkspace();
  const [range, setRange] = useState(7);
  const [hover, setHover] = useState<number | null>(null);
  const records = ownPrescriptions(state).filter(p => p.status === "saved");
  const bucketCount = range === 90 ? 12 : range === 30 ? 10 : 7;
  const buckets = Array.from({ length: bucketCount }, (_, i) => {
    const end = new Date(); end.setDate(end.getDate() - Math.floor((bucketCount - 1 - i) * range / bucketCount));
    const start = new Date(); start.setDate(start.getDate() - Math.floor((bucketCount - i) * range / bucketCount) + 1);
    return { label: formatDate(dateInput(end), { day: "numeric", month: "short" }), count: records.filter(p => p.date >= dateInput(start) && p.date <= dateInput(end)).length };
  });
  const max = Math.max(3, ...buckets.map(b => b.count));
  return <section className={`${card} min-w-0 p-6 md:p-7`}><div className="flex flex-wrap items-center justify-between gap-4"><div><Pill>Practice activity</Pill><h2 className="mt-4 text-[28px] leading-none tracking-[-.05em]">A rhythm of better care.</h2></div><div className="flex rounded-full border border-black/10 p-1">{[[7, "7 days"], [30, "30 days"], [90, "90 days"]].map(([value, text]) => <button type="button" key={value} onClick={() => setRange(Number(value))} aria-pressed={range === value} className={`rounded-full px-3 py-2 text-[10px] ${range === value ? "bg-ink text-white" : "text-black/40"}`}>{text}</button>)}</div></div>
    <div className="mt-6 flex items-end gap-2"><span className="text-[46px] leading-none tracking-[-.06em]">{buckets.reduce((sum, item) => sum + item.count, 0)}</span><span className="pb-1 text-xs text-black/40">prescriptions in this period</span></div>
    <div className={`relative mt-6 flex gap-2 ${large ? "h-[280px]" : "h-[200px]"}`} role="img" aria-label={`Prescription activity over ${range} days: ${buckets.map(b => `${b.label}: ${b.count}`).join(", ")}`}>
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-6">{[max, Math.round(max / 2), 0].map((n, i) => <div key={i} className="flex items-center gap-2 text-[9px] text-black/25"><span className="w-2">{n}</span><span className="grow border-t border-dashed border-black/10"/></div>)}</div>
      <div className="relative flex w-full items-end justify-between gap-2 pb-6 pl-5">{buckets.map((b, i) => <button type="button" key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => setHover(hover === i ? null : i)} aria-label={`${b.label}: ${b.count} prescriptions`} className="relative flex h-full min-w-0 flex-1 items-end"><span className={`w-full rounded-t-[8px] transition-colors ${i === hover || i === buckets.length - 1 ? "bg-accent" : "bg-ink/10 hover:bg-ink/20"}`} style={{ height: Math.max(4, b.count / max * 100) + "%" }}/><span className="absolute top-full left-1/2 mt-2 w-max -translate-x-1/2 text-[8px] text-black/40">{b.label}</span>{hover === i && <span className="absolute top-0 left-1/2 z-10 w-max -translate-x-1/2 rounded-lg bg-ink px-2 py-1.5 text-[10px] text-white">{b.count} saved</span>}</button>)}</div>
    </div>
  </section>;
}

function StatusSummary() {
  const { state } = useWorkspace();
  const records = ownPrescriptions(state);
  const drafts = records.filter(p => p.status === "draft").length;
  const percent = records.length ? (records.length - drafts) / records.length : 0;
  return <section className={`${card} flex flex-col p-6 md:p-7`}><Pill>At a glance</Pill><h2 className="mt-4 text-[28px] tracking-[-.05em]">Every note, accounted for.</h2><div className="relative mx-auto my-7 size-[170px]"><svg viewBox="0 0 180 180" className="-rotate-90"><circle cx="90" cy="90" r="74" stroke="#f1f1f1" strokeWidth="21" fill="none"/><circle cx="90" cy="90" r="74" stroke="#ffd80c" strokeWidth="21" fill="none" strokeDasharray={`${percent * 465} 465`} strokeLinecap="round"/></svg><div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-[46px] tracking-[-.06em]">{records.length}</span><span className="mt-1 text-[10px] text-black/40">total records</span></div></div><div className="mt-auto space-y-3 text-xs"><div className="flex items-center justify-between"><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-accent"/>Saved prescriptions</span><span>{records.length - drafts}</span></div><div className="flex items-center justify-between"><span className="flex items-center gap-2"><i className="size-2 rounded-full bg-black/10"/>In progress</span><span>{drafts}</span></div></div><Link href="/dashboard/prescriptions" className="mt-6 flex items-center justify-between border-t border-black/10 pt-4 text-[11px]">Explore all prescriptions<Icon name="arrow" size={15}/></Link></section>;
}

function Recent() {
  const { state } = useWorkspace();
  const records = [...ownPrescriptions(state)].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
  return <section className={`${card} overflow-hidden p-6 md:p-7`}><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><Pill>Latest in your practice</Pill><h2 className="mt-4 text-[28px] tracking-[-.05em]">Pick up where you left off.</h2></div><Action href="/dashboard/prescriptions" secondary>View all <Icon name="arrow" size={14}/></Action></div>{records.length ? <div className="divide-y divide-black/10">{records.map(p => <Link key={p.id} href={`/dashboard/prescriptions/${p.id}`} className="grid grid-cols-[1fr_auto] items-center gap-4 py-4 sm:grid-cols-[1.2fr_1fr_auto_auto]"><div className="flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-black/5 text-xs">{p.patient.name.split(" ").map(w => w[0]).slice(0, 2).join("") || "—"}</span><span className="text-sm">{p.patient.name || "Untitled patient"}<span className="mt-1.5 block text-[10px] text-black/40">{p.id}</span></span></div><span className="hidden text-xs text-black/45 sm:block">{formatDate(p.date)}</span><Pill accent={p.status === "saved"}>{p.status === "saved" ? "Saved" : "Draft"}</Pill><Icon name="arrow" size={16} className="hidden sm:block"/></Link>)}</div> : <Empty title="Your first prescription starts here" description="Create your first record and keep your practice moving." action={<Action href="/dashboard/prescriptions/new">New prescription</Action>}/>}</section>;
}

export function Overview() {
  const { state } = useWorkspace();
  return <>
    <div className="grid gap-[5px] xl:grid-cols-[minmax(0,1fr)_300px]"><section className={`${card} flex flex-col justify-between p-6 md:p-8`}><div className="flex flex-wrap items-center justify-between gap-3"><Pill>Your day, thoughtfully arranged</Pill><span className="text-[10px] text-black/45">{formatDate(dateInput(), { weekday: "long", day: "numeric", month: "long" })}</span></div><div className="mt-8"><p className="mb-4 text-sm text-black/45">Welcome back, {state.profile.name}.</p><h1 className="text-[48px] leading-[.92] tracking-[-.07em] md:text-[72px]">A little more care.<br/><span className="text-black/35">A little less paperwork.</span></h1></div><p className="mt-6 max-w-md text-xs leading-relaxed text-black/45">A clear space for your prescriptions, your patients, and everything that makes your practice yours.</p></section><Link href="/dashboard/prescriptions/new" className="group flex min-h-[230px] flex-col justify-between rounded-[20px] bg-accent p-7"><div className="flex justify-between"><span className="text-[10px] tracking-[.08em] uppercase">Ready when you are</span><Icon name="arrow" size={24}/></div><div><h2 className="mt-9 text-[36px] leading-[.95] tracking-[-.06em]">Your next<br/>prescription<br/>starts here.</h2><span className="mt-6 flex items-center gap-2 text-xs"><span className="flex size-8 items-center justify-center rounded-full border border-black/30"><Icon name="plus" size={18}/></span>New prescription</span></div></Link></div>
    <Stats/>
    <CareCenter/>
    <div className="grid gap-[5px] xl:grid-cols-[minmax(0,1fr)_320px]"><ActivityChart/><StatusSummary/></div>
    <Recent/>
    <div className="grid gap-[5px] md:grid-cols-3">{[{ title: "Make it your own.", detail: "Your hospital. Your identity. Your prescription.", href: "/dashboard/templates", icon: "edit", tag: "Prescription editor" }, { title: "People, not paperwork.", detail: "Patient details and their history, in one place.", href: "/dashboard/patients", icon: "users", tag: "Patient directory" }, { title: "See the bigger picture.", detail: "Follow your practice from your very first day.", href: "/dashboard/analytics", icon: "chart", tag: "Practice insights" }].map(item => <Link key={item.href} href={item.href} className={`${card} group p-6 transition-colors hover:bg-accent`}><div className="flex justify-between gap-3"><Pill>{item.tag}</Pill><Icon name={item.icon}/></div><h2 className="mt-9 text-[28px] leading-none tracking-[-.05em]">{item.title}</h2><p className="mt-3 text-xs leading-relaxed text-black/45">{item.detail}</p><Icon name="arrow" className="mt-7"/></Link>)}</div>
  </>;
}

export function Analytics() {
  const { state } = useWorkspace();
  const records = ownPrescriptions(state).filter(p => p.status === "saved");
  const first = [...records].sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
  const days = Math.max(1, Math.ceil((Date.now() - new Date(state.joinedAt).getTime()) / 86400000));
  const followUps = records.filter(p => p.followUp && p.followUp >= dateInput()).sort((a, b) => a.followUp.localeCompare(b.followUp));
  return <><PageHeading eyebrow="Your lifetime, at a glance" title="Small moments. Real progress." description="Track the work you have saved, the people you have helped, and the rhythm of your practice." action={<Action onClick={() => { const rows = [["ID", "Patient", "Date", "Status", "Patient ID"], ...records.map(p => [p.id, p.patient.name, p.date, p.status, p.patient.id])]; const csv = rows.map(row => row.map(v => `"${v.replaceAll('"', '""')}"`).join(",")).join("\n"); const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); const a = document.createElement("a"); a.href = url; a.download = "practice-insights.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }} secondary><Icon name="download" size={16}/>Export report</Action>}/><Stats/><ActivityChart large/><div className="grid gap-[5px] md:grid-cols-3">{[{ label: "Your journey began", value: formatDate(state.joinedAt), detail: `${days} days of building your practice` }, { label: "First saved prescription", value: first ? formatDate(first.date) : "Not yet", detail: first ? first.patient.name : "Your first record is waiting to be written" }, { label: "Prescriptions this month", value: String(records.filter(p => p.date.startsWith(dateInput().slice(0, 7))).length), detail: "Based on your saved records" }].map(item => <div key={item.label} className={`${card} p-7`}><p className="text-[11px] text-black/45">{item.label}</p><p className="mt-7 text-[32px] tracking-[-.05em]">{item.value}</p><p className="mt-3 text-xs leading-relaxed text-black/45">{item.detail}</p></div>)}</div><div className={`${card} p-7`}><Pill>Next steps</Pill><h2 className="mt-4 text-[28px] tracking-[-.05em]">Upcoming follow-ups</h2>{followUps.length ? <div className="mt-5 divide-y divide-black/10">{followUps.map(p => <Link href={`/dashboard/prescriptions/${p.id}`} key={p.id} className="flex justify-between gap-5 py-4 text-sm"><span>{p.patient.name}</span><span>{formatDate(p.followUp)} ↗</span></Link>)}</div> : <p className="mt-5 text-sm leading-relaxed text-black/45">No follow-ups scheduled. Add a follow-up date when writing a prescription to see it here.</p>}</div></>;
}
