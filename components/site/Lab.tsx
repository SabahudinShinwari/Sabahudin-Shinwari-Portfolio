"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { assign, best, samplePoints, scenicStart, settled, silhouette, step, type Fit, type Point } from "@/lib/kmeans";

const W = 900;
const H = 600;
const MAX_POINTS = 260;
const colour = (i: number) => `var(--g${(i % 6) + 1})`;

export function Lab({ intro, note }: { intro: string; note: string }) {
  const [seed, setSeed] = useState(6);
  const [points, setPoints] = useState<Point[]>(() => samplePoints(6));
  const [k, setK] = useState(5);
  const [fit, setFit] = useState<Fit | null>(null);
  const [steps, setSteps] = useState(0);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [turn, setTurn] = useState(1);
  const svg = useRef<SVGSVGElement>(null);

  const elbow = useMemo(() => Array.from({ length: 8 }, (_, i) => best(points, i + 1, 3).inertia), [points]);
  const score = useMemo(() => (fit && done ? silhouette(points, fit.labels, k) : null), [points, fit, done, k]);

  const reset = () => {
    setFit(null);
    setSteps(0);
    setRunning(false);
    setDone(false);
  };
  const advance = () => {
    if (!fit) {
      setTurn(turn + 1);
      setFit(assign(points, scenicStart(points, k, seed * 100 + k * 10 + turn)));
      setSteps(0);
      setDone(false);
      return;
    }
    const next = step(points, fit);
    if (settled(fit, next)) {
      setDone(true);
      setRunning(false);
    } else {
      setFit(next);
      setSteps(steps + 1);
    }
  };

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(advance, fit ? 480 : 60);
    return () => clearTimeout(t);
  });

  const add = (e: React.PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    if (points.length >= MAX_POINTS) return;
    setPoints([...points, { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height }]);
    reset();
  };

  const status = done
    ? `Settled after ${steps} ${steps === 1 ? "step" : "steps"}.`
    : fit
      ? `Step ${steps}. Each centre moves to the middle of its points.`
      : "Press Run to find the groups.";

  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <div>
        {intro && <p className="mb-7 max-w-[62ch] text-soft">{intro}</p>}
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          onPointerDown={add}
          role="img"
          aria-label={`Scatter plot of ${points.length} points${fit ? ` in ${k} groups` : ", not grouped yet"}`}
          className="block w-full cursor-crosshair rounded-xl border border-line bg-surface"
        >
          {points.map((p, i) => (
            <circle key={i} cx={Math.round(p.x * W)} cy={Math.round(p.y * H)} r={7} className="lab-point" style={{ fill: fit ? colour(fit.labels[i]) : "var(--soft)" }} opacity={fit ? 0.9 : 0.55} />
          ))}
          {fit?.centres.map((c, i) => (
            <g key={i} className="lab-move" style={{ transform: `translate(${c.x * W}px, ${c.y * H}px)` }}>
              <path d="M-15 0H15M0 -15V15" stroke="var(--surface)" strokeWidth={13} strokeLinecap="round" />
              <path d="M-15 0H15M0 -15V15" stroke="var(--ink)" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </svg>
      </div>

      <div className="flex flex-col gap-8">
        <div>
          <label htmlFor="groups" className="flex items-baseline justify-between font-semibold">
            Number of groups <output className="text-2xl tabular-nums">{k}</output>
          </label>
          <input
            id="groups" type="range" min={2} max={8} value={k}
            onChange={(e) => { setK(Number(e.target.value)); reset(); }}
            className="mt-2 h-8 w-full accent-ink"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="btn btn-main min-w-24" onClick={() => { if (!running && done) reset(); setRunning(!running); }}>
              {running ? "Pause" : done ? "Run again" : "Run"}
            </button>
            <button className="btn btn-line" onClick={advance} disabled={running || done}>One step</button>
            <button className="btn btn-line" onClick={() => { setSeed(seed + 1); setPoints(samplePoints(seed + 1)); reset(); }}>New points</button>
          </div>
          <p className="mt-4 min-h-[3.2em] text-soft" aria-live="polite">
            {status}{" "}
            {score !== null && <strong className="text-ink">Silhouette score {score.toFixed(2)}, where 1 is best.</strong>}
          </p>
        </div>
        <Elbow values={elbow} k={k} />
        {note && <p className="border-t border-line pt-5 text-[0.95rem] text-soft">{note}</p>}
      </div>
    </div>
  );
}

/** Total distance from points to their centres for 1 to 8 groups. */
function Elbow({ values, k }: { values: number[]; k: number }) {
  const w = 360;
  const h = 150;
  const x = (i: number) => 14 + (i * (w - 28)) / 7;
  const y = (v: number) => 12 + (1 - v / values[0]) * (h - 46);
  return (
    <figure>
      <figcaption className="mb-2 font-semibold">Elbow chart</figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} className="block w-full" role="img" aria-label={`Spread within groups falls from ${values[0].toFixed(1)} with one group to ${values[7].toFixed(1)} with eight`}>
        <path d={values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("")} fill="none" stroke="var(--soft)" strokeWidth={2} />
        {values.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r={i + 1 === k ? 7 : 3.5} fill={i + 1 === k ? "var(--g1)" : "var(--soft)"} />
            <text x={x(i)} y={h - 5} textAnchor="middle" fontSize={14} fontWeight={i + 1 === k ? 700 : 400} fill={i + 1 === k ? "var(--ink)" : "var(--soft)"}>{i + 1}</text>
          </g>
        ))}
      </svg>
      <p className="mt-2 text-[0.95rem] text-soft">Lower means tighter groups. Look for the bend, where adding another group stops helping much.</p>
    </figure>
  );
}
