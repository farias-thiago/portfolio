import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Architecture } from "./Arch";
import { CASES, type AiStep, type Bar, type Case, type ProofCard } from "./cases";
import { links } from "./content";
import "./case.css";

function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

const Arrow = () => (
  <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24">
    <path d="M3 12h18M13 4l8 8-8 8" />
  </svg>
);

const Check = () => (
  <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 20 20">
    <path d="M3 11l5 5L17 4" />
  </svg>
);

/** Bar length as a share of the largest value; never so short it disappears. */
const width = (b: Bar, bars: Bar[]) => `${Math.max((b.value / Math.max(...bars.map((x) => x.value))) * 100, 0.6)}%`;

/** The live report opens in the theme the visitor is using here. */
function liveHref(href: string) {
  return href + (document.documentElement.classList.contains("dark") ? "" : "?theme=light");
}

function Band({ id, n, title, lead, children }: { id: string; n: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <section className="cs-band" id={id}>
      <div className="w">
        <Reveal>
          <p className="idx">
            {n} / {id === "ai" ? "AI" : id}
          </p>
          <h2>{title}</h2>
          {lead && <p className="lead">{lead}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

function HeroCard({ h }: { h: ProofCard }) {
  return (
    <div className="cs-card">
      <p className="idx">{h.kicker}</p>
      <div className="cs-big">{h.big}</div>
      <h2>{h.title}</h2>
      <p className="label">{h.label}</p>
      <div className="cs-compare num">
        {h.bars.map((b) => (
          <div key={b.label} className={b.ours ? "win" : ""}>
            {b.label} <strong>{b.display}</strong>
            <div className="track">
              <i style={{ width: width(b, h.bars) }} />
            </div>
          </div>
        ))}
      </div>
      <p className="foot">{h.foot}</p>
    </div>
  );
}

export function CaseStudy({ c }: { c: Case }) {
  const progress = useRef<HTMLDivElement>(null);
  const next = CASES[(CASES.indexOf(c) + 1) % CASES.length];

  useEffect(() => {
    document.documentElement.classList.add("case-page");
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (progress.current) progress.current.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
    };
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
    return () => {
      document.documentElement.classList.remove("case-page");
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="cs">
      <div className="cs-progress" ref={progress} aria-hidden />
      <section className="cs-hero">
        <div className="w">
          <div>
            <a className="cs-back" href="/#work">
              ← All work
            </a>
            <h1>{c.name}</h1>
            <p className="cs-pitch">{c.pitch}</p>
            <div className="cs-act">
              <a className="cs-btn p" href={c.report} target="_blank" rel="noreferrer" onClick={(e) => (e.currentTarget.href = liveHref(c.report))}>
                Open the report
              </a>
              <a className="cs-btn" href={c.repo} target="_blank" rel="noreferrer">
                Code on GitHub
              </a>
            </div>
            <p className="cs-stack">{c.tags.join(", ")}</p>
          </div>
          <HeroCard h={c.hero} />
        </div>
      </section>

      <section className="cs-proof" aria-label="Key results">
        <dl className="w num">
          {c.proof.map((p) => (
            <div key={p.label}>
              <dt>{p.value}</dt>
              <dd>{p.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Band id="architecture" n="01" title={c.archTitle} lead="Data flows left to right. Select any box to see what it does, why it is there and how it was proven.">
        {c.lateChangeDemo && <LateChange />}
        <Reveal>
          <Architecture c={c} />
        </Reveal>
      </Band>

      <Band id="pipeline" n="02" title="Every step ends with a check" lead="Against the source, a ground truth or an independent query.">
        <ol className="cs-steps num">
          {c.steps.map((s) => (
            <li key={s.name}>
              <b>{s.name}</b>
              <p>{s.text}</p>
              <p className="p">
                <Check />
                <span>{s.proof}</span>
              </p>
            </li>
          ))}
        </ol>
      </Band>

      <Band id="ai" n="03" title={c.aiTitle}>
        {c.ai.map((a) => (
          <AiRow key={a.title} a={a} />
        ))}
      </Band>

      <Band id="findings" n="04" title={c.findingsTitle}>
        {c.findings.map((f) => (
          <article key={f.title} className="cs-find">
            <div>
              <p className="cs-chg num">
                <s>{f.before}</s>
                <Arrow />
                <b>{f.after}</b>
              </p>
              <p className="cap">{f.cap}</p>
            </div>
            <div>
              <h3>{f.title}</h3>
              <ol>
                <li>
                  <span>Found</span>
                  {f.found}
                </li>
                <li>
                  <span>Proved</span>
                  {f.proved}
                </li>
                <li>
                  <span>Fixed</span>
                  {f.fixed}
                </li>
              </ol>
            </div>
          </article>
        ))}
      </Band>

      <Band id="report" n="05" title="A report on numbers that were already proven">
        <Report c={c} />
      </Band>

      <footer className="cs-foot">
        <div className="w">
          <p>Next case study</p>
          <a className="cs-next" href={`/work/${next.slug}`}>
            {next.name} <Arrow />
          </a>
          <div className="cs-end">
            <span>Thiago Farias, Lead Data Engineer</span>
            <a href={`mailto:${links.email}`}>{links.email}</a>
            <a href={links.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={links.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AiRow({ a }: { a: AiStep }) {
  return (
    <article className="cs-ai">
      <div>
        <h3>{a.title}</h3>
        <dl>
          <div>
            <dt className="k">What it decides</dt>
            <dd>{a.decides}</dd>
          </div>
          <div>
            <dt className="k">What keeps it honest</dt>
            <dd>{a.guard}</dd>
          </div>
        </dl>
      </div>
      <figure>
        <figcaption>
          {a.metric}
          <span>{a.lowerIsBetter ? "Lower is better" : "Higher is better"}</span>
        </figcaption>
        {a.dots ? (
          <div className="cs-dots num">
            {a.bars.map((b) => (
              <div key={b.label} className={b.ours ? "us" : ""}>
                <strong>{b.value}</strong>
                <small>{b.label}</small>
                <div className="g" aria-hidden>
                  {Array.from({ length: b.value }, (_, i) => (
                    <i key={i} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="cs-bars num">
            {a.bars.map((b) => (
              <div key={b.label} className={b.ours ? "us" : ""}>
                <div className="r">
                  <span>{b.label}</span>
                  <strong>{b.display}</strong>
                </div>
                <div className="t">
                  <motion.i
                    initial={{ width: 0 }}
                    whileInView={{ width: width(b, a.bars) }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        {a.series && (
          <div className="cs-series" role="img" aria-label={`Better than the seasonal naive in ${a.series.wins} of ${a.series.total} series`}>
            {Array.from({ length: a.series.total }, (_, i) => (
              <i key={i} className={i < a.series!.wins ? "" : "no"} />
            ))}
          </div>
        )}
        <p className="note">{a.note}</p>
      </figure>
    </article>
  );
}

function Report({ c }: { c: Case }) {
  const [tab, setTab] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const shot = c.shots[tab];
  // the live report, on the page this tab shows and in the theme the visitor is using here
  const href = () => {
    const q = new URLSearchParams({ page: shot.page });
    if (!document.documentElement.classList.contains("dark")) q.set("theme", "light");
    return `${c.report}?${q}`;
  };
  const open = (e: React.MouseEvent<HTMLAnchorElement>) => (e.currentTarget.href = href());
  return (
    <>
      <div className="cs-tabs" role="tablist">
        {c.shots.map((s, i) => (
          <button
            key={s.label}
            role="tab"
            aria-selected={i === tab}
            onClick={() => {
              setTab(i);
              scroller.current?.scrollTo({ top: 0 });
            }}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="cs-shot">
        <div ref={scroller}>
          <a href={`${c.report}?page=${shot.page}`} target="_blank" rel="noreferrer" onClick={open}
             aria-label={`Open the ${shot.label} page of the interactive report in a new tab`}>
            <img src={shot.light} alt={`${shot.label} page of the report`} className="dark:hidden" />
            <img src={shot.dark} alt={`${shot.label} page of the report`} className="hidden dark:block" />
          </a>
        </div>
      </div>
      <a className="cs-expand" href={`${c.report}?page=${shot.page}`} target="_blank" rel="noreferrer" onClick={open}>
        Open this page in the interactive report ↗
      </a>
    </>
  );
}

/** Illustrative: one customer moves city twice and the middle change arrives late. A MERGE can only close the
 * current version, so the late change has nowhere to go; rebuilding the key's history in event time places it. */
function LateChange() {
  const [mode, setMode] = useState<"merge" | "rebuild">("rebuild");
  const R = mode === "rebuild";
  const say = R
    ? "The customer's history is rebuilt in event time. Denver gets its place and the March 2 order joins the right version."
    : "The late change has nowhere to go, because a MERGE only closes the current version. The March 2 order is joined to the wrong city.";
  const versions: [number, number, string, boolean][] = R
    ? [
        [0, 180, "Austin", false],
        [186, 180, "Denver", true],
        [372, 228, "Boston", false],
      ]
    : [
        [0, 366, "Austin", false],
        [372, 228, "Boston", false],
      ];
  const changes: [number, string, string][] = [
    [0, "Jan 1", "Austin"],
    [186, "Feb 10", "Denver, arrives late"],
    [372, "Mar 20", "Boston"],
  ];
  const orders: [number, string, string][] = [
    [70, "Jan 24", "Austin"],
    [290, "Mar 2", R ? "Denver" : "Austin"],
    [470, "Apr 8", "Boston"],
  ];
  return (
    <Reveal>
      <div className="cs-card cs-demo">
        <h2>A late change still lands in the right place</h2>
        <p>Illustrative example: one customer moves city, and one change arrives late.</p>
        <div className="cs-seg">
          {(
            [
              ["merge", "Usual MERGE"],
              ["rebuild", "This pipeline"],
            ] as const
          ).map(([m, label]) => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>
              {label}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 600 366" role="img" aria-label="Customer versions over time and the orders joined to them">
          <text x={0} y={16} fontSize={15} style={{ fill: "var(--dim)" }}>
            Changes, by the date they happened
          </text>
          {changes.map(([x, d, city], i) => {
            const late = i === 1;
            const lost = late && !R;
            return (
              <g key={d}>
                <circle cx={x + 8} cy={46} r={8} style={{ fill: late ? (R ? "var(--main)" : "var(--bad)") : "var(--ink)" }} />
                <text x={x + 24} y={52} fontWeight={650} fontSize={17} style={{ fill: "var(--ink)" }}>
                  {d}
                </text>
                <text x={x} y={78} fontSize={15} style={{ fill: "var(--dim)" }}>
                  {city}
                </text>
                <line
                  x1={x + 8}
                  x2={x + 8}
                  y1={92}
                  y2={128}
                  strokeWidth={2}
                  strokeDasharray={lost ? "3 5" : undefined}
                  style={{ stroke: lost ? "var(--bad)" : "var(--wire)" }}
                />
                {lost && (
                  <path d={`M${x + 2} 122l12 12m0-12l-12 12`} strokeWidth={3.5} strokeLinecap="round" style={{ stroke: "var(--bad)" }} />
                )}
              </g>
            );
          })}
          {versions.map(([x, w, city, hl]) => (
            <g key={city}>
              <rect x={x} y={142} width={w} height={112} rx={10} style={{ fill: hl ? "var(--main)" : "var(--frame)" }} />
              <text x={x + 16} y={184} fontSize={24} fontWeight={700} letterSpacing="-.02em" style={{ fill: hl ? "var(--onmain)" : "var(--ink)" }}>
                {city}
              </text>
            </g>
          ))}
          {orders.map(([x, d, city], i) => {
            const bad = i === 1 && !R;
            return (
              <g key={d}>
                <line x1={x} x2={x} y1={256} y2={300} strokeWidth={2.5} style={{ stroke: bad ? "var(--bad)" : "var(--wire)" }} />
                <circle cx={x} cy={254} r={7} strokeWidth={3} style={{ fill: bad ? "var(--bad)" : "var(--ink)", stroke: "var(--card)" }} />
                <rect x={x - 54} y={300} width={128} height={62} rx={9} style={{ fill: bad ? "var(--bad)" : "var(--track)" }} />
                <text x={x - 40} y={326} fontWeight={650} fontSize={15.5} style={{ fill: bad ? "var(--onmain)" : "var(--ink)" }}>
                  Order {d}
                </text>
                <text x={x - 40} y={348} fontSize={15} style={{ fill: bad ? "var(--onmain)" : "var(--ink)" }}>
                  joins {city}
                </text>
              </g>
            );
          })}
        </svg>
        <p className="say" aria-live="polite">
          {say}
        </p>
      </div>
    </Reveal>
  );
}
