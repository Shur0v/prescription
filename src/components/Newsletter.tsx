"use client";
import { useState, type FormEvent } from "react";
export function Newsletter() {
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setStatus("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: new FormData(form).get("email") }),
      });
      const result = await response.json();
      setStatus(result.message);
      if (response.ok) form.reset();
    } catch {
      setStatus("Could not save your email. Please try again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <form onSubmit={submit} className="footer-3-subscribe-form">
      <div className="input-field">
        <input
          type="email"
          name="email"
          aria-label="Email address"
          placeholder="Your professional email"
          required
          maxLength={254}
        />
        <button
          disabled={pending}
          type="submit"
          className="subscribe-btn"
          aria-label="Sign up for clinician launch updates"
        >
          <span className="icon">
            <img className="first" src="/images/original/icon-s-14.webp" alt="" />
            <img className="second" src="/images/original/icon-s-14.webp" alt="" />
          </span>
        </button>
      </div>
      <p
        className={status || pending ? "mt-3 text-sm" : "sr-only"}
        role="status"
      >
        {pending ? "Saving…" : status}
      </p>
    </form>
  );
}
