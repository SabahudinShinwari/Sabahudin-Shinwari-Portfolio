"use client";

import { useState } from "react";
import { seeded } from "@/lib/kmeans";
import type { Content } from "@/lib/schema";

const SIZE = 720;
const MID = SIZE / 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** Splits a long group name over two lines at the space nearest its middle. */
function twoLines(name: string) {
  if (name.length < 15 || !name.includes(" ")) return [name];
  const gaps = [...name.matchAll(/ /g)].map((m) => m.index);
  const cut = gaps.reduce((a, b) => (Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a));
  return [name.slice(0, cut), name.slice(cut + 1)];
}
const round = (n: number) => Math.round(n * 10) / 10;

/** A plot of the skills on this page: one dot per skill, grouped like clusters around the portrait. */
export function SkillMap({ skills, photo, name }: { skills: Content["skills"]; photo: string; name: string }) {
  const groups = skills.filter((g) => g.items.length).slice(0, 6);
  const [picked, setPicked] = useState<number | null>(null);
  const r = seeded(11);
  const turn = groups.length % 2 ? -90 : -90 + 180 / Math.max(groups.length, 1);

  return (
    <div>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="block w-full overflow-visible" role="group" aria-label={`Skill groups of ${name}`}>
        <defs>
          <clipPath id="portrait"><circle cx={MID} cy={MID} r={142} /></clipPath>
        </defs>
        {photo ? (
          <image href={photo} x={MID - 142} y={MID - 142} width={284} height={284} preserveAspectRatio="xMidYMin slice" clipPath="url(#portrait)">
            <title>{`Portrait of ${name}`}</title>
          </image>
        ) : (
          <>
            <circle cx={MID} cy={MID} r={142} className="fill-surface" />
            <text x={MID} y={MID + 30} textAnchor="middle" className="narrow-type fill-ink" fontSize={90}>
              {name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}
            </text>
          </>
        )}
        {groups.map((g, i) => {
          const a = ((turn + (360 / groups.length) * i) * Math.PI) / 180;
          const cx = MID + Math.cos(a) * 282;
          const cy = MID + Math.sin(a) * 258;
          const spread = 19 * Math.sqrt(Math.min(g.items.length, 14)) + 9;
          const label = twoLines(g.name);
          // Names sit on the outer side of their dots, away from the portrait.
          const top = Math.sin(a) < -0.3 ? cy - spread - 12 - (label.length - 1) * 30 : cy + spread + 26;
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
              onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(i)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setPicked(null)}
              className="cursor-pointer transition-opacity duration-200"
              opacity={dim ? 0.3 : 1}
            >
              <circle cx={round(cx)} cy={round(cy)} r={92} fill="transparent" />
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
              <text x={round(cx)} textAnchor="middle" fontWeight={600} className="map-name fill-ink">
                {label.map((line, n) => <tspan key={n} x={round(cx)} y={round(top + n * 30)}>{line}</tspan>)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mx-auto mt-6 min-h-[3.4em] max-w-[34rem] text-center text-soft" aria-live="polite">
        {picked === null ? "Each dot is a skill. Choose a group to see what is in it." : groups[picked].items.join(", ")}
      </p>
    </div>
  );
}
