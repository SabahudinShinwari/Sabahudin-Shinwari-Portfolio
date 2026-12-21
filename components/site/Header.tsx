"use client";

import { useEffect, useRef, useState } from "react";

import { MODE_KEY } from "./mode";

export function Header({ name, nav, resume, home = "" }: { name: string; nav: { id: string; title: string }[]; resume: string; home?: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  const swap = (e: React.MouseEvent) => {
    // In the dashboard preview this is the preview frame, not the whole page.
    const root = e.currentTarget.closest<HTMLElement>("[data-mode]")!;
    const next = root.dataset.mode === "dark" ? "light" : "dark";
    root.dataset.mode = next;
    if (root !== document.documentElement) return;
    try {
      localStorage.setItem(MODE_KEY, next);
    } catch {}
  };
  const links = [...nav, { id: "contact", title: "Contact" }];

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-ground">
      <div className="wrap flex min-h-[4.25rem] items-center justify-between gap-6">
        <a href={`${home}#top`} className="text-lg font-semibold">{name}</a>
        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {links.map((l) => <a key={l.id} href={`${home}#${l.id}`} className="wiggle text-soft transition-colors hover:text-ink">{l.title}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          {resume && <a href={resume} target="_blank" rel="noopener" className="btn btn-line hidden sm:inline-flex">Resume</a>}
          <button onClick={swap} aria-label="Switch between dark and light" className="grid size-11 place-items-center rounded-lg hover:bg-surface">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" /></svg>
          </button>
          <button ref={button} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" className="btn btn-line lg:hidden">{open ? "Close" : "Menu"}</button>
        </div>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="wrap flex flex-col border-t border-line pb-4 pt-2 lg:hidden">
          {links.map((l) => <a key={l.id} href={`${home}#${l.id}`} onClick={() => setOpen(false)} className="py-3 text-lg font-medium">{l.title}</a>)}
          {resume && <a href={resume} target="_blank" rel="noopener" className="py-3 text-lg font-medium sm:hidden">Resume</a>}
        </nav>
      )}
    </header>
  );
}
