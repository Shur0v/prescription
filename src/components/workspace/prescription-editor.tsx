"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getPractice } from "@/lib/practice";
import { ClinicalTools } from "./clinical-tools";
import { AdjustablePanel, AdjustableWorkspace } from "./adjustable-workspace";
import { Modal } from "@/components/ui";
import { blankPrescription, dateInput, uid, type Prescription, type Patient } from "@/lib/workspace";
import { exportPrescription } from "@/lib/prescription-pdf";
import { Action, card, Field, Icon, Pill, Select, Textarea, Toggle, Empty } from "./primitives";
import { useWorkspace } from "./provider";
import { PrescriptionPreview, PrintDocument } from "./prescription-paper";

export function ShareDialog({ record, open, onClose, onUpdated }: { record: Prescription; open: boolean; onClose: () => void; onUpdated?: (record: Prescription) => void }) {
  const { state, setState, notify } = useWorkspace();
  const [email, setEmail] = useState(record.patient.email);
  const [patientId, setPatientId] = useState(record.patient.id);
  const [error, setError] = useState("");
  async function share(type: "email" | "patient") {
    if (record.status !== "saved") { setError("Save this prescription before sharing it."); return; }
    if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Enter a valid patient email address."); return; }
    if (type === "patient" && !/^\d{4}$/.test(patientId)) { setError("Enter a four-digit patient ID."); return; }
    const recipient = type === "email" ? email.trim() : patientId;
    const next = { ...record, patient: { ...record.patient, ...(type === "patient" ? { id: patientId } : { email }) }, deliveries: [...record.deliveries, { type, recipient, at: new Date().toISOString() }] };
    setState(previous => ({ ...previous, prescriptions: previous.prescriptions.map(p => p.id === record.id ? next : p), patients: type === "patient" && !previous.patients.some(p => p.id === patientId) ? [...previous.patients, { ...record.patient, id: patientId }] : previous.patients }));
    onUpdated?.(next); setError("");
    notify(type === "email" ? `Email delivery to ${email} simulated. No email was sent.` : `Prescription copy added to patient profile ${patientId} in this browser.`);
  }
  return <Modal open={open} onClose={onClose} title="Keep your patient connected."><Pill>Frontend sharing demo</Pill><p className="mt-4 mb-6 text-sm leading-relaxed text-black/50">Patient copies are available within this browser. Email delivery is simulated; no messages leave this device.</p><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-5 rounded-[20px] bg-black/5 p-5"><Icon name="users" size={28}/><h3 className="text-2xl tracking-[-.05em]">Send to their profile.</h3><Field label="Four-digit patient ID" value={patientId} onChange={e => setPatientId(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" maxLength={4} placeholder="e.g. 1042"/><Action onClick={() => void share("patient")} className="w-full">Add patient copy<Icon name="send" size={15}/></Action>{/^\d{4}$/.test(patientId) && <Action secondary href={`/patient?id=${patientId}`} className="w-full">Preview patient profile ↗</Action>}</div><div className="space-y-5 rounded-[20px] bg-black/5 p-5"><Icon name="mail" size={28}/><h3 className="text-2xl tracking-[-.05em]">A copy in their inbox.</h3><Field label="Patient email" value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="patient@example.com"/><Action onClick={() => void share("email")} className="w-full">Simulate email delivery<Icon name="send" size={15}/></Action><Action secondary onClick={async () => { try { await exportPrescription(record); notify("Prescription PDF downloaded."); } catch { notify("PDF export failed. Please try again."); } }} className="w-full">Download PDF instead<Icon name="download" size={15}/></Action></div></div>{error && <p role="alert" className="mt-4 rounded-xl border border-red-200 p-3 text-sm leading-relaxed text-red-700">{error}</p>}<div className="mt-6 text-xs leading-relaxed text-black/45">{record.deliveries.length} sharing action{record.deliveries.length === 1 ? "" : "s"} recorded for this prescription. {state.preferences.shareById ? "Patient ID sharing is enabled by default when saving." : "Automatic patient ID sharing is disabled in Settings."}</div></Modal>;
}

