/**
 * The drawing on the first screen: a laptop that shows code and a small K-Means chart, a cup beside it,
 * and lines of light that run around both. Drawn in isometric view from simple 3D points.
 * Only decoration, so screen readers skip it. Moves only when the visitor allows motion.
 */

const S = 21; // pixels per unit
const OX = 300;
const OY = 200;
const COS = 0.866;
type P = [number, number];

/** A point in space (x to the front-right, y to the front-left, z up) on the flat drawing. */
const iso = (x: number, y: number, z: number): P => [OX + (x - y) * COS * S, OY + (x + y) * 0.5 * S - z * S];
const pts = (list: P[]) => list.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
const path = (list: P[], close = true) => `M${pts(list).replace(/ /g, "L")}${close ? "Z" : ""}`;

// Laptop body
const W = 12; // width (x)
const D = 8; // depth (y)
const T = 0.6; // thickness (z)

// The screen leans back from the back edge (y = 0).
const LEAN = (13 * Math.PI) / 180;
const H = 7.6;
const onScreen = (x: number, h: number): P => iso(x, -h * Math.sin(LEAN), T + h * Math.cos(LEAN));
const screenRect = (x1: number, x2: number, h1: number, h2: number) => [onScreen(x1, h1), onScreen(x2, h1), onScreen(x2, h2), onScreen(x1, h2)];

// Lines of code on the left of the screen: [start, length, colour]
const CODE: [number, number, string][] = [
  [1.3, 2.6, "#f5b83d"], [1.9, 3.1, "#86acff"], [1.9, 2.0, "#59c9b5"], [2.5, 2.4, "#d7a1f2"],
  [1.3, 1.6, "#f5b83d"], [1.9, 3.3, "#59c9b5"], [2.5, 1.8, "#ff8b7a"], [1.9, 2.6, "#86acff"],
];

// Three groups of points on the right of the screen, like the K-Means demo further down the page.
const GROUPS: { c: string; x: number; h: number }[] = [
  { c: "#59c9b5", x: 7.6, h: 5.4 },
  { c: "#f5b83d", x: 9.6, h: 4.3 },
  { c: "#d7a1f2", x: 8.0, h: 2.6 },
];
const SPREAD: P[] = [[0, 0], [0.45, 0.25], [-0.4, 0.3], [0.2, -0.45], [-0.3, -0.35], [0.55, -0.2]];

// Keyboard keys
const KEYS: { x: number; y: number; w: number }[] = [];
for (let row = 0; row < 4; row++) {
  for (let col = 0; col < 12; col++) KEYS.push({ x: 0.95 + col * 0.85, y: 1.0 + row * 0.85, w: 0.68 });
}
KEYS.push({ x: 2.65, y: 4.4, w: 6.65 }); // space bar
const LIT = [5, 14, 20, 27, 33, 41]; // keys that light up in turn

// The cup stands behind and to the left of the laptop.
const CUP = { x: -4.2, y: 1.4 };
function ellipse(r: number, z: number) {
  const [cx, cy] = iso(CUP.x, CUP.y, z);
  return { cx, cy, rx: 1.2247 * r * S, ry: 0.7071 * r * S };
}
const CUP_BOTTOM = ellipse(1.15, 0);
const CUP_TOP = ellipse(1.45, 3.4);

/** A rounded frame on the floor, for the light to run along. */
function floorFrame(x1: number, y1: number, x2: number, y2: number, r: number) {
  const corner = (cx: number, cy: number, from: number) =>
    Array.from({ length: 7 }, (_, i) => {
      const a = ((from + i * 15) * Math.PI) / 180;
      return iso(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0);
    });
  return path([
    ...corner(x2 - r, y1 + r, 270),
    ...corner(x2 - r, y2 - r, 0),
    ...corner(x1 + r, y2 - r, 90),
    ...corner(x1 + r, y1 + r, 180),
  ]);
}
const LAPTOP_FRAME = floorFrame(-1.3, -2.6, W + 1.3, D + 1.3, 1.4);
const CUP_FRAME = floorFrame(CUP.x - 1.9, CUP.y - 1.9, CUP.x + 1.9, CUP.y + 1.9, 0.9);

