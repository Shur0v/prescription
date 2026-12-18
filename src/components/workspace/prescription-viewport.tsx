"use client";

import { useEffect, useRef, useState } from "react";
import type { Prescription } from "@/lib/workspace";
import { PrescriptionPaper } from "./prescription-paper";

type View = { scale: number; x: number; y: number };
export function PrescriptionViewport({ record }: { record: Prescription }) {
  const stage = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLElement>(null);
  const [view, setView] = useState<View>({ scale: .5, x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const fit = () => {
    if (!stage.current || !paper.current) return;
    const { clientWidth: w, clientHeight: h } = stage.current;
    const height = paper.current.scrollHeight;
    const scale = Math.max(.05, Math.min((w - 32) / 794, (h - 32) / height));
    setView({ scale, x: (w - 794 * scale) / 2, y: (h - height * scale) / 2 });
  };
  useEffect(() => {
    const observer = new ResizeObserver(fit);
    if (stage.current) observer.observe(stage.current);
    if (paper.current) observer.observe(paper.current);
    return () => observer.disconnect();
  }, []);
  function zoom(factor: number, x?: number, y?: number) {
    const el = stage.current;
    if (!el) return;
    const px = x ?? el.clientWidth / 2, py = y ?? el.clientHeight / 2;
    setView(old => {
      const scale = Math.min(3, Math.max(.1, old.scale * factor));
      return { scale, x: px - (px - old.x) * scale / old.scale, y: py - (py - old.y) * scale / old.scale };
    });
  }
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      zoom(Math.exp(-event.deltaY * (event.deltaMode === 1 ? .04 : .002)), event.clientX - rect.left, event.clientY - rect.top);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  const stop = () => { drag.current = null; setDragging(false); };
  return <div className="prescription-artboard prescription-viewer">
    <div className="preview-toolbar">
      <span>{record.template.paper === "letter" ? "US Letter · 215.9 × 279.4 mm" : "A4 · 210 × 297 mm"}</span>
      <div className="flex items-center gap-2"><button type="button" aria-label="Zoom out" onClick={() => zoom(1 / 1.2)}>−</button><output aria-label="Preview zoom">{Math.round(view.scale * 100)}%</output><button type="button" aria-label="Zoom in" onClick={() => zoom(1.2)}>+</button><button type="button" onClick={fit}>Fit page</button></div>
    </div>
    <div ref={stage} className="preview-viewport" role="region" aria-label="Read-only prescription preview" tabIndex={0} data-dragging={dragging}
      onDoubleClick={fit}
      onKeyDown={e => {
        if (e.key === "0") { e.preventDefault(); fit(); }
        else if (e.key === "+" || e.key === "=") { e.preventDefault(); zoom(1.2); }
        else if (e.key === "-") { e.preventDefault(); zoom(1 / 1.2); }
        else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault(); setView(v => ({ ...v, x: v.x + (e.key === "ArrowLeft" ? 40 : e.key === "ArrowRight" ? -40 : 0), y: v.y + (e.key === "ArrowUp" ? 40 : e.key === "ArrowDown" ? -40 : 0) }));
        }
      }}
      onPointerDown={e => { if (e.button !== 0) return; e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY }; setDragging(true); }}
      onPointerMove={e => { if (!drag.current) return; const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y; drag.current = { x: e.clientX, y: e.clientY }; setView(v => ({ ...v, x: v.x + dx, y: v.y + dy })); }}
      onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
      <div className="prescription-sheet preview-document" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}><PrescriptionPaper record={record} paperRef={paper}/></div>
    </div>
    <p className="preview-help">Read-only · Drag to move · Scroll to zoom · Double-click to fit</p>
  </div>;
}
