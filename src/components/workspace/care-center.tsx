"use client";

import Link from "next/link";
import { getPractice, invoiceTotals, money } from "@/lib/practice";
import { dateInput } from "@/lib/workspace";
import { useWorkspace } from "./provider";
import { Action, card, Icon, Pill } from "./primitives";

export function CareCenter() {
  const { state } = useWorkspace(); const p = getPractice(state); const today = dateInput();
  const appointments = p.appointments.filter(r => r.date === today && !["Cancelled", "Completed", "No-show"].includes(r.status)).sort((a, b) => a.data.time.localeCompare(b.data.time));
  const tasks = p.tasks.filter(r => !["Completed", "Cancelled"].includes(r.status) && r.date <= today); const reviews = p.investigations.filter(r => r.status === "Result available");
  return <><div className="grid gap-[5px] lg:grid-cols-2"><section className={`${card} p-6 md:p-7`}><div className="flex items-center justify-between gap-4"><Pill>Your day, connected</Pill><Action secondary href="/dashboard/appointments">Open schedule ↗</Action></div><h2 className="mt-5 text-[30px] tracking-[-.05em]">Next in your care.</h2><div className="mt-5 divide-y divide-black/10">{appointments.slice(0, 3).map(a => <Link href={`/dashboard/appointments?patient=${a.patientId}`} key={a.id} className="flex items-center justify-between gap-4 py-4"><span className="text-sm"><span className="mr-4 text-black/40">{a.data.time}</span>{state.patients.find(patient => patient.id === a.patientId)?.name || a.title}</span><Pill accent>{a.status}</Pill></Link>)}</div>{!appointments.length && <p className="mt-5 text-sm leading-relaxed text-black/45">No pending appointments today. Your schedule is clear.</p>}</section><section className={`${card} p-6 md:p-7`}><Pill>Needs your attention</Pill><h2 className="mt-5 text-[30px] tracking-[-.05em]">A clear next step.</h2><div className="mt-6 grid gap-3 sm:grid-cols-2">{[{ title: "Tasks due", value: tasks.length, href: "/dashboard/tasks", icon: "check" }, { title: "Results to review", value: reviews.length, href: "/dashboard/investigations", icon: "lab" }].map(item => <Link href={item.href} key={item.href} className="rounded-[15px] bg-black/5 p-5 hover:bg-accent"><span className="flex items-center justify-between text-[11px] text-black/50">{item.title}<Icon name={item.icon} size={17}/></span><p className="mt-5 text-[44px] tracking-[-.06em]">{item.value}</p></Link>)}</div><Link href="/dashboard/tools" className="mt-5 flex items-center justify-between text-xs">Explore the complete practice toolkit<Icon name="arrow" size={15}/></Link></section></div></>;
}
