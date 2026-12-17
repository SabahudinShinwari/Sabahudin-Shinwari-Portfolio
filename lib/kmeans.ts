export type Point = { x: number; y: number };
export type Fit = { centres: Point[]; labels: number[]; inertia: number };

const d2 = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

/** Small seeded random generator, so a run can be repeated. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function samplePoints(seed: number, groups = 5, each = 26): Point[] {
  const r = seeded(seed);
  const normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
  const centres: Point[] = [];
  for (let tries = 0; centres.length < groups && tries < 4000; tries++) {
    const c = { x: 0.14 + r() * 0.72, y: 0.16 + r() * 0.68 };
    if (centres.every((o) => d2(o, c) > 0.075 - tries * 0.00001)) centres.push(c);
  }
  return centres.flatMap((c) =>
    Array.from({ length: each }, () => ({
      x: Math.min(0.98, Math.max(0.02, c.x + normal() * 0.05)),
      y: Math.min(0.97, Math.max(0.03, c.y + normal() * 0.06)),
    })),
  );
}

export function assign(points: Point[], centres: Point[]): Fit {
  let inertia = 0;
  const labels = points.map((p) => {
    let best = 0;
    let dist = Infinity;
    centres.forEach((c, i) => {
      const d = d2(p, c);
      if (d < dist) [best, dist] = [i, d];
    });
    inertia += dist;
    return best;
  });
  return { centres, labels, inertia };
}

/** k-means++ start: spread the first centres out. */
export function start(points: Point[], k: number, r: () => number): Point[] {
  const centres = [points[Math.floor(r() * points.length)]];
  while (centres.length < k) {
    const w = points.map((p) => Math.min(...centres.map((c) => d2(p, c))));
    const total = w.reduce((a, b) => a + b, 0);
    if (total === 0) {
      centres.push(points[Math.floor(r() * points.length)]);
      continue;
    }
    let t = r() * total;
    let i = 0;
    while (i < w.length - 1 && (t -= w[i]) > 0) i++;
    centres.push(points[i]);
  }
  return centres;
}

/** One K-Means step: move each centre to the middle of its points, then regroup the points. */
export function step(points: Point[], fit: Fit): Fit {
  const centres = fit.centres.map((c, i) => {
    const mine = points.filter((_, j) => fit.labels[j] === i);
    if (!mine.length) return c;
    return { x: mine.reduce((a, p) => a + p.x, 0) / mine.length, y: mine.reduce((a, p) => a + p.y, 0) / mine.length };
  });
  return assign(points, centres);
}

export const settled = (a: Fit, b: Fit) => a.centres.every((c, i) => d2(c, b.centres[i]) < 1e-10);

/** Runs to the end several times and keeps the tightest result. */
export function best(points: Point[], k: number, seed: number, runs = 6): Fit {
  const r = seeded(seed);
  let winner: Fit | null = null;
  for (let n = 0; n < runs; n++) {
    let fit = assign(points, start(points, k, r));
    for (let i = 0; i < 60; i++) {
      const next = step(points, fit);
      const done = settled(fit, next);
      fit = next;
      if (done) break;
    }
    if (!winner || fit.inertia < winner.inertia) winner = fit;
  }
  return winner!;
}

/** A starting position that takes several steps but still ends well, so there is something to watch. */
export function scenicStart(points: Point[], k: number, seed: number): Point[] {
  const r = seeded(seed);
  const target = best(points, k, 3).inertia * 1.02 + 1e-9;
  let pick = start(points, k, r);
  let longest = -1;
  for (let n = 0; n < 60; n++) {
    const first = Array.from({ length: k }, () => points[Math.floor(r() * points.length)]);
    let fit = assign(points, first);
    let steps = 0;
    for (; steps < 60; steps++) {
      const next = step(points, fit);
      if (settled(fit, next)) break;
      fit = next;
    }
    if (fit.inertia <= target && steps > longest) [pick, longest] = [first, steps];
  }
  return pick;
}

/** Mean silhouette: near 1 means well separated groups, near 0 means they overlap. */
export function silhouette(points: Point[], labels: number[], k: number): number | null {
  const groups = Array.from({ length: k }, (_, g) => points.filter((_, i) => labels[i] === g));
  if (groups.filter((g) => g.length).length < 2) return null;
  let sum = 0;
  points.forEach((p, i) => {
    const own = groups[labels[i]];
    if (own.length < 2) return;
    const mean = (g: Point[]) => g.reduce((a, q) => a + Math.sqrt(d2(p, q)), 0) / g.length;
    const a = (mean(own) * own.length) / (own.length - 1);
    const b = Math.min(...groups.filter((g, j) => j !== labels[i] && g.length).map(mean));
    sum += (b - a) / Math.max(a, b);
  });
  return sum / points.length;
}
