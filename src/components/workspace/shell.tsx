"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useWorkspace } from "./provider";
import { initials, formatDate, ownPrescriptions } from "@/lib/workspace";
import { Brand } from "@/components/brand";
import { Modal } from "@/components/ui";
import { AuthDialog } from "./auth-dialog";
import { Action, card, Empty, Icon, input, Pill } from "./primitives";
import { getPractice, moduleSpecs, type ModuleKey } from "@/lib/practice";
import { AttentionFeed, PracticeSearchResults } from "./attention-feed";

const navigation = [
  { href: "/dashboard", label: "Overview", icon: "grid", group: "Your day" },
  ...(["appointments", "tasks", "messages"] as ModuleKey[]).map(key => ({ href: `/dashboard/${key}`, label: key === "appointments" ? "Appointments & queue" : key === "tasks" ? "Tasks & follow-ups" : "Communication", icon: moduleSpecs[key].icon, group: "Your day" })),
  { href: "/dashboard/prescriptions", label: "Prescriptions", icon: "file", group: "Clinical workspace" },
  { href: "/dashboard/bloodnet", label: "BloodNet connection", icon: "heart", group: "Clinical workspace" },
  { href: "/dashboard/patients", label: "Patient charts", icon: "users", group: "Clinical workspace" },
  { href: "/dashboard/templates", label: "Prescription editor", icon: "edit", group: "Clinical workspace" },
  ...(["health", "library", "investigations", "documents"] as ModuleKey[]).map(key => ({ href: `/dashboard/${key}`, label: ({ health: "Clinical history", library: "Clinical toolkit", investigations: "Investigations", documents: "Referrals & documents" } as Record<string, string>)[key], icon: moduleSpecs[key].icon, group: "Clinical workspace" })),
  ...(["billing", "clinics", "team"] as ModuleKey[]).map(key => ({ href: `/dashboard/${key}`, label: ({ billing: "Invoices & payments", clinics: "Clinics & availability", team: "Practice team" } as Record<string, string>)[key], icon: moduleSpecs[key].icon, group: "Practice management" })),
  { href: "/dashboard/analytics", label: "Practice insights", icon: "chart", group: "Practice management" },
  { href: "/dashboard/activity", label: "Activity history", icon: "shield", group: "Practice management" },
  { href: "/dashboard/tools", label: "Data & feature map", icon: "download", group: "Practice management" },
  { href: "/dashboard/settings", label: "Settings", icon: "settings", group: "Practice management" },
];


