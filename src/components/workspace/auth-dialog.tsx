"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Brand } from "@/components/brand";
import { Modal } from "@/components/ui";
import { useWorkspace } from "./provider";
import { Action, Field, Icon } from "./primitives";

export function AuthDialog({ mode, onClose, onSwitch }: { mode: "login" | "register" | null; onClose: () => void; onSwitch: (mode: "login" | "register") => void }) {
  const router = useRouter();
  const { loadWorkspace } = useWorkspace();
  const [requiresRotation, setRequiresRotation] = useState(false);
  const [verifiedPassword, setVerifiedPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (mode === null) {
      setVerifiedPassword("");
      setRequiresRotation(false);
      setError("");
    }
  }, [mode]);
  function openLaunchUpdates() {
    onClose();
    requestAnimationFrame(() => {
      if (window.location.pathname !== "/") {
        router.push("/#contact");
        return;
      }
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
      document.querySelector<HTMLInputElement>("#contact input[type=email]")?.focus({ preventScroll: true });
    });
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const credentials = requiresRotation
      ? { action: "rotate", password: verifiedPassword, next: data.get("next") }
      : { login: data.get("login"), password: data.get("password") };
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/preview/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(credentials) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not sign in.");
      if (result.mustRotate) {
        setVerifiedPassword(String(data.get("password")));
        setRequiresRotation(true);
        return;
      }
      await loadWorkspace();
      setVerifiedPassword("");
      setRequiresRotation(false);
      onClose();
      router.push("/dashboard");
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Could not sign in."); }
    finally { setBusy(false); }
  }
  return <Modal open={mode !== null} onClose={onClose} title={mode === "register" ? "Join Prescribe" : requiresRotation ? "Change your temporary password" : "Administrator sign-in"}>
    <div className="grid gap-8 sm:grid-cols-[.8fr_1fr]">
      <div className="flex flex-col justify-between rounded-[20px] bg-ink p-6 text-white"><div><Brand/><p className="mt-8 text-[38px] leading-[.95] tracking-[-.06em]">Your practice.<br/><span className="text-white/45">Beautifully<br/>connected.</span></p><p className="mt-5 text-sm leading-relaxed text-white/55">Write with ease. Make it yours. Keep every patient connected.</p></div></div>
      {mode === "register" ? <div className="space-y-5"><p>Verified clinician registration is planned for the clinical rollout. Join the launch list to receive updates about your professional workspace.</p><Action onClick={openLaunchUpdates}>Get clinician launch updates</Action><Action secondary onClick={() => onSwitch("login")}>Administrator sign-in</Action></div>
      : <form onSubmit={submit} key={requiresRotation ? "rotate" : "login"} className="space-y-5">
        {!requiresRotation && <Field label="Administrator ID" name="login" autoComplete="username" required maxLength={128}/>}
        {!requiresRotation && <Field label="Password" name="password" type="password" autoComplete="current-password" required maxLength={256}/>}
        {requiresRotation && <Field label="New password" name="next" type="password" minLength={16} maxLength={256} autoComplete="new-password" required/>}
        {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
        <Action type="submit" disabled={busy} className="w-full">{busy ? "Working…" : requiresRotation ? "Change password" : "Sign in"}<Icon name="arrow" size={16}/></Action>
        <p className="text-xs text-black/55">Use synthetic records in this preview.</p>
      </form>}
    </div>
  </Modal>;
}
