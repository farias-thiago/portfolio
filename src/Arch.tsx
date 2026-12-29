import { useState } from "react";
import type { ArchNode, Case } from "./cases";

const COL_W = 176;
const NODE_W = 148;
const NODE_H = 50;
const ROW_H = 74;
const TOP = 34;

const KIND_LABEL: Record<ArchNode["kind"], string> = {
  source: "Source",
  store: "Storage",
  compute: "Processing",
  ai: "AI in the pipeline",
  serve: "Consumption",
};

// compact (home card): stages run top to bottom, so the boxes keep a readable size in a narrow frame
const V_LABEL = 104;
const V_COL = 166;
const V_ROW = 64;
const V_TOP = 8;

function pos(n: ArchNode, vertical: boolean) {
  if (vertical) return { x: V_LABEL + n.row * V_COL + (V_COL - NODE_W) / 2, y: V_TOP + n.col * V_ROW };
  return { x: n.col * COL_W + (COL_W - NODE_W) / 2, y: TOP + n.row * ROW_H };
}

/** The architecture as an SVG: data flows left to right; AI steps carry their own colour. Hover or tap a box to
 * see what it does, why it is there and how it was proven. */
export function Architecture({ c, compact = false }: { c: Case; compact?: boolean }) {
  const first = c.nodes.find((n) => n.kind === "ai") ?? c.nodes[0];
  const [active, setActive] = useState<string>(first.id);
  const [hover, setHover] = useState<string | null>(null);
  const focus = hover ?? active;
  const byId = Object.fromEntries(c.nodes.map((n) => [n.id, n]));
  const rows = Math.max(...c.nodes.map((n) => n.row)) + 1;
  const vertical = compact;
  const width = vertical ? V_LABEL + Math.max(rows, 3) * V_COL : c.columns.length * COL_W;
  const height = vertical
    ? V_TOP + c.columns.length * V_ROW - (V_ROW - NODE_H) + 8
    : TOP + rows * ROW_H - (ROW_H - NODE_H) + 8;
  const linked = new Set(c.edges.filter((e) => e.from === focus || e.to === focus).flatMap((e) => [e.from, e.to]));
  const node = byId[focus];

  return (
    <div className={compact ? "" : "grid gap-5"}>
      <div className="overflow-x-auto [scrollbar-width:thin]">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={`arch ${vertical ? "" : "min-w-[640px]"}`}
          role="img"
          aria-label={`Architecture of ${c.name}`}
          onMouseLeave={() => setHover(null)}
        >
          {c.columns.map((col, i) =>
            vertical ? (
              <text key={col} x={0} y={V_TOP + i * V_ROW + NODE_H / 2 + 3} className="arch-col">
                {col.toUpperCase()}
              </text>
            ) : (
              <text key={col} x={i * COL_W + COL_W / 2} y={14} textAnchor="middle" className="arch-col">
                {col.toUpperCase()}
              </text>
            ),
          )}
          {c.edges.map((e) => {
            const a = pos(byId[e.from], vertical);
            const b = pos(byId[e.to], vertical);
            const sameCol = byId[e.from].col === byId[e.to].col;
            let d: string;
            if (vertical && sameCol) {
              const left = a.x < b.x;
              const x1 = left ? a.x + NODE_W : a.x;
              const x2 = left ? b.x : b.x + NODE_W;
              d = `M${x1},${a.y + NODE_H / 2} L${x2},${b.y + NODE_H / 2}`;
            } else if (vertical) {
              const x1 = a.x + NODE_W / 2;
              const y1 = a.y + NODE_H;
              const x2 = b.x + NODE_W / 2;
              const y2 = b.y;
              d = `M${x1},${y1} C${x1},${y1 + 18} ${x2},${y2 - 18} ${x2},${y2}`;
            } else if (sameCol) {
              const down = a.y < b.y;
              d = `M${a.x + NODE_W / 2},${down ? a.y + NODE_H : a.y} L${b.x + NODE_W / 2},${down ? b.y : b.y + NODE_H}`;
            } else {
              const x1 = a.x + NODE_W;
              const y1 = a.y + NODE_H / 2;
              const x2 = b.x;
              const y2 = b.y + NODE_H / 2;
              d = `M${x1},${y1} C${x1 + 30},${y1} ${x2 - 30},${y2} ${x2},${y2}`;
            }
            const on = e.from === focus || e.to === focus;
            const ai = byId[e.from].kind === "ai" || byId[e.to].kind === "ai";
            return (
              <path
                key={`${e.from}-${e.to}`}
                d={d}
                className={`arch-edge ${e.dashed ? "arch-dashed" : "arch-flow"} ${on ? (ai ? "on ai" : "on") : ""}`}
              />
            );
          })}
          {c.nodes.map((n) => {
            const p = pos(n, vertical);
            const dim = hover !== null && !linked.has(n.id) && n.id !== focus;
            return (
              <g
                key={n.id}
                transform={`translate(${p.x},${p.y})`}
                className={`arch-node k-${n.kind} ${n.id === focus ? "focus" : ""} ${dim ? "dim" : ""}`}
                onMouseEnter={() => setHover(n.id)}
                onClick={() => setActive(n.id)}
                tabIndex={0}
                onFocus={() => setActive(n.id)}
                role="button"
                aria-label={`${n.label}: ${n.what}`}
              >
                <rect width={NODE_W} height={NODE_H} rx={10} className="arch-box" />
                {n.kind === "ai" && (
                  <g transform={`translate(${NODE_W - 26},-7)`}>
                    <rect width={22} height={14} rx={7} className="arch-badge" />
                    <text x={11} y={10.5} textAnchor="middle" className="arch-badge-t">
                      AI
                    </text>
                  </g>
                )}
                <text x={12} y={21} className="arch-label">
                  {n.label}
                </text>
                <text x={12} y={37} className="arch-sub">
                  {n.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {compact ? (
        <p className="mt-3 min-h-[2.75rem] px-1 text-[13px] leading-snug text-ink-dim">
          <span className="font-medium text-ink">{node.label}.</span> {node.what}
        </p>
      ) : (
        <aside className="grid gap-5 rounded-2xl border border-line bg-bg-soft p-5 md:grid-cols-[200px_1fr]" aria-live="polite">
          <div>
            <p className={`font-mono text-[11px] uppercase tracking-wide ${node.kind === "ai" ? "text-ai" : "text-ink-faint"}`}>
              {KIND_LABEL[node.kind]}
            </p>
            <h4 className="mt-1 text-lg font-semibold tracking-tight">{node.label}</h4>
            <p className="text-xs text-ink-faint">{node.sub}</p>
          </div>
          <dl className="grid gap-4 text-sm leading-relaxed sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-ink-faint">What it does</dt>
              <dd className="text-ink-dim">{node.what}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-ink-faint">Why it is there</dt>
              <dd className="text-ink-dim">{node.why}</dd>
            </div>
            {node.proof && (
              <div>
                <dt className="text-xs font-medium text-ink-faint">Proven by</dt>
                <dd className="text-ink">{node.proof}</dd>
              </div>
            )}
          </dl>
        </aside>
      )}
    </div>
  );
}