export function AccessGate({ children, patient = false }: { children: ReactNode; patient?: boolean }) {
  const { state, ready } = useWorkspace();
  const [mode, setMode] = useState<"login" | "register" | null>(null);
  const router = useRouter();
  useEffect(() => { if (ready && state.session?.role === "patient" && !patient) router.replace("/patient"); }, [ready, state.session?.role, patient, router]);
  if (!ready) return <div className="m-2.5 flex min-h-[90dvh] items-center justify-center rounded-[20px] bg-white"><span className="animate-pulse text-sm tracking-[.1em]">OPENING YOUR WORKSPACE…</span></div>;
  if (!state.session) return <><div className="m-2.5 flex min-h-[calc(100dvh_-_20px)] flex-col items-center justify-center rounded-[20px] bg-white p-8 text-center"><Brand/><Pill>Administrator preview</Pill><h1 className="mt-10 max-w-xl text-6xl leading-[.95] tracking-[-.07em]">A little more care.<br/><span className="text-black/40">A little less paperwork.</span></h1><p className="mt-6 mb-8 max-w-sm text-sm leading-relaxed text-black/50">Sign in with the administrator account to use the synthetic preview.</p><div className="flex gap-2"><Action onClick={() => setMode("login")}>Login <Icon name="arrow" size={16}/></Action><Action secondary onClick={() => setMode("register")}>Register</Action><Action secondary href="/">Landing page</Action></div></div><AuthDialog mode={mode} onClose={() => setMode(null)} onSwitch={setMode}/></>;
  if (state.session.role === "patient" && !patient) return null;
  return children;
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { state, signOut } = useWorkspace();
  const [menu, setMenu] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(238);
  const [resizingSidebar, setResizingSidebar] = useState(false);
  const sidebarDrag = useRef(false);
  useEffect(() => { try { const width = Number(localStorage.getItem("doctors.sidebar.width")); if (width >= 200 && width <= 340) setSidebarWidth(width); } catch {} }, []);
  useEffect(() => { const timer = setTimeout(() => { try { localStorage.setItem("doctors.sidebar.width", String(sidebarWidth)); } catch {} }, 180); return () => clearTimeout(timer); }, [sidebarWidth]);
  useEffect(() => { try { setCollapsed(localStorage.getItem("doctors.sidebar.collapsed") === "true"); } catch {} }, []);
  function toggleSidebar() { setCollapsed(value => { const next = !value; try { localStorage.setItem("doctors.sidebar.collapsed", String(next)); } catch {} return next; }); }
  const [searchOpen, setSearchOpen] = useState(false);
  const [activity, setActivity] = useState(false);
  const [search, setSearch] = useState("");
  const records = ownPrescriptions(state);
  const current = navigation.find(n => n.href !== "/dashboard" && pathname.startsWith(n.href))?.label || "Overview";
  useEffect(() => {
    function handle(event: KeyboardEvent) {
      if (document.querySelector("dialog[open]")) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setSearchOpen(true); }
      if (event.key.toLowerCase() === "n" && !event.metaKey && !event.ctrlKey && !(event.target instanceof HTMLElement && (event.target.matches("input, textarea, select") || event.target.isContentEditable))) { event.preventDefault(); router.push("/dashboard/prescriptions/new"); }
    }
    window.addEventListener("keydown", handle); return () => window.removeEventListener("keydown", handle);
  }, [router]);
  function Nav({ compact = false, rail = false }: { compact?: boolean; rail?: boolean }) { return <nav id={!compact && !menu ? "workspace-navigation" : undefined} aria-label={compact ? "Mobile workspace navigation" : "Workspace navigation"} className={compact ? "flex gap-1 overflow-x-auto p-2" : rail ? "mt-4 min-h-0 flex-1 space-y-1 overflow-y-auto [scrollbar-width:none]" : "mt-5 min-h-0 flex-1 overflow-y-auto pr-1"}>{navigation.map((item, index) => <div key={item.href} className="shrink-0">{!compact && !rail && (index === 0 || navigation[index - 1].group !== item.group) && <p className="px-3 pt-5 pb-2 text-[9px] tracking-[.1em] text-black/35 uppercase">{item.group}</p>}<Link href={item.href} onClick={() => setMenu(false)} aria-label={rail ? item.label : undefined} title={rail ? item.label : undefined} aria-current={(item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href)) ? "page" : undefined} className={`flex items-center rounded-[12px] text-[11px] leading-normal transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${rail ? "h-11 w-full justify-center text-white hover:bg-white/10 aria-[current=page]:bg-white/15 aria-[current=page]:ring-1 aria-[current=page]:ring-inset aria-[current=page]:ring-white/30" : "gap-2.5 px-3 py-3 aria-[current=page]:bg-ink aria-[current=page]:text-white hover:bg-black/5"} ${compact ? "whitespace-nowrap" : ""}`}><Icon name={item.icon} size={rail ? 20 : 17}/>{!rail && item.label}{item.label === "Prescriptions" && !compact && !rail && <span className="ml-auto rounded-full border border-current/20 px-1.5 py-0.5 text-[9px]">{records.length}</span>}</Link></div>)}</nav>; }
  return <>
    <div data-resizing={resizingSidebar} style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties} className={`workspace-shell grid min-h-dvh gap-[5px] p-2.5 ${collapsed ? "lg:grid-cols-[76px_minmax(0,1fr)]" : "lg:grid-cols-[var(--sidebar-width)_minmax(0,1fr)]"}`}>
      <aside aria-label="Workspace sidebar" data-collapsed={collapsed} className={`sticky top-2.5 hidden h-[calc(100dvh_-_20px)] min-h-0 flex-col lg:flex ${collapsed ? "px-[5px] py-3 text-white" : `${card} overflow-y-auto p-5`}`}>
        <Link href="/" aria-label="Prescribe landing page" title={collapsed ? "Prescribe landing page" : undefined} className={collapsed ? "flex h-12 shrink-0 items-center justify-center rounded-xl [&_svg]:shrink-0" : "py-3"}><Brand compact={collapsed}/></Link>
        {collapsed ? <div className="mt-5 shrink-0 rounded-[19px] bg-white p-[5px]" data-testid="collapsed-prescription-frame"><Link href="/dashboard/prescriptions/new" aria-label="New prescription" title="New prescription" className="flex aspect-square w-full items-center justify-center rounded-[14px] bg-accent text-ink transition-colors hover:bg-accent/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><Icon name="plus" size={24}/></Link></div> : <Action href="/dashboard/prescriptions/new" className="mt-5 shrink-0"><Icon name="plus" size={16}/>New prescription</Action>}<Nav rail={collapsed}/>
        <div className={`mt-4 shrink-0 border-t pt-4 ${collapsed ? "border-white/20" : "border-black/10"}`}>{!collapsed && <p className="mb-3 text-[9px] leading-relaxed text-black/40">Preview workspace · Synthetic records.</p>}<Link href="/dashboard/settings" aria-label={collapsed ? "Your practice profile" : undefined} title={collapsed ? state.profile.name : undefined} className={`flex items-center ${collapsed ? "justify-center rounded-xl py-1" : "gap-3"}`}><span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs ${collapsed ? "border border-white/40 text-white" : "bg-accent"}`}>{initials(state.profile.name)}</span>{!collapsed && <><span className="min-w-0"><span className="block truncate text-xs">{state.profile.name}</span><span className="mt-1 block text-[10px] text-black/45">Your practice profile</span></span><Icon name="arrow" size={14}/></>}</Link></div>
        {!collapsed && <div role="separator" aria-label="Resize sidebar" aria-orientation="vertical" aria-valuemin={200} aria-valuemax={340} aria-valuenow={sidebarWidth} tabIndex={0} title="Drag to resize sidebar · Double-click to reset" className="absolute inset-y-5 right-0 z-10 flex w-[5px] touch-none cursor-col-resize items-center justify-center rounded-full hover:bg-accent focus-visible:bg-accent" onDoubleClick={() => setSidebarWidth(238)} onKeyDown={event => { if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return; event.preventDefault(); setSidebarWidth(value => event.key === "Home" ? 200 : event.key === "End" ? 340 : Math.min(340, Math.max(200, value + (event.key === "ArrowRight" ? 10 : -10)))); }} onPointerDown={event => { if (event.button !== 0) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); sidebarDrag.current = true; setResizingSidebar(true); }} onPointerMove={event => { if (sidebarDrag.current) { const left = event.currentTarget.parentElement!.getBoundingClientRect().left; setSidebarWidth(Math.min(340, Math.max(200, event.clientX - left))); } }} onPointerUp={() => { sidebarDrag.current = false; setResizingSidebar(false); }} onPointerCancel={() => { sidebarDrag.current = false; setResizingSidebar(false); }} onLostPointerCapture={() => { sidebarDrag.current = false; setResizingSidebar(false); }}><span className="h-10 w-[2px] rounded-full bg-black/15"/></div>}
      </aside>
      <div className="min-w-0 space-y-[5px]">
        <header className={`${card} flex min-h-[86px] flex-wrap items-center justify-between gap-3 px-5 py-4 md:px-7`}>
          <div className="flex items-center gap-3"><button type="button" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!collapsed} aria-controls="workspace-navigation" onClick={toggleSidebar} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="hidden size-10 shrink-0 items-center justify-center rounded-xl border border-black/15 hover:bg-black/5 focus-visible:outline-2 lg:flex"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18"/><path d={collapsed ? "m13 9 3 3-3 3" : "m17 9-3 3 3 3"}/></svg></button><button type="button" aria-label="Open workspace menu" onClick={() => setMenu(true)} className="rounded-xl border border-black/15 p-2 lg:hidden"><Icon name="menu"/></button><div><p className="text-[10px] tracking-[.1em] text-black/40 uppercase">Your workspace /</p><p className="mt-2 text-sm">{current}</p></div></div>
          <div className="flex items-center gap-2"><button type="button" aria-label="Search workspace" onClick={() => setSearchOpen(true)} className="flex min-h-10 items-center gap-3 rounded-xl border border-black/15 px-3 text-black/50"><Icon name="search" size={17}/><span className="hidden text-xs md:inline">Find a patient or prescription</span><kbd className="hidden rounded border border-black/15 px-1.5 py-1 text-[9px] xl:inline">⌘ K</kbd></button><button type="button" aria-label="Recent activity" onClick={() => setActivity(true)} className="rounded-xl border border-black/15 p-2.5"><Icon name="bell" size={18}/></button><button type="button" aria-label="Logout" onClick={() => { signOut(); }} className="rounded-xl border border-black/15 p-2.5 hover:bg-accent"><Icon name="logout" size={18}/></button></div>
        </header>
        <div className={`${card} lg:hidden`}><Nav compact/></div>
        <main id="main" className="min-w-0 space-y-[5px]">{children}</main>
        <footer className={`${card} flex flex-wrap items-center justify-between gap-3 px-6 py-4 text-[10px] leading-relaxed text-black/40`}><span>© 2026 Prescribe · Designed around your day.</span><span>Administrator preview <span className="mx-2">·</span><Link href="/" className="text-ink underline underline-offset-4">Back to the landing page ↗</Link></span></footer>
      </div>
    </div>
    <Modal open={menu} onClose={() => setMenu(false)} title="Your workspace"><Nav/><div className="mt-5"><Action href="/">Landing page</Action></div></Modal>
    <Modal open={searchOpen} onClose={() => setSearchOpen(false)} title="Find something."><label><span className="sr-only">Search prescriptions and patients</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Patient, ID, prescription, or workspace…" className={input}/></label><div className="mt-5 space-y-2"><PracticeSearchResults query={search} onNavigate={() => setSearchOpen(false)}/>{records.filter(p => `${p.patient.name} ${p.patient.id} ${p.id} ${p.diagnosis}`.toLowerCase().includes(search.toLowerCase())).slice(0, 4).map(p => <Link key={p.id} href={`/dashboard/prescriptions/${p.id}`} onClick={() => setSearchOpen(false)} className="flex items-center justify-between gap-4 rounded-xl bg-black/5 p-4 hover:bg-accent"><span className="text-sm">{p.patient.name || "Untitled patient"}<span className="mt-2 block text-[10px] text-black/45">{p.id} · {p.patient.id || "No linked ID"}</span></span><Icon name="arrow" size={16}/></Link>)}{state.patients.filter(p => `${p.name} ${p.id}`.toLowerCase().includes(search.toLowerCase())).slice(0, 3).map(p => <Link key={p.id} href={`/dashboard/patients/${p.id}`} onClick={() => setSearchOpen(false)} className="flex items-center justify-between rounded-xl border border-black/10 p-4 text-sm">{p.name} · Patient chart {p.id}<Icon name="users" size={16}/></Link>)}{navigation.filter(n => n.label.toLowerCase().includes(search.toLowerCase())).slice(0, 4).map(n => <Link key={n.href} href={n.href} onClick={() => setSearchOpen(false)} className="flex items-center justify-between p-3 text-xs text-black/50">{n.label}<Icon name={n.icon} size={15}/></Link>)}</div></Modal>
    <Modal open={activity} onClose={() => setActivity(false)} title="Your recent activity."><Pill>Latest in your practice</Pill><AttentionFeed onNavigate={() => setActivity(false)}/><div className="mt-6 divide-y divide-black/10">{[...records].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 7).map(p => <Link href={`/dashboard/prescriptions/${p.id}`} onClick={() => setActivity(false)} key={p.id} className="flex items-center gap-4 py-4"><span className="rounded-full bg-accent p-3"><Icon name={p.status === "draft" ? "edit" : "check"} size={18}/></span><span className="text-sm leading-relaxed">{p.status === "draft" ? "Draft updated" : "Prescription saved"} for {p.patient.name || "a patient"}<span className="block text-xs text-black/45">{formatDate(p.updatedAt)} · {p.id}</span></span></Link>)}</div></Modal>
  </>;
}
