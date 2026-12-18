"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Icon } from "./primitives";

const LayoutContext = createContext({ scope: "workspace", revision: 0 });
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
type Split = { ratio: number; mode: "both" | "left" | "right" };
type Panel = { collapsed: boolean; height: number | null };
const defaultSplit: Split = { ratio: 52, mode: "both" };
const defaultPanel: Panel = { collapsed: false, height: null };
function validSplit(value: Split) { return value && Number.isFinite(value.ratio) && value.ratio >= 30 && value.ratio <= 70 && ["both", "left", "right"].includes(value.mode); }
function validPanel(value: Panel) { return value && typeof value.collapsed === "boolean" && (value.height === null || Number.isFinite(value.height) && value.height >= 120 && value.height <= 1200); }

function useLayout<T>(key: string, initial: T, valid: (value: T) => boolean, revision: number) {
  const [value, setValue] = useState(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let next = initial;
    if (!revision) try { const saved = JSON.parse(localStorage.getItem(key) || "null") as T; if (valid(saved)) next = saved; } catch {}
    setValue(next); setLoaded(true);
    // Each key has a fixed schema and initial value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, revision]);
  useEffect(() => { if (!loaded) return; const timer = setTimeout(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, 180); return () => clearTimeout(timer); }, [key, value, loaded]);
  return [value, setValue] as const;
}

function WindowIcon({ kind }: { kind: "expand" | "fit" | "minus" | "restore" }) {
  return <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{kind === "minus" ? <path d="M5 12h14"/> : kind === "restore" ? <><rect x="5" y="7" width="14" height="12" rx="2"/><path d="M9 7V4h12v11h-2"/></> : kind === "fit" ? <><path d="M8 3v5H3m13-5v5h5M8 21v-5H3m13 5v-5h5"/></> : <><path d="M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5"/></>}</svg>;
}

const windowButton = "flex size-8 shrink-0 items-center justify-center rounded-lg border border-black/10 text-black/55 transition-colors hover:bg-accent hover:text-ink focus-visible:outline-2";

export function AdjustableWorkspace({ scope, leftLabel = "Write prescription", rightLabel = "Live preview", initialRatio = 52, revealLeft = 0, viewport = false, left, right }: { scope: string; leftLabel?: string; rightLabel?: string; initialRatio?: number; revealLeft?: number; viewport?: boolean; left: ReactNode; right: ReactNode }) {
  const [revision, setRevision] = useState(0);
  const [layout, setLayout] = useLayout(`doctors.layout.${scope}.split`, { ...defaultSplit, ratio: initialRatio }, validSplit, revision);
  const [mobile, setMobile] = useState<"left" | "right">("left");
  const [dragging, setDragging] = useState(false);
  const [wide, setWide] = useState(false);
  useEffect(() => { const query = matchMedia("(min-width: 75rem)"); const update = () => setWide(query.matches); update(); query.addEventListener("change", update); return () => query.removeEventListener("change", update); }, []);
  const grid = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!viewport || !grid.current) return;
    const element = grid.current;
    const update = () => element.style.setProperty("--workspace-height", `${Math.max(320, window.innerHeight - Math.max(0, element.getBoundingClientRect().top) - 12)}px`);
    const observer = new ResizeObserver(update);
    if (element.parentElement) observer.observe(element.parentElement);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => { observer.disconnect(); window.removeEventListener("resize", update); window.removeEventListener("scroll", update); };
  }, [viewport]);
  const drag = useRef(false);
  useEffect(() => { if (revealLeft) { setMobile("left"); setLayout(previous => ({ ...previous, mode: previous.mode === "right" ? "left" : previous.mode })); } }, [revealLeft, setLayout]);
  function resize(event: PointerEvent<HTMLDivElement>) { if (!drag.current || !grid.current) return; const bounds = grid.current.getBoundingClientRect(); setLayout(previous => ({ ...previous, ratio: clamp((event.clientX - bounds.left) / bounds.width * 100, 30, 70) })); }
  function focus(mode: Split["mode"]) { setLayout(previous => ({ ...previous, mode })); if (mode !== "both") setMobile(mode); }
  return <LayoutContext.Provider value={{ scope, revision }}><div className="adjustable-workspace min-w-0 space-y-[5px]" data-mode={layout.mode} data-viewport={viewport} data-dragging={dragging} style={{ "--workspace-split": `${layout.ratio}%` } as CSSProperties}>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white px-5 py-3">
      <div className="flex items-center gap-2 text-[11px] text-black/50"><Icon name="grid" size={15}/><span className="hidden xl:inline">Make room for the way you work.</span><span className="xl:hidden">Your workspace layout</span></div>
      <div className="hidden flex-wrap items-center gap-1.5 xl:flex">{([{ mode: "both", label: "Split view", icon: "restore" }, { mode: "left", label: `Focus ${leftLabel.toLowerCase()}`, icon: "expand" }, { mode: "right", label: `Focus ${rightLabel.toLowerCase()}`, icon: "expand" }] as const).map(item => <button key={item.mode} type="button" aria-pressed={layout.mode === item.mode} onClick={() => focus(item.mode)} className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-[10px] transition-colors hover:bg-black/5 aria-pressed:bg-ink aria-pressed:text-white"><WindowIcon kind={item.icon}/>{item.label}</button>)}<button type="button" onClick={() => { setRevision(value => value + 1); setMobile("left"); }} className="ml-1 rounded-lg border border-black/10 px-3 py-2.5 text-[10px] hover:bg-black/5">Reset layout</button></div>
      <div className="flex w-full gap-1 xl:hidden">{(["left", "right"] as const).map(side => <button type="button" key={side} aria-pressed={mobile === side} onClick={() => setMobile(side)} className="flex-1 rounded-xl px-3 py-3 text-xs aria-pressed:bg-ink aria-pressed:text-white">{side === "left" ? leftLabel : rightLabel}</button>)}<button type="button" aria-label="Reset workspace layout" title="Reset workspace layout" className={windowButton} onClick={() => { setRevision(value => value + 1); setMobile("left"); }}><WindowIcon kind="fit"/></button></div>
    </div>
    <div ref={grid} className="adjustable-grid min-w-0 items-start" data-mobile={mobile}>
      <div className="adjustable-left min-w-0 space-y-[5px]" inert={wide ? layout.mode === "right" : mobile === "right"}>{left}</div>
      <div role="separator" aria-label="Resize workspace panels" aria-orientation="vertical" aria-valuemin={30} aria-valuemax={70} aria-valuenow={Math.round(layout.ratio)} aria-valuetext={`${Math.round(layout.ratio)} percent ${leftLabel.toLowerCase()}`} tabIndex={layout.mode === "both" ? 0 : -1} title="Drag to resize · Arrow keys to adjust · Double-click to balance" className="workspace-divider relative hidden h-full min-h-40 touch-none cursor-col-resize select-none items-stretch justify-center rounded-full outline-offset-[-2px] xl:flex" onDoubleClick={() => setLayout(previous => ({ ...previous, ratio: 50 }))} onKeyDown={event => { const value = event.key === "ArrowLeft" ? layout.ratio - 2 : event.key === "ArrowRight" ? layout.ratio + 2 : event.key === "Home" ? 30 : event.key === "End" ? 70 : null; if (value !== null) { event.preventDefault(); setLayout(previous => ({ ...previous, ratio: clamp(value, 30, 70) })); } }} onPointerDown={event => { if (event.button !== 0) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); drag.current = true; setDragging(true); resize(event); }} onPointerMove={resize} onPointerUp={() => { drag.current = false; setDragging(false); }} onPointerCancel={() => { drag.current = false; setDragging(false); }} onLostPointerCapture={() => { drag.current = false; setDragging(false); }}><span className="sticky top-[45vh] mt-16 flex h-16 w-[4px] rounded-full bg-white/25 transition-colors"/></div>
      <div className="adjustable-right min-w-0 space-y-[5px]" inert={wide ? layout.mode === "left" : mobile === "left"}>{right}</div>
    </div>
  </div></LayoutContext.Provider>;
}

