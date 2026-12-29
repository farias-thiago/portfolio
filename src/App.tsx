import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { content, links, type Content } from "./content";
import { Architecture } from "./Arch";
import { CASES, FRAUD, MOBILITY, RETAIL, type Case } from "./cases";
import { CaseStudy } from "./CaseStudy";

const YEAR = new Date().getFullYear();

const SECTIONS = ["home", "work", "experience", "stack", "contact"] as const;
type Section = (typeof SECTIONS)[number];

/** /work/<slug> opens a case study; everything else is the one-page site. */
function currentCase(): Case | undefined {
  const slug = window.location.pathname.match(/^\/work\/([^/]+)\/?$/)?.[1];
  return CASES.find((c) => c.slug === slug);
}

export default function App() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const t = content.en;
  const cs = currentCase();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    if (cs) document.title = `${cs.name} · case study · Thiago Farias`;
  }, [cs]);

  return (
    <MotionConfig reducedMotion="user">
      <Nav t={t} dark={dark} setDark={setDark} base={cs ? "/" : ""} />
      <main className="mx-auto max-w-5xl px-5 sm:px-8">
        {cs ? (
          <CaseStudy
            c={cs}
            shots={
              <BrowserFrame
                hint={cs === FRAUD ? t.work.browserHint : cs === RETAIL ? t.work.p2.hint : t.work.p3.hint}
                shots={cs === FRAUD ? FRAUD_SHOTS : cs === RETAIL ? RETAIL_SHOTS : MOBILITY_SHOTS}
                project={cs.name}
                aspect={cs === RETAIL ? "aspect-[1122/840]" : "aspect-[16/11]"}
                parallax={false}
              />
            }
          />
        ) : (
          <>
            <Hero t={t} />
            <Bio text={t.bio} />
            <Work t={t} />
            <Experience t={t} />
            <Stack t={t} />
            <Contact t={t} />
          </>
        )}
      </main>
      <footer className="mx-auto max-w-5xl px-5 pb-10 pt-6 font-mono text-xs text-ink-faint sm:px-8">
        <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-6">
          <span>© {YEAR} Thiago Farias</span>
          <span>{t.footer}</span>
        </div>
      </footer>
    </MotionConfig>
  );
}

/* ───────────────────────── nav ───────────────────────── */

function useActiveSection(): Section {
  const [active, setActive] = useState<Section>("home");
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as Section);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);
  return active;
}

function Nav(props: {
  t: Content;
  dark: boolean;
  setDark: (d: boolean) => void;
  /** "/" on a case study page, so the section links go back to the one-page site */
  base: string;
}) {
  const { t, dark, setDark, base } = props;
  const active = useActiveSection();
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-5 sm:px-8">
        <a href={`${base}#home`} className="group flex items-center gap-2.5" aria-label="thiagofarias.dev, back to top">
          {/* hover: the photo pops (spring overshoot) and grows; the name slides to make room */}
          <img
            src="/img/avatar.jpg"
            alt=""
            className="relative z-10 size-7 rounded-full border border-line object-cover transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.6] group-hover:shadow-lg group-focus-visible:scale-[1.6] motion-reduce:transition-none"
          />
          <span className="text-[15px] font-medium tracking-[-0.01em] text-ink transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-2 group-focus-visible:translate-x-2 motion-reduce:transition-none">
            thiagofarias<span className="text-accent">.dev</span>
          </span>
        </a>
        <div className="flex items-center gap-1">
          <nav className="flex items-center" aria-label="Sections">
            {SECTIONS.filter((id) => id !== "home").map((id) => (
              <a
                key={id}
                href={`${base}#${id}`}
                className={`relative rounded-full px-2.5 py-1.5 text-[13px] transition-colors sm:px-3 ${
                  active === id ? "text-ink" : "text-ink-dim hover:text-ink"
                } ${id === "stack" || id === "experience" ? "hidden sm:block" : ""}`}
              >
                {active === id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-bg-soft"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className="relative">{t.nav[id]}</span>
              </a>
            ))}
          </nav>
          <button
            onClick={() => setDark(!dark)}
            aria-label={dark ? t.themeLight : t.themeDark}
            title={dark ? t.themeLight : t.themeDark}
            className="grid size-8 place-items-center rounded-full text-ink-dim transition-colors hover:bg-bg-soft hover:text-ink"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={dark ? "sun" : "moon"}
                initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {dark ? <SunIcon /> : <MoonIcon />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
    </header>
  );
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.5 14.1A8.5 8.5 0 0 1 9.9 3.5a8.5 8.5 0 1 0 10.6 10.6Z" />
    </svg>
  );
}

