"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { getPractice, migratePractice, withAudit } from "@/lib/practice";
import { seedWorkspace, type Workspace, type Prescription } from "@/lib/workspace";

type Context = { state: Workspace; setState: Dispatch<SetStateAction<Workspace>>; ready: boolean; notify: (message: string) => void; loadWorkspace: () => Promise<void>; signOut: () => void; save: (record: Prescription, status: "draft" | "saved") => Prescription };
const WorkspaceContext = createContext<Context | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setRawState] = useState<Workspace>(() => migratePractice(seedWorkspace()));
  const setState = useCallback<Dispatch<SetStateAction<Workspace>>>(action => setRawState(previous => withAudit(previous, migratePractice(typeof action === "function" ? action(previous) : action))), []);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");
  const notify = (message: string) => setToast(message);
  const revision = useRef(0);
  const snapshot = useRef<Workspace | null>(null);
  const writes = useRef(Promise.resolve());
  const generation = useRef(0);
  const blocked = useRef(false);
  const [writeError, setWriteError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const loadWorkspace = useCallback(async () => {
    const current = ++generation.current;
    const response = await fetch("/api/preview/workspace", { cache: "no-store" });
    if (!response.ok) throw new Error("Sign in to open the preview workspace.");
    const data = await response.json();
    if (current !== generation.current) return;
    const next = migratePractice(data.state as Workspace);
    next.session = { id: "preview-admin", name: "Preview administrator", login: data.login, role: "doctor", joinedAt: next.joinedAt };
    snapshot.current = next;
    revision.current = data.revision;
    blocked.current = false;
    setWriteError("");
    setRawState(next);
  }, []);
  useEffect(() => {
    let mounted = true;
    void loadWorkspace().catch(() => {}).finally(() => { if (mounted) setReady(true); });
    return () => { mounted = false; generation.current++; };
  }, [loadWorkspace]);
  useEffect(() => {
    if (!state.session || !snapshot.current || snapshot.current === state) return;
    snapshot.current = state;
    const current = generation.current;
    writes.current = writes.current.then(async () => {
      if (blocked.current || current !== generation.current) return;
      try {
        const response = await fetch("/api/preview/workspace", { method: "PUT",
          headers: { "Content-Type": "application/json" }, body: JSON.stringify({ state, revision: revision.current }) });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Workspace save failed.");
        revision.current = result.revision;
      } catch (error) {
        blocked.current = true;
        setWriteError(error instanceof Error ? error.message : "Workspace save failed.");
      }
    });
  }, [state]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 5500); return () => clearTimeout(timer); }, [toast]);
  async function signOut() {
    setSigningOut(true);
    try {
      await writes.current;
      const response = await fetch("/api/preview/session", { method: "DELETE" });
      if (!response.ok) throw new Error();
      generation.current++;
      snapshot.current = null;
      setRawState(migratePractice(seedWorkspace()));
      setWriteError("");
      const router = window.location;
      router.replace("/");
    } catch { setToast("Could not sign out. Try again."); }
    finally { setSigningOut(false); }
  }

  function save(record: Prescription, status: "draft" | "saved") {
    const timestamp = new Date().toISOString();
    const next = structuredClone({ ...record, status, updatedAt: timestamp });
    if (status === "saved" && next.patient.id && state.preferences.shareById && !next.deliveries.some(d => d.type === "patient" && d.recipient === next.patient.id)) next.deliveries.push({ type: "patient", recipient: next.patient.id, at: timestamp });
    setState(previous => {
      const practice = getPractice(previous);
      const oldTask = practice.tasks.find(t => t.data.sourceRx === next.id);
      const tasks = status === "saved" && next.followUp ? [{ id: oldTask?.id || crypto.randomUUID(), title: `Follow-up · ${next.patient.name}`, patientId: next.patient.id, date: next.followUp, status: oldTask?.date === next.followUp ? oldTask.status : "Open", data: { category: "Patient follow-up", priority: "Normal", sourceRx: next.id, notes: "Created from a prescription follow-up date." }, shared: false, createdAt: oldTask?.createdAt || timestamp, updatedAt: timestamp }, ...practice.tasks.filter(t => t.id !== oldTask?.id)] : practice.tasks;
      return { ...previous, prescriptions: [next, ...previous.prescriptions.filter(p => p.id !== next.id)], patients: next.patient.id ? [...previous.patients.filter(p => p.id !== next.patient.id), { ...previous.patients.find(p => p.id === next.patient.id), ...next.patient }] : previous.patients, practice: { ...practice, tasks, appointments: status === "saved" && next.appointmentId ? practice.appointments.map(a => a.id === next.appointmentId ? { ...a, status: "Completed", updatedAt: timestamp } : a) : practice.appointments } };
    });
    return next;
  }
  return <WorkspaceContext.Provider value={{ state, setState, ready, notify, loadWorkspace, signOut, save }}>{children}{writeError && <p role="alert" className="fixed bottom-6 left-4 z-[100] max-w-md rounded-xl bg-red-900 p-4 text-white">{writeError} Keep this tab open and copy any unsaved changes before reloading.</p>}{signingOut && <p role="status" className="sr-only">Signing out…</p>}{toast && <div className="workspace-toast fixed right-4 bottom-4 left-4 z-[100] flex items-center justify-between gap-5 rounded-[20px] border border-black/15 bg-accent px-6 py-5 text-sm leading-relaxed text-ink shadow-xl sm:left-auto sm:max-w-lg" role="status">{toast}<button type="button" onClick={() => setToast("")} aria-label="Dismiss notification" className="p-2 text-xl">×</button></div>}</WorkspaceContext.Provider>;
}

export function useWorkspace() { const value = useContext(WorkspaceContext); if (!value) throw new Error("WorkspaceProvider is required"); return value; }