export function AdjustablePanel({ name, title, number, actions, children, className = "", reveal = 0 }: { name: string; title: string; number?: string; actions?: ReactNode; children: ReactNode; className?: string; reveal?: number }) {
  const { scope, revision } = useContext(LayoutContext);
  const [panel, setPanel] = useLayout(`doctors.layout.${scope}.${name}`, defaultPanel, validPanel, revision);
  const [dragging, setDragging] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; height: number } | null>(null);
  const id = useId();
  useEffect(() => { if (reveal) setPanel({ collapsed: false, height: null }); }, [reveal, setPanel]);
  return <section aria-label={title} className={`adjustable-panel min-w-0 overflow-hidden rounded-[20px] bg-white ${className}`} data-collapsed={panel.collapsed} data-dragging={dragging}>
    <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6"><h2 className="flex min-w-0 items-center gap-3 text-[21px] tracking-[-.04em]">{number && <span className="text-xs text-black/30">{number}</span>}{title}</h2><div className="flex flex-wrap items-center gap-2">{actions}<button type="button" aria-label={`${panel.collapsed ? "Restore" : "Minimize"} ${title.toLowerCase()}`} title={panel.collapsed ? "Restore section" : "Minimize section"} aria-expanded={!panel.collapsed} aria-controls={id} className={windowButton} onClick={() => setPanel(previous => ({ ...previous, collapsed: !previous.collapsed }))}><WindowIcon kind={panel.collapsed ? "restore" : "minus"}/></button><button type="button" aria-label={`${panel.height === null ? "Enlarge" : "Fit"} ${title.toLowerCase()}`} title={panel.height === null ? "Enlarge section" : "Fit content"} className={windowButton} onClick={() => setPanel(previous => ({ collapsed: false, height: previous.height === null ? 640 : null }))}><WindowIcon kind={panel.height === null ? "expand" : "fit"}/></button></div></header>
    <div className="panel-reveal" inert={panel.collapsed} aria-hidden={panel.collapsed}><div className="min-h-0 overflow-hidden"><div id={id} ref={body} className="panel-body min-w-0 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-6" style={{ height: panel.height ?? undefined }}><div className="space-y-5">{children}</div></div>
      <div role="separator" aria-label={`Resize ${title.toLowerCase()} height`} aria-orientation="horizontal" aria-valuemin={120} aria-valuemax={1200} aria-valuenow={panel.height ?? Math.round(body.current?.getBoundingClientRect().height || 320)} tabIndex={panel.collapsed ? -1 : 0} title="Drag to adjust height · Arrow keys to resize · Double-click to fit content" className="panel-height-handle flex h-5 touch-none cursor-row-resize select-none items-center justify-center outline-offset-[-2px]" onDoubleClick={() => setPanel(previous => ({ ...previous, height: null }))} onKeyDown={event => { if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return; event.preventDefault(); const current = panel.height ?? body.current?.getBoundingClientRect().height ?? 320; setPanel(previous => ({ ...previous, height: event.key === "Home" ? 120 : event.key === "End" ? 1200 : clamp(current + (event.key === "ArrowDown" ? 40 : -40), 120, 1200) })); }} onPointerDown={event => { if (event.button !== 0) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); drag.current = { y: event.clientY, height: body.current?.getBoundingClientRect().height || 320 }; setDragging(true); }} onPointerMove={event => { if (drag.current) setPanel(previous => ({ ...previous, height: clamp(drag.current!.height + event.clientY - drag.current!.y, 120, 1200) })); }} onPointerUp={() => { drag.current = null; setDragging(false); }} onPointerCancel={() => { drag.current = null; setDragging(false); }} onLostPointerCapture={() => { drag.current = null; setDragging(false); }}><span className="h-[3px] w-9 rounded-full bg-black/15 transition-colors"/></div>
    </div></div>
  </section>;
}
