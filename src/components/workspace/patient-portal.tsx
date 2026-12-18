"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/ui";
import { patientCopies, formatDate, type Prescription } from "@/lib/workspace";
import { exportPrescription } from "@/lib/prescription-pdf";
import { useWorkspace } from "./provider";
import { Brand } from "@/components/brand";
import { Action, card, Empty, Icon, input, Pill } from "./primitives";
import { PrescriptionPreview, PrintDocument } from "./prescription-paper";
import { PortalConnections } from "./portal-connections";

export function PatientPortal() {
  const { state, signOut, notify } = useWorkspace();
  const queryParams = useSearchParams();
  const router = useRouter();
  const isDoctor = state.session?.role === "doctor";
  const patientId = isDoctor ? queryParams.get("id") || "1042" : state.session?.patientId || "1042";
  const patient = state.patients.find(p => p.id === patientId);
  const records = patientCopies(state, patientId).sort((a, b) => b.date.localeCompare(a.date));
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Prescription | null>(null);
  const [printRecord, setPrintRecord] = useState<Prescription | null>(null);
  const [busy, setBusy] = useState(false);
  async function download(record: Prescription) { setBusy(true); try { await exportPrescription(record); notify("Your prescription PDF has been downloaded."); } catch { notify("PDF export failed. Please try again."); } finally { setBusy(false); } }
  return <>
    <div className="workspace-shell mx-auto min-h-dvh max-w-[1500px] space-y-[5px] p-2.5">
      <header className={`${card} flex flex-wrap items-center justify-between gap-5 px-6 py-5`}><Link href="/" aria-label="Prescribe landing page"><Brand/></Link><div className="flex items-center gap-3"><Pill>{isDoctor ? "Patient preview" : "Your patient space"}</Pill>{isDoctor ? <Action href="/dashboard" secondary><Icon name="back" size={16}/>Doctor workspace</Action> : <button type="button" aria-label="Logout" onClick={() => { signOut(); }} className="rounded-xl border border-black/15 p-3"><Icon name="logout" size={17}/></button>}</div></header>
      <main id="main" className="space-y-[5px]"><div className="grid gap-[5px] lg:grid-cols-[minmax(0,1fr)_340px]"><section className={`${card} p-7 md:p-10`}><Pill>Your care, all together</Pill><p className="mt-9 text-sm text-black/45">Hello, {patient?.name || state.session?.name || "there"}.</p><h1 className="mt-5 text-[50px] leading-[.92] tracking-[-.07em] md:text-[76px]">A clear view.<br/><span className="text-black/35">Of your care.</span></h1><p className="mt-6 max-w-md text-sm leading-relaxed text-black/45">Your doctor’s prescriptions, ready whenever you need them. View, download, or print your own copy.</p></section><section className="flex flex-col justify-between rounded-[20px] bg-accent p-7"><div className="flex justify-between"><span className="text-[11px] tracking-[.08em] uppercase">Your patient ID</span><Icon name="users" size={25}/></div><div className="mt-7"><p className="text-[88px] leading-none tracking-[-.08em]">{patientId}</p><p className="mt-4 text-xs leading-relaxed text-black/60">Share these four digits with your doctor to receive a copy in this profile.</p><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(patientId); notify("Patient ID copied."); } catch { notify(`Your patient ID is ${patientId}.`); } }} className="mt-6 flex items-center gap-2 text-xs"><Icon name="copy" size={16}/>Copy my ID</button></div></section></div>
        <div className="grid gap-[5px] sm:grid-cols-3">{[{ label: "Your prescriptions", value: String(records.length).padStart(2, "0") }, { label: "Your care team", value: String(new Set(records.map(p => p.doctor.name)).size).padStart(2, "0") }, { label: "Latest prescription", value: records[0] ? formatDate(records[0].date, { day: "numeric", month: "short" }) : "—" }].map(item => <div key={item.label} className={`${card} p-6`}><p className="text-xs text-black/45">{item.label}</p><p className="mt-7 text-[46px] leading-none tracking-[-.06em]">{item.value}</p></div>)}</div>
        <section className={`${card} p-6 md:p-8`}><div className="flex flex-wrap items-center justify-between gap-5"><div><Pill>Your prescription library</Pill><h2 className="mt-5 text-[34px] tracking-[-.05em]">Care you can come back to.</h2></div><label className="w-full sm:max-w-xs"><span className="sr-only">Search your prescriptions</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search doctor, date, prescription…" className={input}/></label></div><div className="mt-6 grid gap-4 md:grid-cols-2">{records.filter(p => `${p.doctor.name} ${p.id} ${p.date} ${p.diagnosis}`.toLowerCase().includes(query.toLowerCase())).map(p => <article key={p.id} className="min-w-0 rounded-[18px] border border-black/10 p-5"><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-accent p-3"><Icon name="file"/></span><Pill>Shared by your doctor</Pill></div><h3 className="mt-6 text-[25px] tracking-[-.05em]">{p.diagnosis || "Your prescription"}</h3><p className="mt-3 text-sm text-black/55">{p.doctor.name}</p><p className="mt-2 text-[11px] text-black/40">{formatDate(p.date)} · {p.id}</p><div className="mt-6 flex flex-wrap gap-2"><Action onClick={() => setSelected(p)} secondary><Icon name="eye" size={16}/>View prescription</Action><Action onClick={() => void download(p)} disabled={busy}><Icon name="download" size={16}/>Download PDF</Action></div></article>)}</div>{!records.filter(p => `${p.doctor.name} ${p.id} ${p.date} ${p.diagnosis}`.toLowerCase().includes(query.toLowerCase())).length && <Empty title={query ? "No matching prescriptions" : "Your next chapter starts here."} description={query ? "Try searching for another doctor, prescription ID, or date." : `Share ID ${patientId} with your doctor. Prescriptions shared to this ID will appear here.`}/>}</section>
        <PortalConnections patientId={patientId}/>
      </main>
      <footer className={`${card} flex flex-wrap justify-between gap-4 p-5 text-[10px] leading-relaxed text-black/40`}><span>Frontend demo · Copies are stored in this browser. No email is sent.</span><Link href="/" className="text-ink underline underline-offset-4">Back to the landing page ↗</Link></footer>
    </div>
    <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Your prescription.">{selected && <><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Pill>{selected.id}</Pill><div className="flex gap-2"><Action secondary onClick={() => { setPrintRecord(selected); setTimeout(() => window.print(), 150); }}><Icon name="print" size={16}/>Print</Action><Action onClick={() => void download(selected)} disabled={busy}><Icon name="download" size={16}/>Download PDF</Action></div></div><div className="overflow-hidden rounded-xl border border-black/10"><PrescriptionPreview record={selected}/></div></>}</Modal>
    <PrintDocument record={printRecord}/>
  </>;
}
