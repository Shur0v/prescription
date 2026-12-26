"use client";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type FormEvent,
} from "react";
import { useModalFocus } from "./useModalFocus";
import { Motion } from "./Motion";
type Detail = { title: string; image?: string; text: string };
const descriptions: Record<string, string> = {
  "Digital prescriptions":
    "Explore the prescription writer: structured medicines, dosage, duration, instructions and follow-up notes, with a live document preview and PDF export.",
  "Patient history":
    "Bring a patient’s recorded profiles, prescriptions, observations and clinical history together in a searchable preview workspace. Live records depend on verified clinical access.",
  "Clinic management":
    "Explore a practice day with a clinic schedule, appointments, queue management and multiple practice locations using the synthetic preview.",
  "Custom documents":
    "Choose from four template layouts, adjust your professional details, branding, typography and paper size, then preview or export your own prescription document.",
  "Follow-up tools":
    "Keep follow-up tasks, recorded investigations and practice activity accessible in the workspace preview. Patient-facing reminders and connected delivery are planned for the verified rollout.",
  "Solo practices":
    "An independent doctor can explore a personal professional profile, reusable prescription templates and a searchable prescription library in the preview.",
  "General practice":
    "A general practitioner can explore everyday consultations, structured prescribing, observation history and follow-up planning in one workflow.",
  "Specialist care":
    "A specialist can explore keeping relevant clinical history, saved prescriptions, investigations and documented follow-ups together.",
  "Clinic teams":
    "Explore how a clinic team could organize schedules, a queue, multiple practices and a staff directory from the demonstration workspace.",
  "Outpatient care":
    "Explore a consultation from patient profile lookup through clear prescription writing, previewing the document and printing or exporting a PDF.",
  "Multi-clinic care":
    "Explore professional profile details, multiple clinic locations and practice schedules in the preview. Verified locations and patient access are planned for the clinical rollout.",
  "Prescription design":
    "Explore four customizable prescription layouts, with your professional name, clinic details, logo, colors, typography and signature options. The gallery imagery is illustrative design inspiration.",
  "Practice workflows":
    "Prescribe is designed for independent doctors, general practice, specialists and clinical teams. Explore how prescription authoring and practice organization fit into the daily clinical workflow.",
  "Clinical workflows":
    "These example scenarios show structured prescribing, return visits, professional documents and clinic organization. The imagery and logos are illustrative, and the current workspace uses synthetic data.",
};
export function Interactions({ children }: { children: ReactNode }) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [contact, setContact] = useState(false);
  const [signupStatus, setSignupStatus] = useState("");
  const [signupPending, setSignupPending] = useState(false);
  const [progress, setProgress] = useState(0);
  const modalRef = useRef<HTMLDivElement>(null);
  const open = Boolean(detail) || contact;
  useModalFocus(open, modalRef, () => {
    setDetail(null);
    setContact(false);
  });
  useEffect(() => {
    const update = () =>
      setProgress(
        window.scrollY /
          Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight,
          ),
      );
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  function click(event: MouseEvent<HTMLDivElement>) {
    const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>(
      "a",
    );
    if (!anchor) return;
    if (anchor.dataset.detail) {
      event.preventDefault();
      const card =
        anchor.closest(".team-box-3, .service-box-3, .portfolio-3-item") ||
        anchor.querySelector(".service-box-3") ||
        anchor;
      const cardTitle = card.querySelector(".name, .title")?.textContent?.replace(/\s+/g, " ").trim();
      const detailTitles: Record<string, string> = {
        work: "Prescription design",
        practice: "Practice workflows",
        blog: "Clinical workflows",
      };
      const title = cardTitle || detailTitles[anchor.dataset.detail] || "Clinical workflows";
      setDetail({
        title,
        image: card.querySelector("img")?.getAttribute("src") || undefined,
        text: descriptions[title] || descriptions["Clinical workflows"],
      });
    } else if (anchor.getAttribute("href") === "#contact") {
      event.preventDefault();
      setSignupStatus("");
      setContact(true);
    }
  }
  async function inquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSignupPending(true);
    setSignupStatus("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: new FormData(form).get("email") }),
      });
      const result = await response.json();
      setSignupStatus(result.message || "Please try again.");
      if (response.ok) form.reset();
    } catch {
      setSignupStatus("Could not save your email. Please try again.");
    } finally {
      setSignupPending(false);
    }
  }
  return (
    <div onClick={click}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[1000] focus:bg-white focus:p-4"
      >
        Skip to content
      </a>
      <div id="smooth-wrapper" inert={open} aria-hidden={open || undefined}>
        <div id="smooth-content">
          <div id="main-content">{children}</div>
        </div>
      </div>
      <Motion />
      {progress > 0.08 && (
        <button
          className="fixed bottom-24 right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg hover:bg-[#ffd80c]"
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <svg
            className="absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <circle
              cx="24"
              cy="24"
              r="22"
              fill="none"
              stroke="#111"
              strokeWidth="2"
              strokeDasharray={138.23}
              strokeDashoffset={138.23 * (1 - progress)}
            />
          </svg>
          <span aria-hidden="true">↑</span>
        </button>
      )}
      {open && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setDetail(null);
              setContact(false);
            }
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-[20px] bg-white p-6 md:p-10"
          >
            <button
              aria-label="Close dialog"
              className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-black/20 text-2xl hover:bg-[#ffd80c]"
              onClick={() => {
                setDetail(null);
                setContact(false);
              }}
            >
              ×
            </button>
            <h2 id="dialog-title" className="mb-6 pr-10 text-3xl">
              {contact ? "Clinician launch updates" : detail?.title}
            </h2>
            {contact ? (
              <form onSubmit={inquiry} className="grid gap-5">
                <p className="text-base leading-relaxed">
                  Register your interest in the Prescribe clinical rollout. We will save your email for clinician launch updates.
                </p>
                <label className="grid gap-2 text-base">
                  Your professional email
                  <input
                    className="rounded-xl border border-black/20 p-3"
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                  />
                </label>
                <button
                  type="submit"
                  disabled={signupPending}
                  className="rounded-xl bg-[#ffd80c] px-6 py-4 text-base hover:bg-black hover:text-white"
                >
                  {signupPending ? "Saving…" : "Join the launch list"}
                </button>
                <p role="status" className={signupStatus ? "text-sm" : "sr-only"}>{signupStatus}</p>
              </form>
            ) : (
              <>
                {detail?.image && (
                  <img
                    className="mb-6 max-h-96 w-full rounded-xl object-cover"
                    src={detail.image}
                    alt={detail.title}
                  />
                )}
                <p className="text-lg leading-relaxed">{detail?.text}</p>
                <button
                  className="mt-6 rounded-xl bg-[#ffd80c] px-6 py-4 text-base"
                  onClick={() => {
                    setDetail(null);
                    setSignupStatus("");
                    setContact(true);
                  }}
                >
                  Get clinician updates
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
