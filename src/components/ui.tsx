"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !open) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => { dialog.close(); document.body.style.overflow = previousOverflow; };
  }, [open]);
  const position = "m-auto max-h-[90dvh] w-[calc(100%_-_24px)] max-w-[900px]";
  return <dialog ref={ref} aria-labelledby={titleId} onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose(); }} onKeyDown={e => {
    if (e.key !== "Tab") return;
    const controls = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')).filter(el => el.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  }} className={`${position} overflow-y-auto rounded-[20px] bg-white p-6 text-ink backdrop:bg-black/65 sm:p-10`}>
    <div className="mb-8 flex items-start justify-between gap-5"><h2 id={titleId} className="min-w-0 text-3xl leading-none tracking-[-0.05em] break-words sm:text-5xl">{title}</h2><button type="button" autoFocus onClick={onClose} aria-label="Close dialog" className="shrink-0 rounded-full border border-black/20 px-4 py-3 text-sm hover:bg-accent">Close ×</button></div>
    {children}
  </dialog>;
}