export function Desk() {
  return (
    <svg viewBox="68 4 536 446" className="desk block w-full" aria-hidden focusable="false">
      <defs>
        <linearGradient id="desk-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fb1ff" />
          <stop offset="1" stopColor="#3f63d8" />
        </linearGradient>
        <linearGradient id="desk-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a46b0" />
          <stop offset="1" stopColor="#192f7c" />
        </linearGradient>
        <linearGradient id="desk-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14254d" />
          <stop offset="1" stopColor="#0a1430" />
        </linearGradient>
        <linearGradient id="desk-cup" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7fe0cf" />
          <stop offset="0.55" stopColor="#3fae9c" />
          <stop offset="1" stopColor="#23786b" />
        </linearGradient>
        <filter id="desk-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Light running around the floor */}
      <g filter="url(#desk-glow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={LAPTOP_FRAME} className="desk-track" pathLength={1000} />
        <path d={LAPTOP_FRAME} className="desk-run desk-run-a" pathLength={1000} />
        <path d={LAPTOP_FRAME} className="desk-run desk-run-b" pathLength={1000} />
        <path d={CUP_FRAME} className="desk-track" pathLength={1000} />
        <path d={CUP_FRAME} className="desk-run desk-run-c" pathLength={1000} />
      </g>

      <ellipse className="desk-shadow" cx={iso(W / 2, D / 2, 0)[0]} cy={iso(W / 2, D / 2, 0)[1] + 6} rx={150} ry={46} />

      <g className="desk-float">
        {/* Cup */}
        <g className="desk-cup">
          <path
            d={`M${CUP_BOTTOM.cx - CUP_BOTTOM.rx},${CUP_BOTTOM.cy} A${CUP_BOTTOM.rx},${CUP_BOTTOM.ry} 0 0 0 ${CUP_BOTTOM.cx + CUP_BOTTOM.rx},${CUP_BOTTOM.cy} L${CUP_TOP.cx + CUP_TOP.rx},${CUP_TOP.cy} L${CUP_TOP.cx - CUP_TOP.rx},${CUP_TOP.cy}Z`}
            fill="url(#desk-cup)"
          />
          <ellipse cx={CUP_TOP.cx} cy={CUP_TOP.cy} rx={CUP_TOP.rx} ry={CUP_TOP.ry} fill="#9ef0e1" />
          <ellipse cx={CUP_TOP.cx} cy={CUP_TOP.cy + 1.5} rx={CUP_TOP.rx * 0.82} ry={CUP_TOP.ry * 0.78} fill="#11314a" />
          <path d={`M${CUP_TOP.cx - CUP_TOP.rx * 0.95},${CUP_TOP.cy + 30} q${CUP_TOP.rx * 0.95},${14} ${CUP_TOP.rx * 1.85},-2`} stroke="#bff7ec" strokeOpacity={0.6} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path className="desk-steam" d={`M${CUP_TOP.cx - 8},${CUP_TOP.cy - 10} c-9,-12 9,-20 0,-34 c-8,-12 7,-20 2,-30`} />
          <path className="desk-steam desk-steam-2" d={`M${CUP_TOP.cx + 10},${CUP_TOP.cy - 8} c-8,-11 8,-18 0,-30 c-7,-11 6,-18 2,-26`} />
        </g>

        {/* Screen: back panel, frame and display */}
        <polygon points={pts([iso(0.2, 0, T), iso(W - 0.2, 0, T), onScreen(W - 0.2, H), onScreen(0.2, H)])} fill="#24398f" />
        <polygon points={pts(screenRect(0.45, W - 0.45, 0.25, H - 0.3))} fill="#101d42" />
        <polygon points={pts(screenRect(0.75, W - 0.75, 0.55, H - 0.6))} fill="url(#desk-screen)" />
        <polygon points={pts(screenRect(0.75, W - 0.75, 0.55, H - 0.6))} className="desk-screen-light" />

        {CODE.map(([x, len, c], i) => (
          <polygon key={i} points={pts(screenRect(x, x + len, 6.15 - i * 0.66, 6.43 - i * 0.66))} fill={c} className="desk-code" style={{ "--n": i } as React.CSSProperties} />
        ))}
        <polyline points={pts([onScreen(6.6, 1.15), onScreen(11.0, 1.15)])} stroke="#3c5288" strokeWidth={2} fill="none" />
        <polyline points={pts([onScreen(6.6, 1.15), onScreen(6.6, 6.35)])} stroke="#3c5288" strokeWidth={2} fill="none" />
        {GROUPS.map((g, i) => (
          <g key={i} className="desk-group" style={{ "--n": i } as React.CSSProperties}>
            {SPREAD.map(([dx, dh], n) => {
              const [cx, cy] = onScreen(g.x + dx, g.h + dh);
              return <circle key={n} cx={cx.toFixed(1)} cy={cy.toFixed(1)} r={3.6} fill={g.c} />;
            })}
            <circle cx={onScreen(g.x, g.h)[0].toFixed(1)} cy={onScreen(g.x, g.h)[1].toFixed(1)} r={6.5} fill="none" stroke="#ecf2fa" strokeWidth={2} />
          </g>
        ))}

        {/* Base: front, right side and top */}
        <polygon points={pts([iso(0, D, T), iso(W, D, T), iso(W, D, 0), iso(0, D, 0)])} fill="url(#desk-side)" />
        <polygon points={pts([iso(W, 0, T), iso(W, D, T), iso(W, D, 0), iso(W, 0, 0)])} fill="#132561" />
        <polygon points={pts([iso(0, 0, T), iso(W, 0, T), iso(W, D, T), iso(0, D, T)])} fill="url(#desk-top)" />
        <polygon points={pts([iso(0.7, 0.75, T), iso(W - 0.7, 0.75, T), iso(W - 0.7, 5.2, T), iso(0.7, 5.2, T)])} fill="#2c49b4" />
        {KEYS.map((k, i) => (
          <polygon
            key={i}
            points={pts([iso(k.x, k.y, T), iso(k.x + k.w, k.y, T), iso(k.x + k.w, k.y + 0.66, T), iso(k.x, k.y + 0.66, T)])}
            className={LIT.includes(i) ? "desk-key desk-key-lit" : "desk-key"}
            style={LIT.includes(i) ? ({ "--n": LIT.indexOf(i) } as React.CSSProperties) : undefined}
          />
        ))}
        <polygon points={pts([iso(4.3, 5.7, T), iso(7.7, 5.7, T), iso(7.7, 7.5, T), iso(4.3, 7.5, T)])} fill="none" stroke="#c8d8ff" strokeOpacity={0.75} strokeWidth={1.6} />
      </g>
    </svg>
  );
}
