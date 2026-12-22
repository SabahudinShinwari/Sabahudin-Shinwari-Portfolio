
"use client";

import { useEffect, useRef, useState } from "react";
import { MODE_KEY } from "./mode";

export function Header({
  name,
  nav,
  resume,
  home = "",
}: {
  name: string;
  nav: { id: string; title: string }[];
  resume: string;
  home?: string;
}) {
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
    <header className="sticky top-0 z-50 border-b border-line bg-ground/90 backdrop-blur-xl shadow-lg shadow-black/[0.04]">

      <div className="wrap flex min-h-[5.5rem] items-center justify-between gap-5">

        {/* BRAND */}
        <a
          href={`${home}#top`}
          className="group flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-teal-400 to-blue-500 shadow-md shadow-teal-400/40 transition-transform group-hover:scale-125" />

          <span className="bg-gradient-to-r from-teal-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
            {name}
          </span>
        </a>

        {/* DESKTOP NAVIGATION */}
        <nav
          aria-label="Main"
         className="hidden items-center gap-2 lg:flex"
        >
          {links.map((l) => (
            <a
              key={l.id}
              href={`${home}#${l.id}`}
              className="wiggle whitespace-nowrap rounded-full px-4 py-2 text-lg font-medium text-soft transition-all duration-300 hover:bg-surface hover:text-teal-400 hover:shadow-sm"
            >
              {l.title}
            </a>
          ))}
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="flex shrink-0 items-center gap-3">

          {resume && (
            <a
              href={resume}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-xl bg-gradient-to-r from-teal-400 to-blue-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-md shadow-teal-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-teal-500/30 sm:inline-flex"
            >
              Resume <span className="ml-2">↗</span>
            </a>
          )}

          {/* THEME TOGGLE */}
          <button
            onClick={swap}
            aria-label="Switch between dark and light"
            className="grid size-10 place-items-center rounded-xl border border-line text-ink transition-all duration-300 hover:border-teal-400 hover:bg-surface hover:text-teal-400"
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M12 3a9 9 0 0 1 0 18z"
                fill="currentColor"
              />
            </svg>
          </button>

          {/* MOBILE MENU */}
          <button
            ref={button}
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="menu"
            className="btn btn-line lg:hidden"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION */}
      {open && (
        <nav
          id="menu"
          aria-label="Main"
          className="wrap flex flex-col gap-1 border-t border-line pb-4 pt-3 lg:hidden"
        >
          {links.map((l) => (
            <a
              key={l.id}
              href={`${home}#${l.id}`}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-base font-medium text-soft transition-colors hover:bg-surface hover:text-teal-400"
            >
              {l.title}
            </a>
          ))}

          {resume && (
            <a
              href={resume}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 rounded-xl bg-gradient-to-r from-teal-400 to-blue-500 px-4 py-3 text-center font-bold text-slate-950 sm:hidden"
            >
              View Resume ↗
            </a>
          )}
        </nav>
      )}
    </header>
  );
}