/* ───────────────────────── hero ───────────────────────── */

const rise = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

function Hero({ t }: { t: Content }) {
  return (
    <section id="home" className="flex min-h-[100svh] flex-col justify-center pb-10 pt-28">
      <motion.div
        initial="hidden"
        animate="show"
        transition={{ staggerChildren: 0.09 }}
        className="flex flex-col items-center text-center"
      >
        <motion.div variants={rise} className="relative mb-7">
          <motion.img
            src="/img/thiago.jpg"
            alt="Thiago Farias"
            width={112}
            height={112}
            className="size-28 rounded-[2rem] object-cover object-top shadow-lg ring-1 ring-line"
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          />
          <span className="absolute -bottom-1 -right-1 size-4 rounded-full border-[3px] border-bg bg-emerald-500" aria-hidden />
        </motion.div>
        <motion.p variants={rise} className="mb-5 font-mono text-xs text-ink-faint">
          {t.hero.eyebrow}
        </motion.p>
        <motion.h1
          variants={rise}
          className="text-[2.3rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl"
        >
          {t.hero.hello}
          <br />
          <span className="text-ink-faint">{t.hero.build}</span>
          <br />
          <RotatingWord words={t.hero.words} />
        </motion.h1>
        <motion.p variants={rise} className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-dim">
          {t.hero.sub}
        </motion.p>
        <motion.div variants={rise} className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="#contact"
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
          >
            {t.hero.talk}
          </a>
          <a
            href="#work"
            className="rounded-full border border-line bg-bg-soft px-5 py-2.5 text-sm font-medium transition-transform hover:-translate-y-0.5"
          >
            {t.hero.seeWork} ↓
          </a>
        </motion.div>
        <motion.div variants={rise} className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[13px]">
          <CvLink href={links.cv} label={t.hero.cv} />
        </motion.div>
      </motion.div>
      <Stats stats={t.stats} />
    </section>
  );
}

function CvLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      download
      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-ink transition-colors hover:bg-bg-soft"
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />
      </svg>
      {label}
    </a>
  );
}

function RotatingWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % words.length), 2400);
    return () => clearInterval(id);
  }, [words.length]);
  const longest = words.reduce((a, b) => (a.length >= b.length ? a : b));
  return (
    <span className="relative inline-grid">
      {/* reserve the width of the longest word so the layout does not jump */}
      <span className="invisible col-start-1 row-start-1">{longest}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={words[i]}
          className="col-start-1 row-start-1"
          initial={{ y: "35%", opacity: 0, filter: "blur(8px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-35%", opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {words[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Stats({ stats }: { stats: Content["stats"] }) {
  return (
    <motion.dl
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7, duration: 0.6 }}
      className="mt-16 grid grid-cols-2 border-t border-line sm:grid-cols-4"
    >
      {stats.map((s, i) => (
        <div
          key={s.label}
          className={`py-5 pr-4 ${i % 2 === 1 ? "border-l border-line pl-4" : ""} ${
            i === 2 ? "sm:border-l sm:border-line sm:pl-5" : ""
          } ${i % 2 === 1 ? "sm:pl-5" : ""}`}
        >
          <dt className="sr-only">{s.label}</dt>
          <dd className="text-2xl font-medium tracking-tight">
            <CountUp value={s.value} />
          </dd>
          <dd className="mt-1 text-[13px] leading-snug text-ink-dim">{s.label}</dd>
        </div>
      ))}
    </motion.dl>
  );
}

/** Counts up the leading number of a label like "400M+" or "6,3M", keeping the separator and suffix. */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    const m = value.match(/^(\d+)([.,]\d+)?(.*)$/);
    const el = ref.current;
    // ranges like "40–50%" are shown as they are; counting only the first number would read oddly
    if (!inView || !m || !el || /\d/.test(m[3])) return;
    const sep = m[2]?.[0] ?? ".";
    const decimals = m[2] ? m[2].length - 1 : 0;
    const target = parseFloat(m[1] + (m[2] ? "." + m[2].slice(1) : ""));
    const ctrl = animate(0, target, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = v.toFixed(decimals).replace(".", sep) + m[3];
      },
    });
    return () => ctrl.stop();
  }, [inView, value]);
  return <span ref={ref}>{value}</span>;
}

/* ───────────────────────── bio (scroll reveal) ───────────────────────── */

