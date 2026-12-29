import { useEffect, useRef, useState } from "react";
import type { ArchEdge, ArchNode, Case } from "./cases";

const W = 172;
const H = 78;
const GX = 44;
const PY = 122;
const Y0 = 46;
const VIEW_W = 1280;

const X = (n: ArchNode) => n.x * (W + GX) + 2;
const Y = (n: ArchNode) => Y0 + n.y * PY;
const M = (n: ArchNode) => Y(n) + H / 2;

type Pt = [number, number];

/** Polyline with rounded corners (radius 10, smaller on short segments). */
function line(p: Pt[]): string {
  let d = `M${p[0]}`;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1];
    const b = p[i];
    const c = p[i + 1];
    if (!c) {
      d += ` L${b}`;
      break;
    }
    const q = (u: Pt, v: Pt): Pt => {
      const len = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1;
      const r = Math.min(10, len / 2);
      return [u[0] + ((v[0] - u[0]) * r) / len, u[1] + ((v[1] - u[1]) * r) / len];
    };
    d += ` L${q(b, a)} Q${b} ${q(b, c)}`;
  }
  return d;
}

function route(e: ArchEdge, by: Record<string, ArchNode>): Pt[] {
  const a = by[e.from];
  const b = by[e.to];
  const g = e.g ?? 0;
  const s = e.s ?? 0;
  const t = e.t ?? 0;
  const x1 = X(a) + W;
  const x2 = X(b) - 7;
  if (e.k === "v") {
    const down = b.y > a.y;
    const x = X(a) + W / 2 + s;
    return [
      [x, down ? Y(a) + H : Y(a)],
      [x, down ? Y(b) - 7 : Y(b) + H + 7],
    ];
  }
  if (e.k === "loop") {
    const x = x1 + 20;
    return [[x1, M(a) + s], [x, M(a) + s], [x, M(b) + t], [X(b) + W + 7, M(b) + t]];
  }
  if (e.k === "back") {
    const x = X(a) - GX / 2 + g;
    return [[X(a), M(a) + s], [x, M(a) + s], [x, M(b) + t], [X(b) + W + 7, M(b) + t]];
  }
  if (e.k === "lane") {
    const y = Y0 + (e.y ?? 0) * PY + H / 2;
    const xa = x1 + GX / 2 + g;
    const xb = X(b) - GX / 2 + (e.g2 ?? 0);
    const pts: Pt[] = [[x1, M(a) + s], [xa, M(a) + s], [xa, y], [xb, y], [xb, M(b) + t], [x2, M(b) + t]];
    return pts.filter((p, i, l) => !i || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]);
  }
  const xm = x1 + GX / 2 + g;
  return M(a) + s === M(b) + t
    ? [[x1, M(a) + s], [x2, M(b) + t]]
    : [[x1, M(a) + s], [xm, M(a) + s], [xm, M(b) + t], [x2, M(b) + t]];
}

/** The architecture: stages left to right, orthogonal connectors, AI steps in their own colour. Select a box (click,
 * Enter, or Previous / Next) to see what it does, why it is there and how it was proven. */
export function Architecture({ c }: { c: Case }) {
  const by = Object.fromEntries(c.nodes.map((n) => [n.id, n]));
  const [cur, setCur] = useState(() => Math.max(c.nodes.findIndex((n) => n.id === c.start), 0));
  const scroller = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const first = useRef(true);
  const node = c.nodes[cur];
  const near = new Set([node.id]);
  c.edges.forEach((e) => {
    if (e.from === node.id || e.to === node.id) {
      near.add(e.from);
      near.add(e.to);
    }
  });
  const maxY = Math.max(...c.nodes.map((n) => n.y));
  const height = Y0 + maxY * PY + H + 6;
  const pick = (i: number) => setCur((i + c.nodes.length) % c.nodes.length);

  // keep the selected box in view when the diagram scrolls sideways (narrow screens)
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const sc = scroller.current;
    const el = svg.current;
    if (!sc || !el || sc.scrollWidth <= sc.clientWidth) return;
    const k = el.getBoundingClientRect().width / VIEW_W;
    sc.scrollTo({ left: (X(node) + W / 2) * k - sc.clientWidth / 2, behavior: "smooth" });
  }, [node]);

  return (
    <>
      <div className="cs-scroll" ref={scroller}>
        <svg ref={svg} className="cs-arch" viewBox={`0 0 ${VIEW_W} ${height}`} role="group" aria-label={`Architecture of ${c.name}`}>
          <defs>
            <marker id="cs-a" viewBox="0 0 8 8" refX={4} refY={4} markerWidth={5} markerHeight={5} orient="auto">
              <path d="M0 0L8 4L0 8z" style={{ fill: "var(--wire)" }} />
            </marker>
            <marker id="cs-b" viewBox="0 0 8 8" refX={4} refY={4} markerWidth={4} markerHeight={4} orient="auto">
              <path d="M0 0L8 4L0 8z" style={{ fill: "var(--main)" }} />
            </marker>
          </defs>
          {c.columns.map((col, i) => (
            <text key={col} className="c" x={i * (W + GX) + 2} y={18}>
              {col}
            </text>
          ))}
          {c.edges.map((e) => {
            const on = e.from === node.id || e.to === node.id;
            return (
              <path
                key={`${e.from}-${e.to}`}
                className={`e${e.dashed ? " d" : ""}${on ? " on" : " off"}`}
                d={line(route(e, by))}
                markerEnd={`url(#${on ? "cs-b" : "cs-a"})`}
              />
            );
          })}
          {c.nodes.map((n, i) => (
            <g
              key={n.id}
              className={`n ${n.kind}${i === cur ? " sel" : ""}${near.has(n.id) ? "" : " off"}`}
              tabIndex={0}
              role="button"
              aria-pressed={i === cur}
              aria-label={`${n.label}: ${n.sub}`}
              onClick={() => pick(i)}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault();
                  pick(i);
                }
              }}
            >
              <rect x={X(n)} y={Y(n)} width={W} height={H} rx={10} />
              <text className="l" x={X(n) + 13} y={Y(n) + 33}>
                {n.label}
              </text>
              <text className="s" x={X(n) + 13} y={Y(n) + 55}>
                {n.sub}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className="cs-key">
        <span>
          <i />
          AI step
        </span>
      </p>
      <div className="cs-det" aria-live="polite">
        <div>
          <p className="nm">{node.label}</p>
          <p className="sb">{node.sub}</p>
          <div className="cs-walk">
            <button type="button" onClick={() => pick(cur - 1)}>
              Previous
            </button>
            <button type="button" onClick={() => pick(cur + 1)}>
              Next
            </button>
          </div>
        </div>
        <dl>
          <div>
            <dt className="k">What it does</dt>
            <dd>{node.what}</dd>
          </div>
          <div>
            <dt className="k">Why it is there</dt>
            <dd>{node.why}</dd>
          </div>
          {node.proof && (
            <div>
              <dt className="k">How it was proven</dt>
              <dd>{node.proof}</dd>
            </div>
          )}
        </dl>
      </div>
    </>
  );
}
