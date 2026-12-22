
"use client";

import type { FormEvent } from "react";

export default function ContactForm({ email }: { email: string }) {
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const data = new FormData(e.currentTarget);

    const name = String(data.get("name") || "");
    const sender = String(data.get("email") || "");
    const subject = String(data.get("subject") || "");
    const message = String(data.get("message") || "");

    const body = `Name: ${name}\nEmail: ${sender}\n\n${message}`;

    window.location.href =
      `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-5 sm:p-6"
    >
      <div>
        <h3 className="text-xl font-bold">Send Me a Message</h3>
        <p className="mt-2 text-sm text-soft">
          Have a question or opportunity? Let's talk.
        </p>
      </div>

      <input type="text" name="name" placeholder="Your Name"
        required
        className="w-full rounded-xl border border-line bg-bg px-4 py-2 outline-none transition focus:border-[var(--g2)]"
      />

      <input type="email" name="email" placeholder="Your Email"
        required
        className="w-full rounded-xl border border-line bg-bg px-4 py-4 outline-none transition focus:border-[var(--g2)]"
      />

      <input type="text" name="subject" placeholder="Subject"
        required
        className="w-full rounded-xl border border-line bg-bg px-4 py-4 outline-none transition focus:border-[var(--g2)]"
      />

      <textarea name="message" placeholder="Your Message"
        rows={2.5}
        required
        className="w-full min-h-[90px] resize-y rounded-xl border border-line bg-bg px-4 py-3 outline-none transition focus:border-[var(--g2)]"
      />

      <button type="submit"
        className="w-full rounded-xl bg-[var(--g2)] px-6 py-3 font-bold text-[#102033] transition hover:opacity-90 hover:-translate-y-0.5"
      >
        Send Message →
      </button>

      <p className="text-xs text-soft">
        Submitting opens your default email application
        with your message prepared for sending.
      </p>
    </form>
  );
}
