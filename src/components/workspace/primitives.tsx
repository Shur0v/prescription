"use client";

import { useId, type ReactNode, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from "react";
import Link from "next/link";

export const card = "rounded-[20px] bg-white";
export const input = "w-full min-w-0 rounded-[12px] border border-black/15 bg-white px-3.5 py-3 text-sm leading-normal outline-none transition-colors placeholder:text-black/35 focus:border-black focus:ring-2 focus:ring-accent/60 disabled:bg-black/5";
export const label = "mb-2 block text-[11px] font-medium tracking-[.08em] text-black/55 uppercase";
export function Field({ label: text, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string }) { const id = useId(); return <label htmlFor={id} className={`block min-w-0 ${className}`}><span className={label}>{text}</span><input id={id} {...props} className={input}/></label>; }
export function Textarea({ label: text, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) { const id = useId(); return <label htmlFor={id} className="block"><span className={label}>{text}</span><textarea id={id} rows={3} {...props} className={`${input} resize-y`}/></label>; }
export function Select({ label: text, children, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: ReactNode }) { const id = useId(); return <label htmlFor={id} className="block min-w-0"><span id={`${id}-label`} className={label}>{text}</span><select id={id} aria-labelledby={`${id}-label`} {...props} className={input}>{children}</select></label>; }
export function Action({ children, onClick, href, secondary = false, type = "button", disabled = false, className = "", label: ariaLabel }: { children: ReactNode; onClick?: () => void; href?: string; secondary?: boolean; type?: "button" | "submit"; disabled?: boolean; className?: string; label?: string }) {
  const style = `inline-flex min-h-11 items-center justify-center gap-2 rounded-[14px] border px-4 py-3 text-xs leading-normal font-medium transition-colors ${secondary ? "border-black/15 bg-white hover:bg-black/5" : "border-transparent bg-accent text-ink hover:bg-ink hover:text-white"} disabled:opacity-50 ${className}`;
  return href ? <Link href={href} className={style} aria-label={ariaLabel}>{children}</Link> : <button type={type} onClick={onClick} disabled={disabled} className={style} aria-label={ariaLabel}>{children}</button>;
}
export function Icon({ name, size = 20, className = "" }: { name: string; size?: number; className?: string }) {
  const paths: Record<string, ReactNode> = {
    lab: <><path d="M9 3h6M10 3v7l-6 9a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10"/></>,
    building: <><path d="M4 21V3h12v18M16 10h4v11M2 21h20M8 7h4M8 11h4M8 15h4M9 21v-3h3v3"/></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8V4l14-2v3M16 11h5v5h-5Z"/></>,
    shield: <><path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6ZM8 12l3 3 5-6"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    file: <><path d="M14 2H5v20h14V7Z"/><path d="M14 2v6h5M8 12h8M8 16h6"/></>,
    edit: <><path d="m16 3 5 5-12 12-6 1 1-6Z M13 6l5 5"/></>,
    users: <><circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M17 5a3 3 0 0 1 0 6M18 15c3 0 4 2 4 6"/></>,
    chart: <><path d="M3 3v18h18M7 16l4-6 4 3 6-9"/></>,
    settings: <><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6 2.1-2.1"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>,
    plus: <path d="M12 4v16M4 12h16"/>, search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
    arrow: <path d="M5 19 19 5M5 5h14v14"/>, back: <path d="M19 12H5m7-7-7 7 7 7"/>,
    check: <path d="m5 12 4 4L20 5"/>, down: <path d="m6 9 6 6 6-6"/>,
    print: <><path d="M6 8V3h12v5M6 16H3V8h18v8h-3M6 13h12v8H6Z"/><path d="M17 10h1"/></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/></>,
    send: <><path d="m3 3 19 9-19 9 4-9Zm4 9h15"/></>,
    trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/></>,
    copy: <><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/></>,
    logout: <><path d="M10 3H3v18h7M8 12h13m-5-5 5 5-5 5"/></>,
    bell: <><path d="M5 17h14l-2-4V9a5 5 0 0 0-10 0v4ZM10 21h4"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6M17 2v6M3 11h18"/></>,
    eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
    heart: <path d="M12 21 3 12C-2 5 7-1 12 6c5-7 14-1 9 6Z"/>,
    menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>{paths[name] || paths.file}</svg>;
}
export function Pill({ children, accent = false }: { children: ReactNode; accent?: boolean }) { return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] leading-none ${accent ? "border-transparent bg-accent" : "border-black/15"}`}><span className="size-1 rounded-full bg-current"/>{children}</span>; }
export function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) { return <div className={`${card} flex flex-wrap items-end justify-between gap-6 p-6 md:p-8`}><div><Pill>{eyebrow}</Pill><h1 className="mt-5 text-[42px] leading-[.95] tracking-[-.065em] md:text-[60px]">{title}</h1><p className="mt-4 max-w-xl text-sm leading-relaxed text-black/50">{description}</p></div>{action}</div>; }
export function Empty({ title, description, action }: { title: string; description: string; action?: ReactNode }) { return <div className="flex flex-col items-center justify-center px-5 py-16 text-center"><span className="mb-5 flex size-16 items-center justify-center rounded-full bg-accent"><Icon name="file" size={28}/></span><h2 className="text-2xl tracking-[-.04em]">{title}</h2><p className="mt-3 mb-6 max-w-sm text-sm leading-relaxed text-black/50">{description}</p>{action}</div>; }
export function Toggle({ checked, onChange, title, description }: { checked: boolean; onChange: (checked: boolean) => void; title: string; description?: string }) { const id = useId(); return <label className="flex cursor-pointer items-center justify-between gap-5 py-3"><span><span className="block text-sm">{title}</span>{description && <span id={`${id}-description`} className="mt-1 block text-xs leading-relaxed text-black/45">{description}</span>}</span><span className="relative inline-flex h-6 w-11 shrink-0"><input aria-label={title} aria-describedby={description ? `${id}-description` : undefined} type="checkbox" className="peer absolute inset-0 z-10 size-full cursor-pointer opacity-0" checked={checked} onChange={e => onChange(e.target.checked)}/><span aria-hidden="true" className={`pointer-events-none relative inline-block size-full rounded-full border border-black/15 transition-colors peer-focus-visible:outline-2 ${checked ? "bg-accent" : "bg-black/10"}`}><span className={`absolute top-0.5 size-[18px] rounded-full bg-ink transition-transform ${checked ? "translate-x-[22px]" : "translate-x-0.5"}`}/></span></span></label>; }
