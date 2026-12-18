"use client";

import { dateInput, formatDate } from "@/lib/workspace";
import type { PracticeRecord } from "@/lib/practice";
import { Action, card, Pill } from "./primitives";

export function WeekAgenda({ day, onChange, records }: { day: string; onChange: (date: string) => void; records: PracticeRecord[] }) {
  const anchor = new Date(`${day || dateInput()}T12:00:00`); const start = new Date(anchor); start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  function shift(offset: number) { const next = new Date(start); next.setDate(next.getDate() + offset); onChange(dateInput(next)); }
  return <section className={`${card} p-5`}><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><Pill>Your week, at a glance</Pill><div className="flex gap-2"><Action secondary onClick={() => shift(-7)} label="Previous week">←</Action><Action secondary onClick={() => onChange(dateInput())}>Today</Action><Action secondary onClick={() => shift(7)} label="Next week">→</Action></div></div><div className="flex gap-2 overflow-x-auto pb-1">{Array.from({ length: 7 }, (_, index) => { const date = new Date(start); date.setDate(date.getDate() + index); const value = dateInput(date); const count = records.filter(r => r.date === value && !["Cancelled", "No-show"].includes(r.status)).length; return <button key={value} type="button" aria-label={`Choose ${formatDate(value)}`} onClick={() => onChange(value)} aria-pressed={day === value} className={`min-w-[95px] flex-1 rounded-[15px] border px-3 py-4 text-left ${day === value ? "border-transparent bg-accent" : "border-black/10 hover:bg-black/5"}`}><span className="block text-[10px] text-black/50">{date.toLocaleDateString("en-GB", { weekday: "short" })}</span><span className="mt-4 block text-[30px] tracking-[-.05em]">{date.getDate()}</span><span className="mt-3 block text-[9px] text-black/40">{count} visit{count === 1 ? "" : "s"}</span></button>; })}</div></section>;
}
