
"use client";

import { useState } from "react";
import { seeded } from "@/lib/kmeans";
import type { Content } from "@/lib/schema";

const SIZE = 720;
const MID = SIZE / 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

function twoLines(name: string) {
  if (name.length < 15 || !name.includes(" ")) return [name];
  const gaps = [...name.matchAll(/ /g)].map((m) => m.index!);
  const cut = gaps.reduce((a, b) =>
    Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a
  );
  return [name.slice(0, cut), name.slice(cut + 1)];
}

const round = (n: number) => Math.round(n * 10) / 10;

export function SkillMap({ skills }: { skills: Content["skills"] }) {
  const groups = skills.filter((g) => g.items.length).slice(0, 6);
  const [picked, setPicked] = useState<number | null>(null);
  const r = seeded(11);
  const turn = groups.length % 2
    ? -90
    : -90 + 180 / Math.max(groups.length, 1);

  return (
    <div>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="block w-full overflow-visible"
        role="group"
        aria-label="Interactive skill groups"
      >
        {/* Central skills hub */}
        <circle
          cx={MID}
          cy={MID}
          r={142}
          fill="var(--surface)"
          stroke="var(--line)"
          strokeWidth="2"
        />
        <circle
          cx={MID}
          cy={MID}
          r={130}
          fill="none"
          stroke="var(--g2)"
          strokeWidth="2"
          opacity="0.5"
        />
        <text
          x={MID}
          y={MID - 8}
          textAnchor="middle"
          className="narrow-type fill-ink"
          fontSize="42"
          fontWeight="700"
        >
          MY
        </text>
        <text
          x={MID}
          y={MID + 38}
          textAnchor="middle"
          className="narrow-type fill-ink"
          fontSize="42"
          fontWeight="700"
        >
          SKILLS
        </text>

        {/* Skill clusters and interactive dots */}
        {groups.map((g, i) => {
          const a = ((turn + (360 / groups.length) * i) * Math.PI) / 180;
          const cx = MID + Math.cos(a) * 282;
          const cy = MID + Math.sin(a) * 258;
          const spread = 19 * Math.sqrt(Math.min(g.items.length, 14)) + 9;
          const label = twoLines(g.name);
          const top =
            Math.sin(a) < -0.3
              ? cy - spread - 12 - (label.length - 1) * 30
              : cy + spread + 26;

          const dim = picked !== null && picked !== i;

          return (
            <g
              key={i}
              role="button"
              tabIndex={0}
              aria-pressed={picked === i}
              aria-label={`${g.name}: ${g.items.join(", ")}`}
              onClick={() => setPicked(picked === i ? null : i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setPicked(picked === i ? null : i);
                }
              }}
              onPointerEnter={(e) =>
                e.pointerType === "mouse" && setPicked(i)
              }
              onPointerLeave={(e) =>
                e.pointerType === "mouse" && setPicked(null)
              }
              className="cursor-pointer transition-opacity duration-200"
              opacity={dim ? 0.3 : 1}
            >
              <circle
                cx={round(cx)}
                cy={round(cy)}
                r={92}
                fill="transparent"
              />

              {g.items.slice(0, 14).map((item, n) => {
                const dist = 19 * Math.sqrt(n + 0.7);
                const x = cx + Math.cos(n * GOLDEN + i) * dist;
                const y = cy + Math.sin(n * GOLDEN + i) * dist;

                return (
                  <circle
                    key={n}
                    cx={round(x)}
                    cy={round(y)}
                    r={9}
                    className="map-point"
                    style={{
                      fill: `var(--g${i + 1})`,
                      "--dx": `${round(40 + r() * (SIZE - 80) - x)}px`,
                      "--dy": `${round(40 + r() * (SIZE - 80) - y)}px`,
                      "--wait": `${round(r() * 0.25)}s`,
                    } as React.CSSProperties}
                  />
                );
              })}

              <text
                x={round(cx)}
                textAnchor="middle"
                fontWeight={600}
                className="map-name fill-ink"
              >
                {label.map((line, n) => (
                  <tspan
                    key={n}
                    x={round(cx)}
                    y={round(top + n * 30)}
                  >
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>

      <div
  className="mx-auto mt-6 min-h-[3.4em] max-w-3xl"
  aria-live="polite"
>
  {picked === null ? (
    <p className="text-center text-soft">
      Each dot represents a skill. Select a group to explore.
    </p>
  ) : (
    <div className="flex flex-wrap justify-center gap-3">
      {groups[picked].items.map((skill, index) => (
        <span
          key={`${skill}-${index}`}
          className="rounded-full border border-line bg-[var(--surface)] px-4 py-2 text-sm font-medium text-ink shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--g2)]"
        >
          {skill}
        </span>
      ))}
    </div>
  )}
</div>
    </div>
  );
}