function Bio({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  return (
    <section ref={ref} className="py-24 sm:py-32">
      <p className="mx-auto max-w-3xl text-[1.6rem] font-medium leading-[1.3] tracking-[-0.02em] sm:text-[2.1rem]">
        {words.map((w, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {w}
          </Word>
        ))}
      </p>
    </section>
  );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/* ───────────────────────── shared ───────────────────────── */

function SectionTitle({ n, title }: { n: string; title: string }) {
  return (
    <div className="mb-10 flex items-center gap-3 border-b border-line pb-4">
      <span className="rounded-md bg-bg-soft px-1.5 py-0.5 font-mono text-[11px] text-ink-faint">{n}</span>
      <h2 className="text-[15px] font-medium">{title}</h2>
    </div>
  );
}

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ───────────────────────── work ───────────────────────── */

/** A screenshot in both themes: the frame shows the one that matches the site's theme. */
type Shot = { light: string; dark: string; label: string };

const FRAUD_SHOTS: Shot[] = [
  { light: "/img/fraud-ri-overview-light.png?v=5", dark: "/img/fraud-ri-overview-dark.png?v=5", label: "Overview" },
  { light: "/img/fraud-ri-triage-light.png?v=5", dark: "/img/fraud-ri-triage-dark.png?v=5", label: "LLM triage" },
  { light: "/img/fraud-ri-guide-light.png?v=5", dark: "/img/fraud-ri-guide-dark.png?v=5", label: "Guide" },
];

const RETAIL_SHOTS: Shot[] = [
  { light: "/img/retail-sales-light.png?v=2", dark: "/img/retail-sales.png?v=5", label: "Sales" },
  { light: "/img/retail-forecast-light.png?v=2", dark: "/img/retail-forecast.png?v=5", label: "Forecast" },
  { light: "/img/retail-reviews-light.png?v=2", dark: "/img/retail-reviews.png?v=5", label: "Reviews" },
  { light: "/img/retail-loyalty-light.png?v=2", dark: "/img/retail-loyalty.png?v=5", label: "Loyalty" },
  { light: "/img/retail-guide-light.png", dark: "/img/retail-guide.png", label: "Guide" },
];

const MOBILITY_SHOTS: Shot[] = [
  { light: "/img/mobility-anomalies-light.png", dark: "/img/mobility-anomalies-dark.png", label: "Anomalies" },
  { light: "/img/mobility-correctness-light.png", dark: "/img/mobility-correctness-dark.png", label: "Correctness" },
  { light: "/img/mobility-performance-light.png", dark: "/img/mobility-performance-dark.png", label: "Performance" },
  { light: "/img/mobility-guide-light.png", dark: "/img/mobility-guide-dark.png", label: "Guide" },
];

type Project = {
  kicker: string;
  name: string;
  desc: string;
  facts: { value: string; label: string }[];
  tags: string[];
  repo: string;
  /** A live page of the project, opened in the theme the visitor is using on this site. */
  live?: { label: string; href: string };
};

function Work({ t }: { t: Content }) {
  return (
    <section id="work" className="py-16">
      <SectionTitle n="01" title={t.work.title} />
      {/* by platform: Microsoft Fabric, Databricks, then the open-source stack */}
      <ProjectCard
        p={t.work.p2}
        href={links.retailRepo}
        cs={RETAIL}
        shots={RETAIL_SHOTS}
        hint={t.work.p2.hint}
        project="Retail AI Lakehouse"
        aspect="aspect-[1122/840]"
        parallax
      />
      <div className="mt-24">
        <ProjectCard
          p={t.work.p1}
          href={links.fraudRepo}
          cs={FRAUD}
          shots={FRAUD_SHOTS}
          hint={t.work.browserHint}
          project="Fraud AI Lakehouse"
          aspect="aspect-[16/11]"
          flip
        />
      </div>
      <div className="mt-24">
        <ProjectCard
          p={t.work.p3}
          href={links.mobilityRepo}
          cs={MOBILITY}
          shots={MOBILITY_SHOTS}
          hint={t.work.p3.hint}
          project="Mobility Streaming Lakehouse"
          aspect="aspect-[16/11]"
        />
      </div>
    </section>
  );
}

function ProjectCard({
  p,
  href,
  cs,
  shots,
  hint,
  project,
  aspect,
  parallax = false,
  flip = false,
}: {
  p: Project;
  href: string;
  cs: Case;
  shots: Shot[];
  hint: string;
  project: string;
  aspect: string;
  parallax?: boolean;
  flip?: boolean;
}) {
  return (
    <div className={`grid items-center gap-10 [&>*]:min-w-0 ${flip ? "lg:grid-cols-[1.1fr_1fr]" : "lg:grid-cols-[1fr_1.1fr]"}`}>
      <Reveal className={flip ? "lg:order-2" : ""}>
        <p className="font-mono text-xs text-ink-faint">{p.kicker}</p>
        <h3 className="mt-2 text-4xl font-semibold tracking-[-0.03em]">{p.name}</h3>
        <p className="mt-4 leading-relaxed text-ink-dim">{p.desc}</p>
        <dl className="mt-6 grid gap-3 min-[480px]:grid-cols-3">
          {p.facts.map((f) => (
            <div key={f.label} className="rounded-xl border border-line bg-bg-soft p-3">
              <dt className="text-lg font-semibold tracking-tight">{f.value}</dt>
              <dd className="mt-1 text-xs leading-snug text-ink-dim">{f.label}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {p.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-ink-dim">
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href={`/work/${cs.slug}`}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
          >
            Read the case study →
          </a>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition-transform hover:-translate-y-0.5"
          >
            {p.repo} ↗
          </a>
          {p.live && (
            <a
              href={p.live.href}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => {
                const light = !document.documentElement.classList.contains("dark");
                e.currentTarget.href = p.live!.href + (light ? "?theme=light" : "");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition-transform hover:-translate-y-0.5"
            >
              {p.live.label} ↗
            </a>
          )}
        </div>
      </Reveal>
      <Reveal delay={0.1} className={flip ? "lg:order-1" : ""}>
        <BrowserFrame hint={hint} shots={shots} project={project} aspect={aspect} parallax={parallax} diagram={cs} />
      </Reveal>
    </div>
  );
}

function BrowserFrame({
  hint,
  shots,
  project,
  aspect,
  parallax,
  diagram,
}: {
  hint: string;
  shots: Shot[];
  project: string;
  aspect: string;
  parallax: boolean;
  /** when given, the first tab is the architecture, ahead of the report pages */
  diagram?: Case;
}) {
  const offset = diagram ? 1 : 0;
  const [tab, setTab] = useState(0);
  const shot = shots[Math.max(tab - offset, 0)];
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0.2, 0.8], parallax ? ["0%", "-18%"] : ["0%", "0%"]);
  return (
    <figure ref={ref} className="min-w-0">
      <div className="overflow-hidden rounded-2xl border border-line bg-bg-soft shadow-xl shadow-black/5 dark:shadow-black/40">
        <div className="flex items-center gap-3 border-b border-line px-3 py-2">
          <div className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-ink-faint/30" />
            <span className="size-2.5 rounded-full bg-ink-faint/30" />
            <span className="size-2.5 rounded-full bg-ink-faint/30" />
          </div>
          <div className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]" role="tablist">
            {[...(diagram ? ["Architecture"] : []), ...shots.map((s) => s.label)].map((label, i) => (
              <button
                key={label}
                role="tab"
                aria-selected={tab === i}
                onClick={() => setTab(i)}
                className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 font-mono text-[11px] transition-colors ${
                  tab === i ? "bg-bg text-ink shadow-sm" : "text-ink-faint hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {diagram && tab === 0 ? (
          <div className="bg-bg p-4">
            <Architecture c={diagram} compact />
          </div>
        ) : (
        <div className={`relative ${aspect} overflow-hidden bg-[#f5f6f8] dark:bg-[#101214]`}>
          <AnimatePresence initial={false}>
            <motion.div
              key={shot.label}
              style={{ y }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-x-0 top-0"
            >
              <img
                src={shot.light}
                alt={`${shot.label} page of the ${project} project`}
                className="w-full dark:hidden"
              />
              <img
                src={shot.dark}
                alt={`${shot.label} page of the ${project} project`}
                className="hidden w-full dark:block"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        )}
      </div>
      <figcaption className="mt-3 text-center font-mono text-[11px] text-ink-faint">
        {diagram && tab === 0 ? "Architecture: hover a box to see what it does" : hint}
      </figcaption>
    </figure>
  );
}

/* ───────────────────────── experience ───────────────────────── */

function Experience({ t }: { t: Content }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.6"] });
  const line = "absolute bottom-2 left-[7px] top-2 w-px sm:left-[calc(11rem+7px)]";
  return (
    <section id="experience" className="py-16">
      <SectionTitle n="02" title={t.exp.title} />
      <ol ref={ref} className="relative">
        <span className={`${line} bg-line`} aria-hidden />
        <motion.span style={{ scaleY: scrollYProgress }} className={`${line} origin-top bg-ink`} aria-hidden />
        {t.exp.jobs.map((j) => (
          <motion.li
            key={j.company}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5 }}
            className="relative grid gap-1 pb-10 pl-8 sm:grid-cols-[11rem_1fr] sm:gap-0 sm:pl-0"
          >
            <span className="font-mono text-xs leading-6 text-ink-faint sm:pr-6 sm:text-right">{j.period}</span>
            <span
              className={`absolute left-0 top-1.5 size-[15px] rounded-full border-2 sm:left-[11rem] ${
                j.current ? "border-ink bg-ink" : "border-ink-faint bg-bg"
              }`}
              aria-hidden
            />
            <div className="sm:pl-9">
              <h3 className="flex flex-wrap items-center gap-2 text-lg font-semibold tracking-tight">
                {j.company}
                {j.current && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
                    {t.exp.now}
                  </span>
                )}
              </h3>
              <p className="text-sm text-ink-dim">{j.role}</p>
              <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink-dim">{j.summary}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {j.tags.map((tag) => (
                  <li key={tag} className="rounded-md bg-bg-soft px-2 py-0.5 font-mono text-[11px] text-ink-dim">
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </motion.li>
        ))}
      </ol>

      <h3 className="mb-4 mt-6 text-[15px] font-medium">{t.exp.eduTitle}</h3>
      <ul className="divide-y divide-line border-y border-line">
        {t.exp.edu.map((e) => (
          <li key={e.title} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr]">
            <span className="font-mono text-xs leading-6 text-ink-faint">{e.period}</span>
            <span>
              <span className="font-medium">{e.title}</span>
              <span className="text-ink-dim"> · {e.school}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────────────────── stack ───────────────────────── */

function Stack({ t }: { t: Content }) {
  return (
    <section id="stack" className="py-16">
      <SectionTitle n="03" title={t.stack.title} />
      <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
        <dl className="space-y-3">
          {t.stack.groups.map((g) => (
            <div key={g.label} className="grid grid-cols-[7.5rem_1fr] gap-3">
              <dt className="pt-0.5 font-mono text-xs text-ink-faint">{g.label}</dt>
              <dd className="text-[15px]">{g.items}</dd>
            </div>
          ))}
        </dl>
        <div>
          <h3 className="mb-4 text-[15px] font-medium">{t.stack.certsTitle}</h3>
          <ul className="grid gap-2">
            {t.stack.certs.map((c) => (
              <li key={c} className="rounded-xl border border-line bg-bg-soft px-4 py-3 text-sm">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── contact ───────────────────────── */

function EmailRow({ copy, copied }: { copy: string; copied: string }) {
  const [done, setDone] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    } catch {
      window.location.href = `mailto:${links.email}`;
    }
  };
  return (
    <div className="metal-frame mt-9 max-w-full shadow-[0_24px_48px_-28px_rgba(0,0,0,0.45)]">
      <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-3 gap-y-2.5 rounded-[26px] bg-bg px-4 pb-3 pt-4 sm:rounded-full sm:py-1.5 sm:pl-6 sm:pr-1.5">
        <a
          href={`mailto:${links.email}`}
          className="min-w-0 text-[15px] font-medium tracking-[-0.02em] [overflow-wrap:anywhere] hover:underline sm:text-lg"
        >
          {links.email}
        </a>
        <motion.button
          layout
          onClick={onCopy}
          transition={{ layout: { type: "spring", stiffness: 500, damping: 36 } }}
          className="inline-flex h-11 items-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-ink pl-4 pr-5 text-sm font-medium text-bg"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={done ? "ok" : "copy"}
              layout="position"
              initial={{ y: 14, opacity: 0, filter: "blur(4px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ y: -14, opacity: 0, filter: "blur(4px)" }}
              transition={{ duration: 0.22 }}
              className="inline-flex items-center gap-2"
            >
              {done ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" /></svg>
              )}
              <span aria-live="polite">{done ? copied : copy}</span>
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </div>
  );
}

function Contact({ t }: { t: Content }) {
  return (
    <section id="contact" className="py-24 text-center sm:py-32">
      <Reveal>
        <h2 className="text-5xl font-semibold tracking-[-0.04em] sm:text-7xl">{t.contact.title}</h2>
        <p className="mt-4 text-ink-dim">{t.contact.sub}</p>
        <EmailRow copy={t.contact.copy} copied={t.contact.copied} />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={links.linkedin}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-ink px-6 py-3 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5"
          >
            {t.contact.linkedin} ↗
          </a>
          <a
            href={links.github}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-line bg-bg-soft px-6 py-3 text-sm font-medium transition-transform hover:-translate-y-0.5"
          >
            {t.contact.github} ↗
          </a>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[13px]">
          <CvLink href={links.cv} label={t.hero.cv} />
        </div>
      </Reveal>
    </section>
  );
}
