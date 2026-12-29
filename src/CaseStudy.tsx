import { motion } from "motion/react";
import { Architecture } from "./Arch";
import type { AiStep, Case } from "./cases";

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Part({ n, title, lead, children }: { n: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <section className="py-14">
      <Reveal>
        <div className="mb-8 flex items-baseline gap-3 border-b border-line pb-4">
          <span className="rounded-md bg-bg-soft px-1.5 py-0.5 font-mono text-[11px] text-ink-faint">{n}</span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
            <p className="mt-1 text-sm text-ink-dim">{lead}</p>
          </div>
        </div>
      </Reveal>
      {children}
    </section>
  );
}

function liveHref(href: string) {
  return href + (document.documentElement.classList.contains("dark") ? "" : "?theme=light");
}

export function CaseStudy({ c, shots }: { c: Case; shots: React.ReactNode }) {
  return (
    <article className="pt-24">
      <Reveal>
        <a href="/#work" className="font-mono text-xs text-ink-faint transition-colors hover:text-ink">
          ← All work
        </a>
        <p className="mt-6 font-mono text-xs text-ink-faint">{c.kicker}</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">{c.name}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-dim">{c.pitch}</p>
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {c.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-ink-dim">
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={c.repo} target="_blank" rel="noreferrer"
             className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5">
            Code on GitHub ↗
          </a>
          <a href={c.report} target="_blank" rel="noreferrer" onClick={(e) => (e.currentTarget.href = liveHref(c.report))}
             className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium transition-transform hover:-translate-y-0.5">
            Open the report ↗
          </a>
        </div>
      </Reveal>

      <Reveal delay={0.1}>
        <dl className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {c.proof.map((p) => (
            <div key={p.label} className="rounded-2xl border border-line bg-bg-soft p-4">
              <dt className="text-3xl font-semibold tracking-tight">{p.value}</dt>
              <dd className="mt-2 text-xs leading-snug text-ink-dim">{p.label}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <Part n="01" title="Architecture" lead="Data flows left to right. Hover or tap a box: what it does, why it is there, how it was proven.">
        <Reveal>
          <Architecture c={c} />
        </Reveal>
      </Part>

      <Part n="02" title="The pipeline, step by step" lead="Each step ends with a check against the source, a ground truth or an independent query.">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {c.steps.map((s, i) => (
            <Reveal key={s.name} delay={i * 0.04}>
              <li className="flex h-full flex-col rounded-2xl border border-line p-4">
                <div className="flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-full bg-bg-soft font-mono text-[11px] text-ink-faint">{i + 1}</span>
                  <h3 className="font-medium">{s.name}</h3>
                </div>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-dim">{s.text}</p>
                <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-ink">
                  <span aria-hidden className="text-accent">✓</span> {s.proof}
                </p>
              </li>
            </Reveal>
          ))}
        </ol>
      </Part>

      <Part n="03" title="AI in the pipeline" lead="Where it runs, what it decides, what keeps it honest, and how it compares with simpler methods.">
        <div className="space-y-4">
          {c.ai.map((a, i) => (
            <Reveal key={a.title} delay={i * 0.05}>
              <AiCard a={a} />
            </Reveal>
          ))}
        </div>
      </Part>

      <Part n="04" title="What I found along the way" lead="The problems that did not go as planned: found, proven, then fixed.">
        <div className="grid gap-4 md:grid-cols-2">
          {c.findings.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.04}>
              <div className="h-full rounded-2xl border border-line p-5">
                <h3 className="font-semibold tracking-tight">{f.title}</h3>
                <dl className="mt-3 space-y-2.5 text-sm leading-relaxed">
                  {(
                    [
                      ["Found", f.found],
                      ["Proved", f.proved],
                      ["Fixed", f.fixed],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[4.5rem_1fr] gap-2">
                      <dt className="font-mono text-[11px] uppercase leading-6 text-ink-faint">{k}</dt>
                      <dd className="text-ink-dim">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          ))}
        </div>
      </Part>

      <Part n="05" title="The result" lead="The consumption layer: every number on it was proven upstream.">
        <Reveal>{shots}</Reveal>
      </Part>
    </article>
  );
}

function AiCard({ a }: { a: AiStep }) {
  const max = Math.max(...a.bars.map((b) => b.value));
  return (
    <div className="grid gap-6 rounded-2xl border border-line p-5 lg:grid-cols-[1fr_1fr]">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-wide text-ai">AI in the pipeline</p>
        <h3 className="mt-1 text-lg font-semibold tracking-tight">{a.title}</h3>
        <dl className="mt-3 space-y-2.5 text-sm leading-relaxed">
          <div>
            <dt className="text-xs font-medium text-ink-faint">Decides</dt>
            <dd className="text-ink-dim">{a.decides}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-ink-faint">Kept honest by</dt>
            <dd className="text-ink-dim">{a.guard}</dd>
          </div>
        </dl>
      </div>
      <figure>
        <figcaption className="text-xs font-medium text-ink-faint">
          {a.metric}
          <span className="ml-1 font-normal">({a.lowerIsBetter ? "lower is better" : "higher is better"})</span>
        </figcaption>
        <div className="mt-3 space-y-2.5">
          {a.bars.map((b) => (
            <div key={b.label} title={`${b.label}: ${b.display}`}>
              <div className="flex justify-between gap-3 text-xs">
                <span className={b.ours ? "font-medium text-ink" : "text-ink-dim"}>{b.label}</span>
                <span className={`font-mono ${b.ours ? "text-ink" : "text-ink-dim"}`}>{b.display}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-bg-soft">
                <motion.div
                  className={`h-2 rounded-full ${b.ours ? "bg-ai" : "bg-ink-faint/45"}`}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${Math.max((b.value / max) * 100, 1.5)}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-dim">{a.note}</p>
      </figure>
    </div>
  );
}
