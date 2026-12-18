"use client";

import { useState } from "react";
import { Brand } from "./brand";
import { AuthDialog } from "./workspace/auth-dialog";

export default function PrescribeLanding() {
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);

  return <div className="mx-auto min-h-dvh max-w-6xl px-4 py-4 sm:px-8 sm:py-8">
    <header className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 sm:px-7">
      <a href="/" aria-label="Prescribe home"><Brand/></a>
      <button type="button" onClick={() => setAuthMode("login")} className="min-h-11 rounded-xl bg-ink px-5 text-sm font-semibold text-white hover:bg-neutral-700">Login</button>
    </header>
    <main id="main" className="mt-2 grid gap-2 md:grid-cols-[1.2fr_.8fr]">
      <section className="rounded-2xl bg-white p-6 sm:p-12">
        <h1 className="max-w-xl text-5xl leading-[.98] font-semibold tracking-[-.055em] sm:text-7xl">Clear prescriptions. Connected care.</h1>
        <p className="mt-6 max-w-md text-base leading-7 text-neutral-600">Write and review prescriptions in one workspace. Try the BloodNet connection with a synthetic patient before using it in clinical practice.</p>
        <button type="button" onClick={() => setAuthMode("login")} className="mt-8 min-h-12 rounded-xl bg-accent px-5 text-sm font-semibold hover:bg-amber-300">Open preview</button>
      </section>
      <section className="flex flex-col justify-between rounded-2xl bg-[#f8f5e9] p-6 sm:p-10">
        <img src="/icon.svg" alt="" width="72" height="72" className="size-[72px]"/>
        <div className="mt-10">
          <h2 className="text-2xl font-semibold tracking-tight">From draft to patient inbox</h2>
          <ol className="mt-4 space-y-3 pl-5 text-sm leading-6 text-neutral-700 list-decimal">
            <li>Write and save a sample prescription.</li>
            <li>Open an approved test visit in BloodNet.</li>
            <li>Deliver the sample to the test patient’s inbox.</li>
          </ol>
        </div>
      </section>
    </main>
    <footer className="mt-2 flex items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4">
      <a href="/" aria-label="Prescribe home"><Brand/></a>
      <button type="button" onClick={() => setAuthMode("register")} className="min-h-11 px-2 text-sm underline underline-offset-4">Registration</button>
    </footer>
    <AuthDialog mode={authMode} onClose={() => setAuthMode(null)} onSwitch={setAuthMode}/>
  </div>;
}
