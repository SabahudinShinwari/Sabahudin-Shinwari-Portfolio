"use client";

import { useState, type CSSProperties } from "react";
import type { ProjectWithSlug } from "@/lib/schema";

export const categoryColour = (categories: string[], c: string) =>
  `var(--g${(Math.max(0, categories.indexOf(c)) % 6) + 1})`;

export function Projects({ projects }: { projects: ProjectWithSlug[] }) {
  const categories = [...new Set(projects.map((p) => p.category).filter(Boolean))];
  const [only, setOnly] = useState("");
  const shown = projects.filter((p) => !only || p.category === only);

  return (
    <div>
      {categories.length > 1 && (
        <div
          className="mb-10 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter projects by type"
        >
          {["", ...categories].map((c) => (
            <button
              key={c || "all"}
              type="button"
              aria-pressed={only === c}
              onClick={() => setOnly(c)}
              className={`wiggle flex min-h-11 items-center gap-2 rounded-lg border-[1.5px] px-4 font-medium transition-colors ${
  only === c
   ? "!border-ink !bg-ink !text-ground hover:!border-ink hover:!bg-ink hover:!text-ground"
    : "border-line text-soft hover:border-soft hover:bg-[var(--surface)] hover:!text-ink"
}`}
            >
              {c && (
                <span
                  className="dot"
                  style={{ "--c": categoryColour(categories, c) } as CSSProperties}
                />
              )}
              {c || "All"}
            </button>
          ))}
        </div>
      )}

      {shown.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => (
            <article
              key={p.slug}
              className={`group flex h-full flex-col overflow-hidden rounded-2xl border bg-[var(--surface)] transition duration-300 hover:-translate-y-1 hover:border-soft hover:shadow-xl ${
                p.featured ? "border-[var(--g2)]/70" : "border-line"
              }`}
            >
              <a
                href={`/projects/${p.slug}`}
                className="relative block overflow-hidden border-b border-line bg-[var(--ground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--g2)]"
                aria-label={`View ${p.title} project details`}
              >
                {p.image ? (
                  <img
                    src={p.image}
                    alt={`${p.title} project screenshot`}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top transition duration-500 group-hover:scale-[1.035]"
                  />
                ) : (
                  <div className="relative flex aspect-[16/10] w-full items-end overflow-hidden p-6">
                    <div
                      className="absolute -right-10 -top-16 h-56 w-56 rounded-full opacity-20 blur-3xl"
                      style={{ background: p.category ? categoryColour(categories, p.category) : "var(--g2)" }}
                    />
                    <div className="relative">
                      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-soft">Project</span>
                      <span className="narrow-type mt-2 block text-3xl font-semibold text-ink">{p.title}</span>
                    </div>
                  </div>
                )}
                {p.featured && (
                  <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-[var(--bg)]/90 px-3 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur">
                    Featured project
                  </span>
                )}
              </a>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {p.category ? (
                    <p className="flex items-center gap-2 text-sm text-soft">
                      <span
                        className="dot"
                        style={{ "--c": categoryColour(categories, p.category) } as CSSProperties}
                      />
                      {p.category}
                    </p>
                  ) : <span />}
                  {p.context && <span className="text-xs text-soft">{p.context}</span>}
                </div>

                <h3 className="narrow-type mt-3 text-2xl font-semibold leading-tight">
                  <a
                    href={`/projects/${p.slug}`}
                    className="decoration-2 underline-offset-4 transition group-hover:underline hover:underline"
                  >
                    {p.title}
                  </a>
                </h3>

                <p className="mt-3 flex-1 leading-relaxed text-soft">{p.summary}</p>

                {p.tech.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies used">
                    {p.tech.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-line bg-[var(--bg)] px-2.5 py-1 text-xs font-medium text-soft"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-4">
                  <a
                    href={`/projects/${p.slug}`}
                    className="font-semibold text-ink underline decoration-[var(--g2)] decoration-2 underline-offset-4 hover:text-soft"
                  >
                    View project
                  </a>
                  {p.demo && (
                    <a
                      className="link text-sm font-semibold"
                      href={p.demo}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${p.title} live app`}
                    >
                      Live demo
                    </a>
                  )}
                  {p.github && (
                    <a
                      className="link text-sm font-semibold"
                      href={p.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${p.title} source code on GitHub`}
                    >
                      GitHub
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-line p-8 text-center text-soft">
          No projects found in this category.
        </p>
      )}
    </div>
  );
}
