"use client";

import { useState, type FormEvent } from "react";
import { Action, card, Field, Pill } from "./primitives";
import { useWorkspace } from "./provider";

type Practice = { id: string; Practice: { name: string; region: string } };
type RecordItem = { id: string; kind: string; title?: string; issuedAt?: string; reportDate?: string; doctor?: { name: string }; files?: { id: string; name: string }[] };
type Timeline = { items: RecordItem[]; nextCursor: string | null };
type Visit = { id: string; expiresAt: string };

async function request(payload: object) {
  const response = await fetch("/api/preview/bloodnet", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  if (!response.ok) throw new Error((await response.json()).error || "BloodNet test request failed.");
  return response;
}

export function BloodNetPreview() {
  const { state } = useWorkspace();
  const [practices, setPractices] = useState<Practice[]>([]);
  const [visit, setVisit] = useState<Visit | null>(null);
  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [mode, setMode] = useState("reports");
  const [activeQuery, setActiveQuery] = useState<{ mode: string; filters: Record<string, string> } | null>(null);
  const [encounter, setEncounter] = useState("");
  const [pendingPrescription, setPendingPrescription] = useState<object | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    setNotice("");
    try { await action(); }
    catch (failure) { setError(failure instanceof Error ? failure.message : "The test request failed."); }
    finally { setBusy(false); }
  }
  function open(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const reference = encounter || crypto.randomUUID();
    setEncounter(reference);
    void run(async () => {
      const response = await request({ action: "open", assignmentId: data.get("practice"), encounterReference: reference, confirmed: data.has("confirmed") });
      setVisit((await response.json()).data);
      setTimeline(null);
      setActiveQuery(null);
      setNotice("Synthetic visit opened.");
    });
  }
  function filter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!visit) return;
    const filters = Object.fromEntries(Array.from(new FormData(event.currentTarget), ([key, value]) => [key, String(value)]).filter(([, value]) => value));
    const query = { mode, filters };
    setTimeline(null);
    setActiveQuery(null);
    void run(async () => {
      setTimeline((await (await request({ action: "history", visitId: visit.id, ...query })).json()).data);
      setActiveQuery(query);
    });
  }
  function loadMore() {
    if (!visit || !timeline?.nextCursor || !activeQuery) return;
    const filters = { ...activeQuery.filters, cursor: timeline.nextCursor };
    void run(async () => {
      const page: Timeline = (await (await request({ action: "history", visitId: visit.id, mode: activeQuery.mode, filters })).json()).data;
      setTimeline({ items: [...timeline.items, ...page.items], nextCursor: page.nextCursor });
    });
  }
  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!visit) return;
    const data = new FormData(event.currentTarget);
    const selected = state.prescriptions.find(item => item.id === data.get("prescription"));
    const medications = selected?.medicines.filter(item => item.name.trim()).map(item => ({
      name: item.name, dose: item.dose, frequency: item.frequency, duration: item.duration, instructions: item.instruction,
    })) ?? [];
    if (!pendingPrescription && medications.some(item => !item.dose.trim() || !item.frequency.trim() || !item.duration.trim())) {
      setError("Fill in the dose, frequency and duration for each medicine before sending the sample.");
      return;
    }
    const prescription = pendingPrescription ?? {
      externalId: crypto.randomUUID(), issuedAt: new Date().toISOString(), medications,
      diagnosis: selected?.diagnosis, advice: selected?.advice?.trim() || String(data.get("advice")).trim(),
      followUp: selected?.followUp,
    };
    setPendingPrescription(prescription);
    void run(async () => {
      const response = await request({ action: "send", visitId: visit.id, prescription });
      const result = await response.json();
      setPendingPrescription(null);
      setNotice("Saved in the synthetic BloodNet inbox. Reference " + result.data.id);
    });
  }
  async function download(item: RecordItem, file?: { id: string; name: string }) {
    if (!visit) return;
    const command = file ? { action: "file", reportId: item.id, fileId: file.id } : { action: "prescription", prescriptionId: item.id };
    const response = await request({ ...command, visitId: visit.id });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file ? file.name : "prescription.html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <section className={card + " space-y-6 p-6 sm:p-8"}>
    <Pill>Synthetic preview</Pill>
    <h1 className="text-4xl tracking-tight">BloodNet connection</h1>
    <p className="max-w-xl text-sm text-black/65">Open a test encounter, check its access to the BloodNet timeline, then send a sample prescription to the configured test patient.</p>
    <Action secondary disabled={busy} onClick={() => void run(async () => setPractices((await (await request({ action: "practices" })).json()).data))}>Load approved test practices</Action>
    {practices.length > 0 && <form onSubmit={open} className="space-y-4">
      <label className="block text-sm">Practice<select name="practice" className="ml-2 rounded border p-2" required disabled={busy || Boolean(visit)} defaultValue="" onChange={() => setEncounter("")}><option value="">Select a practice</option>{practices.map(row => <option key={row.id} value={row.id}>{row.Practice.name} · {row.Practice.region}</option>)}</select></label>
      <label className="flex items-center gap-2 text-sm"><input name="confirmed" type="checkbox" required/>I confirm this is a synthetic test encounter.</label>
      <Action type="submit" disabled={busy || Boolean(visit)}>Open test encounter</Action>
    </form>}
    {visit && <>
      <p className="text-sm">Visit access ends {new Date(visit.expiresAt).toLocaleString()}.</p>
      <form onSubmit={filter} className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Record type<select className="ml-2 rounded border p-2" value={mode} onChange={event => setMode(event.target.value)}><option value="reports">Reports</option><option value="prescriptions">Prescriptions</option></select></label>
        <Field label="Search" name="q" maxLength={200}/>
        <Field label="From date" name="from" type="date"/><Field label="To date" name="to" type="date"/>
        <Field label="Clinician" name="doctor" maxLength={160}/><Field label="Recorded condition" name="condition" maxLength={160}/><Field label="Medicine" name="medicine" maxLength={160}/>
        <Action type="submit" secondary disabled={busy}>Find test records</Action>
      </form>
      {timeline && <div className="space-y-3 border-y py-4">{timeline.items.length ? <ul className="space-y-3">{timeline.items.map(item => <li key={item.id} className="flex flex-wrap items-center gap-2 text-sm">
        <span>{item.title ?? item.doctor?.name ?? "Prescription"} · {item.reportDate ?? item.issuedAt?.slice(0, 10) ?? "Date unknown"}</span>
        {item.files?.map(file => <Action key={file.id} secondary disabled={busy} onClick={() => void run(() => download(item, file))}>{file.name}</Action>)}
        {item.kind === "doctor-prescription" && <Action secondary disabled={busy} onClick={() => void run(() => download(item))}>Download prescription</Action>}
      </li>)}</ul> : <p className="text-sm">No matching records.</p>}
      {timeline.nextCursor && <Action secondary disabled={busy} onClick={loadMore}>Load more records</Action>}</div>}
      <form onSubmit={send} className="space-y-3">
        <label className="block text-sm">Prescription<select name="prescription" defaultValue="" disabled={busy || Boolean(pendingPrescription)} className="ml-2 rounded border p-2">
          <option value="">Use the sample instructions below</option>
          {state.prescriptions.filter(item => item.status === "saved").map(item => <option key={item.id} value={item.id}>{item.id} · {item.date}</option>)}
        </select></label>
        <Field name="advice" label="Sample instructions" defaultValue="Synthetic delivery test. No clinical instructions." required maxLength={1000} readOnly={Boolean(pendingPrescription)}/>
        <Action type="submit" disabled={busy}>{pendingPrescription ? "Retry the same prescription" : "Send synthetic prescription"}</Action>
      </form>
    </>}
    {busy && <p role="status" className="text-sm">Connecting to BloodNet…</p>}
    {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="text-sm text-emerald-800">{notice}</p>}
  </section>;
}
