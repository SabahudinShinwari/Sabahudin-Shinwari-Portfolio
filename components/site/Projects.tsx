"use client";

import { useState } from "react";
import type { ProjectWithSlug } from "@/lib/schema";

export const categoryColour = (categories: string[], c: string) => `var(--g${(Math.max(0, categories.indexOf(c)) % 6) + 1})`;

export function Projects({ projects }: { projects: ProjectWithSlug[] }) {
  const categories = [...new Set(projects.map((p) => p.category).filter(Boolean))];
  const [only, setOnly] = useState("");
  const shown = projects.filter((p) => !only || p.category === only);
  const big = shown.filter((p) => p.featured);
  const rest = shown.filter((p) => !p.featured);

  return (
    <>
      {categories.length > 1 && (
        <div className="mb-12 flex flex-wrap gap-2" role="group" aria-label="Filter projects by type">
          {["", ...categories].map((c) => (
            <button
              key={c || "all"}
              aria-pressed={only === c}
              onClick={() => setOnly(c)}
              className={`wiggle flex min-h-11 items-center gap-2 rounded-lg border-[1.5px] px-4 font-medium transition-colors ${only === c ? "border-ink" : "border-line text-soft hover:border-soft hover:text-ink"}`}
            >
              {c && <span className="dot" style={{ "--c": categoryColour(categories, c) } as React.CSSProperties} />}
              {c || "All"}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-16 lg:gap-24">
        {big.map((p) => (
          <article key={p.slug} className={p.image ? "grid items-center gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : "max-w-[46rem]"}>
            {p.image && (
              <a href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden className="wiggle wiggle-big block overflow-hidden rounded-xl border border-line">
                <img src={p.image} alt="" loading="lazy" className="aspect-[16/9.2] w-full object-cover object-top" />
              </a>
            )}
            <div>
              <Category p={p} categories={categories} />
              <h3 className="narrow-type mt-2 text-[2.1rem] lg:text-[2.6rem]">
                <a href={`/projects/${p.slug}`} className="hover:underline hover:decoration-2 hover:underline-offset-4">{p.title}</a>
              </h3>
              <p className="mt-4 text-lg">{p.summary}</p>
              <p className="mt-4 text-soft">{p.tech.join(", ")}</p>
              <Links p={p} className="mt-6" />
            </div>
          </article>
        ))}
      </div>

      {rest.length > 0 && (
        <ul className={`divide-y divide-line border-y border-line ${big.length ? "mt-20" : ""}`}>
          {rest.map((p) => (
            <li key={p.slug} className="grid gap-x-12 gap-y-3 py-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
              <div>
                <h3 className="text-xl font-semibold leading-snug">
                  <a href={`/projects/${p.slug}`} className="hover:underline hover:underline-offset-4">{p.title}</a>
                </h3>
                <Category p={p} categories={categories} className="mt-1" />
              </div>
              <div>
                <p>{p.summary}</p>
                <div className="mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-1">
                  <span className="text-soft">{p.tech.join(", ")}</span>
                  <Links p={p} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Category({ p, categories, className = "" }: { p: ProjectWithSlug; categories: string[]; className?: string }) {
  if (!p.category) return null;
  return (
    <p className={`flex items-center gap-2 text-soft ${className}`}>
      <span className="dot" style={{ "--c": categoryColour(categories, p.category) } as React.CSSProperties} />
      {p.category}
    </p>
  );
}

function Links({ p, className = "" }: { p: ProjectWithSlug; className?: string }) {
  if (!p.demo && !p.github) return null;
  return (
    <span className={`flex flex-wrap gap-x-6 gap-y-2 font-semibold ${className}`}>
      {p.demo && <a className="link" href={p.demo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.title}`}>Open the app</a>}
      {p.github && <a className="link" href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`Code for ${p.title} on GitHub`}>Code on GitHub</a>}
    </span>
  );
}