export function PrescriptionEditor({ id }: { id?: string }) {
  const { state, save, notify } = useWorkspace();
  const router = useRouter();
  const params = useSearchParams();
  const existing = state.prescriptions.find(p => p.id === id);
  const recoveryScope = !id ? [params.get("patient"), params.get("appointment"), params.get("favorite")].filter(Boolean).join(".") : "";
  const [record, setRecord] = useState<Prescription>(() => {
    if (existing) return structuredClone(existing);
    const next = blankPrescription(state); const patient = state.patients.find(p => p.id === params.get("patient")); if (patient) next.patient = { ...patient };
    if (params.get("appointment")) next.appointmentId = params.get("appointment")!;
    const favorite = getPractice(state).library.find(r => r.id === params.get("favorite"));
    if (favorite?.data.category === "Medicine favorite") next.medicines = [{ id: uid(), name: favorite.title, dose: favorite.data.dose || "", frequency: favorite.data.frequency || "", duration: favorite.data.duration || "", instruction: favorite.data.body || "" }];
    else if (favorite) { const key = ({ "Complaint snippet": "complaints", "Diagnosis snippet": "diagnosis", "Advice snippet": "advice" } as Record<string, "complaints" | "diagnosis" | "advice">)[favorite.data.category] || "notes"; next[key] = favorite.data.body || ""; }
    return next;
  });
  const [dirty, setDirty] = useState(false);
  const [draftStatus, setDraftStatus] = useState("");
  const [error, setError] = useState("");
  const [revealPatient, setRevealPatient] = useState(0);
  function validationError(message: string) { setError(message); setRevealPatient(value => value + 1); }
  const [sharing, setSharing] = useState(false);
  const [printRecord, setPrintRecord] = useState<Prescription | null>(null);
  const [busy, setBusy] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const saveDraft = useRef(save);
  saveDraft.current = save;
  useEffect(() => {
    if (!dirty || !state.preferences.autosave) return;
    const timer = setTimeout(() => {
      saveDraft.current(record, "draft");
      setDirty(false);
      setDraftStatus("Draft sent to the workspace");
    }, 700);
    return () => clearTimeout(timer);
  }, [record, dirty, state.preferences.autosave]);
  useEffect(() => { const listener = (event: BeforeUnloadEvent) => { if (dirty) { event.preventDefault(); } }; window.addEventListener("beforeunload", listener); return () => window.removeEventListener("beforeunload", listener); }, [dirty]);

  function update(patch: Partial<Prescription>) { setRecord(previous => ({ ...previous, ...patch })); setDirty(true); setDraftStatus("Unsaved changes"); setError(""); }
  function patient(patch: Partial<Patient>) { update({ patient: { ...record.patient, ...patch } }); }
  function assignPatient(value: string) { const match = state.patients.find(p => p.id === value); if (match) patient({ ...match }); else patient({ id: value }); }
  function saveRecord(status: "draft" | "saved") {
    if (status === "saved" && !record.patient.name.trim()) { validationError("Add the patient’s name before saving a prescription."); formRef.current?.querySelector<HTMLInputElement>('input[name="patient-name"]')?.focus(); return null; }
    if (record.patient.id && !/^\d{4}$/.test(record.patient.id)) { validationError("Patient IDs must contain exactly four digits, or leave the ID empty."); return null; }
    if (record.patient.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.patient.email)) { validationError("Check the patient email address, or leave it empty."); return null; }
    if (!record.date) { validationError("Choose a prescription date."); return null; }
    const next = save(record, status);
    setRecord(next); setDirty(false); setError(""); setDraftStatus(status === "draft" ? "Draft saved" : "All changes saved");
    notify(status === "draft" ? "Draft saved. Pick it up anytime." : `Prescription saved.${next.patient.id && state.preferences.shareById ? ` A copy is available in patient profile ${next.patient.id}.` : ""}`);
    return next;
  }
  async function download() { const next = saveRecord("saved"); if (!next) return; setBusy(true); try { await exportPrescription(next); notify("Your prescription PDF is ready."); } catch { notify("PDF export failed. Your saved prescription is safe; please try again."); } finally { setBusy(false); } }
  function print() { const next = saveRecord("saved"); if (next) { setPrintRecord(next); setTimeout(() => window.print(), 150); } }
  if (id && !existing) return <div className={card}><Empty title="Prescription not found" description="This record may have been removed from this preview workspace." action={<Action href="/dashboard/prescriptions">All prescriptions</Action>}/></div>;
  return <>
    <div className={`${card} flex flex-wrap items-center justify-between gap-5 p-6 md:p-7`}><div><Pill>{id || state.prescriptions.some(p => p.id === record.id) ? "Your prescription" : "A fresh page"}</Pill><h1 className="mt-4 text-[38px] leading-none tracking-[-.06em] md:text-[48px]">Good care starts with a clear note.</h1><p className="mt-3 text-[11px] leading-relaxed text-black/45">{record.id} <span className="mx-2">·</span>{draftStatus || (existing?.status === "saved" ? "Saved prescription" : "New prescription")}</p></div><div className="flex flex-wrap gap-2"><Action onClick={() => { if (dirty && !window.confirm("Start a new prescription? Save your current work first if you want to keep it.")) return; if (id) router.push("/dashboard/prescriptions/new"); else { setRecord(blankPrescription(state)); setDirty(false); setDraftStatus(""); setError(""); } }} secondary>New blank</Action><Action onClick={() => saveRecord("draft")} secondary>Save draft</Action><Action onClick={() => { const next = saveRecord("saved"); if (next) setSharing(true); }} secondary><Icon name="send" size={16}/>Share</Action><Action onClick={print}><Icon name="print" size={16}/>Save & Print</Action></div></div>
    {error && <div role="alert" className="rounded-[16px] border border-red-200 bg-red-50 px-6 py-4 text-sm leading-relaxed text-red-800">{error}</div>}
    <AdjustableWorkspace scope="prescription" viewport revealLeft={revealPatient} left={<div ref={formRef} className="min-w-0 space-y-[5px]">
        <ClinicalTools record={record} update={update}/>
        <AdjustablePanel name="patient" reveal={revealPatient} title="Patient details" number="01" actions={<Pill accent={Boolean(record.patient.id)}>{record.patient.id ? `ID ${record.patient.id}` : "New patient"}</Pill>}>
          <div className="mb-5 grid gap-4 sm:grid-cols-2"><Field label="Four-digit patient ID (optional)" value={record.patient.id} onChange={e => assignPatient(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" maxLength={4} placeholder="e.g. 1042"/><Field label="Prescription date" type="date" value={record.date} onChange={e => update({ date: e.target.value })}/></div>
          {record.patient.id && <p className="mb-5 rounded-xl bg-accent/25 px-4 py-3 text-[11px] leading-relaxed">{state.patients.some(p => p.id === record.patient.id) ? "Patient found. Their saved details have been filled in." : "New local patient ID. Saving will create a patient record."} {state.preferences.shareById ? "A saved prescription will appear in this patient’s profile." : "Enable sharing in Settings or use Share to add their copy."}</p>}
          <div className="grid gap-4 sm:grid-cols-2"><Field label="Patient name *" name="patient-name" placeholder="Full name" value={record.patient.name} onChange={e => patient({ name: e.target.value })}/><Field label="Age" type="number" min="0" max="130" placeholder="Years" value={record.patient.age} onChange={e => patient({ age: e.target.value })}/><Select label="Gender" value={record.patient.gender} onChange={e => patient({ gender: e.target.value })}><option value="">Select gender</option>{["Female", "Male", "Other", "Prefer not to say"].map(value => <option key={value}>{value}</option>)}</Select><Field label="Patient email" type="email" placeholder="patient@example.com" value={record.patient.email} onChange={e => patient({ email: e.target.value })}/><Field label="Phone (optional)" type="tel" placeholder="Contact number" value={record.patient.phone} onChange={e => patient({ phone: e.target.value })}/></div>
        </AdjustablePanel>
        <AdjustablePanel name="clinical" title="Clinical notes" number="02"><Textarea label="Presenting complaints" placeholder="Write the patient’s symptoms and consultation notes…" value={record.complaints} onChange={e => update({ complaints: e.target.value })}/><Textarea label="Diagnosis" placeholder="Your clinical assessment…" value={record.diagnosis} onChange={e => update({ diagnosis: e.target.value })}/><div className="grid grid-cols-2 gap-4">{([{ key: "bp", name: "Blood pressure", placeholder: "mmHg" }, { key: "pulse", name: "Pulse", placeholder: "bpm" }, { key: "temperature", name: "Temperature", placeholder: "°C / °F" }, { key: "weight", name: "Weight", placeholder: "kg" }] as const).map(v => <Field key={v.key} label={v.name} placeholder={v.placeholder} value={record.vitals[v.key]} onChange={e => update({ vitals: { ...record.vitals, [v.key]: e.target.value } })}/>)}</div></AdjustablePanel>
        <AdjustablePanel name="medicines" title="Medicines" number="03" actions={<Action secondary onClick={() => update({ medicines: [...record.medicines, { id: uid(), name: "", dose: "", frequency: "", duration: "", instruction: "" }] })}><Icon name="plus" size={15}/>Add medicine</Action>}><div className="space-y-3">{record.medicines.map((medicine, index) => <div key={medicine.id} className="rounded-[15px] border border-black/10 p-4"><div className="mb-4 flex items-center justify-between"><span className="text-xs text-black/40">Medication {String(index + 1).padStart(2, "0")}</span><button type="button" aria-label={`Remove medicine ${index + 1}`} onClick={() => update({ medicines: record.medicines.filter(m => m.id !== medicine.id) })} className="rounded-lg p-2 text-black/40 hover:bg-black/5 hover:text-red-700"><Icon name="trash" size={16}/></button></div><div className="grid gap-3 sm:grid-cols-2">{[{ key: "name", label: "Medicine name", placeholder: "Name and strength" }, { key: "dose", label: "Dose", placeholder: "Enter dose" }, { key: "frequency", label: "Frequency", placeholder: "Enter frequency" }, { key: "duration", label: "Duration", placeholder: "Enter duration" }, { key: "instruction", label: "Instructions", placeholder: "e.g. administration notes" }].map(field => <Field key={field.key} label={field.label} placeholder={field.placeholder} value={medicine[field.key as keyof typeof medicine]} onChange={e => update({ medicines: record.medicines.map(m => m.id === medicine.id ? { ...m, [field.key]: e.target.value } : m) })}/>)}</div></div>)}</div>{!record.medicines.length && <p className="py-4 text-sm leading-relaxed text-black/45">No medicines added. Use “Add medicine” when needed.</p>}</AdjustablePanel>
        <AdjustablePanel name="advice" title="Advice & follow-up" number="04"><Textarea label="Advice for the patient" placeholder="Care instructions and recommendations…" value={record.advice} onChange={e => update({ advice: e.target.value })}/><Field label="Follow-up date" type="date" min={dateInput()} value={record.followUp} onChange={e => update({ followUp: e.target.value })}/><Textarea label="Private notes · never printed or shared" placeholder="For your own reference only…" value={record.notes} onChange={e => update({ notes: e.target.value })}/></AdjustablePanel>
        <div className={`${card} flex flex-wrap gap-2 p-5`}><Action onClick={() => saveRecord("saved")}><Icon name="check" size={16}/>Save prescription</Action><Action secondary onClick={download} disabled={busy}><Icon name="download" size={16}/>{busy ? "Preparing PDF…" : "Download PDF"}</Action><Action secondary onClick={print}><Icon name="print" size={16}/>Save & Print</Action></div>
      </div>} right={<div className="prescription-preview-column min-w-0"><div className={`${card} p-5`}><div className="flex items-center justify-between"><Pill>Live preview</Pill><span className="text-[10px] text-black/40">{record.template.paper.toUpperCase()} · {record.template.name}</span></div><div className="mt-5 flex flex-wrap items-end gap-3"><div className="min-w-0 grow"><Select label="Prescription template" value={record.template.id} onChange={e => { const template = state.templates.find(t => t.id === e.target.value); if (template) update({ template: structuredClone(template) }); }}>{state.templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select></div><Action href="/dashboard/templates" secondary label="Open prescription editor"><Icon name="settings" size={17}/></Action></div></div><AdjustablePanel name="preview" title="Prescription document"><PrescriptionPreview record={record} fitViewport/></AdjustablePanel><div className={`${card} flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-[10px] leading-relaxed text-black/40`}><span>Private notes are excluded from this document.</span><button type="button" onClick={download} disabled={busy} className="flex items-center gap-2 text-ink"><Icon name="download" size={14}/>Download PDF</button></div></div>
    }/>
    <ShareDialog key={`${record.id}-${sharing}`} record={record} open={sharing} onClose={() => setSharing(false)} onUpdated={setRecord}/>
    <PrintDocument record={printRecord}/>
  </>;
}
