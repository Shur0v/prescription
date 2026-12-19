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
  "Interaction Design":
    "We craft thoughtful interfaces and intuitive experiences, working closely with our senior designers and developers to bring your product to life.",
  "Website Development":
    "From concept to launch, we design and develop responsive websites that bring your brand to life on every screen.",
  "SaaS Product Design":
    "We help turn product concepts into clear, useful digital experiences through research, prototyping and interface design.",
  "Digital Marketing":
    "We help brands grow and show their success to the world with creative campaigns and memorable digital experiences.",
  "Brand Guidelines":
    "We build consistent visual identities and practical guidelines to keep your brand recognizable across every touchpoint.",
};
export function Interactions({ children }: { children: ReactNode }) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [contact, setContact] = useState(false);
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
      const title =
        card
          .querySelector(".name, .title")
          ?.textContent?.replace(/\s+/g, " ")
          .trim() ||
        (anchor.dataset.detail === "work"
          ? "Selected Work"
          : anchor.textContent?.trim() || "Our expertise");
      const post = card.querySelector(".post")?.textContent;
      setDetail({
        title,
        image: card.querySelector("img")?.getAttribute("src") || undefined,
        text:
          descriptions[title] ||
          (post
            ? `${post}. Part of our talented and creative team. We work closely with our team of senior designers and developers to craft outstanding digital products.`
            : "Design, Branding, Website, and Marketing. A selection of our creative work, crafted with full-service care."),
      });
    } else if (anchor.getAttribute("href") === "#contact") {
      event.preventDefault();
      setContact(true);
    }
  }
  function inquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(
      `Project inquiry from ${data.get("name")}`,
    );
    const body = encodeURIComponent(
      `Name: ${data.get("name")}\nEmail: ${data.get("email")}\n\n${data.get("message")}`,
    );
    window.location.href = `mailto:info@ravextheme.com?subject=${subject}&body=${body}`;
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
              {contact ? "Let’s work together" : detail?.title}
            </h2>
            {contact ? (
              <form onSubmit={inquiry} className="grid gap-5">
                <p className="text-base leading-relaxed">
                  Tell us about your project. Send your inquiry to
                  info@ravextheme.com using your email app.
                </p>
                <label className="grid gap-2 text-base">
                  Your name
                  <input
                    className="rounded-xl border border-black/20 p-3"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={100}
                  />
                </label>
                <label className="grid gap-2 text-base">
                  Your email
                  <input
                    className="rounded-xl border border-black/20 p-3"
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                  />
                </label>
                <label className="grid gap-2 text-base">
                  About your project
                  <textarea
                    className="min-h-32 rounded-xl border border-black/20 p-3"
                    name="message"
                    required
                    maxLength={4000}
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-xl bg-[#ffd80c] px-6 py-4 text-base hover:bg-black hover:text-white"
                >
                  Open email app
                </button>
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
                    setContact(true);
                  }}
                >
                  Discuss a project
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
