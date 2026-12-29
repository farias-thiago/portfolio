/** Case studies: the engineering behind each project. Every number comes from the project's README, where it was
 * measured on the data and checked against a ground truth or an independent query. */

export type NodeKind = "source" | "store" | "compute" | "ai" | "serve";

export type ArchNode = {
  id: string;
  label: string;
  sub: string;
  /** grid position in the diagram: x = stage, y = lane (halves allowed) */
  x: number;
  y: number;
  kind: NodeKind;
  what: string;
  why: string;
  proof?: string;
};

/** How a connector is routed (orthogonal, rounded corners):
 * default: right side to left side, bending in the gap before the target; v: straight down or up;
 * back: to a stage on the left; loop: around the right side; lane: along a horizontal lane at y.
 * s / t shift the start / end point vertically, g / g2 shift the bends horizontally. */
export type ArchEdge = {
  from: string;
  to: string;
  dashed?: boolean;
  k?: "v" | "back" | "loop" | "lane";
  y?: number;
  g?: number;
  g2?: number;
  s?: number;
  t?: number;
};

export type Bar = { label: string; value: number; display: string; ours?: boolean };

export type AiStep = {
  title: string;
  node: string;
  decides: string;
  guard: string;
  metric: string;
  lowerIsBetter?: boolean;
  bars: Bar[];
  note: string;
  /** draw the two counts as dots, one per case */
  dots?: boolean;
  /** a square per series: how many the model wins */
  series?: { wins: number; total: number };
};

/** The headline result: a big number and the comparison behind it. */
export type ProofCard = { kicker: string; big: string; title: string; label: string; bars: Bar[]; foot: string };

export type Finding = { title: string; before: string; after: string; cap: string; found: string; proved: string; fixed: string };

export type Step = { name: string; text: string; proof: string };

/** A report page screenshot in both themes. */
/** `page` is the report page it shows: the live report opens there (?page=). */
export type Shot = { light: string; dark: string; label: string; page: string };

export type Case = {
  slug: string;
  name: string;
  kicker: string;
  pitch: string;
  tags: string[];
  repo: string;
  report: string;
  proof: { value: string; label: string }[];
  hero: ProofCard;
  archTitle: string;
  aiTitle: string;
  findingsTitle: string;
  /** the box selected when the page opens */
  start: string;
  shots: Shot[];
  /** the illustrative late-change widget (retail) */
  lateChangeDemo?: boolean;
  columns: string[];
  nodes: ArchNode[];
  edges: ArchEdge[];
  steps: Step[];
  ai: AiStep[];
  findings: Finding[];
};

export const FRAUD: Case = {
  slug: "fraud-ai-lakehouse",
  name: "Fraud AI Lakehouse",
  kicker: "Case study · Databricks",
  pitch:
    "6.3 million mobile-money transactions arrive hour by hour, flow through a governed medallion lakehouse, get scored by a model inside the pipeline, and the riskiest alerts are triaged by an LLM that returns structured, auditable decisions.",
  tags: ["Lakeflow Declarative Pipelines", "Auto Loader", "Unity Catalog", "MLflow", "LightGBM", "ai_query", "Asset Bundles"],
  repo: "https://github.com/farias-thiago/fraud-ai-lakehouse",
  report: "/reports/fraud-risk-intelligence.html",
  proof: [
    { value: "0", label: "rows lost: bronze matches the 6,362,620-row source, 16 quarantined with their rule" },
    { value: "93.5%", label: "of fraud value flagged on an out-of-time test window" },
    { value: "5×", label: "fewer frauds released by the LLM triage than by cutting the lowest scores" },
    { value: "176", label: "unit tests in CI, plus an evaluation gate on every prompt change" },
  ],
  hero: {
    kicker: "Out-of-time evaluation",
    big: "64%",
    title: "Lower expected fraud cost.",
    label: "Champion model vs. best simple rule",
    bars: [
      { label: "PaySim fraud flag", value: 2616, display: "2,616 M" },
      { label: "Full-balance rule", value: 488, display: "488 M" },
      { label: "Champion model", value: 173, display: "173 M", ours: true },
    ],
    foot: "Expected cost = missed fraud + alert reviews.",
  },
  archTitle: "Six stages, three of the steps are AI",
  aiTitle: "Three AI steps, each measured against something simpler",
  findingsTitle: "Four things that went wrong, and what they taught me",
  start: "model",
  shots: [
    { light: "/img/fraud-ri-overview-light.png?v=5", dark: "/img/fraud-ri-overview-dark.png?v=5", label: "Fraud detection", page: "overview" },
    { light: "/img/fraud-ri-triage-light.png?v=5", dark: "/img/fraud-ri-triage-dark.png?v=5", label: "LLM triage", page: "triage" },
    { light: "/img/fraud-ri-guide-light.png?v=5", dark: "/img/fraud-ri-guide-dark.png?v=5", label: "Information and rules", page: "guide" },
  ],
  columns: ["Sources", "Landing", "Bronze · Silver", "Features · ML", "LLM", "Serve"],
  nodes: [
    { id: "paysim", label: "PaySim", sub: "6.36M transactions", x: 0, y: 0, kind: "source",
      what: "Public mobile-money simulation: 743 hours of transactions with a fraud label.",
      why: "Large enough to behave like production, with a label to measure everything against." },
    { id: "cdc", label: "Customer CDC", sub: "generator", x: 0, y: 1, kind: "source",
      what: "6.49M customer events: inserts, changes and closures, some out of order.",
      why: "Real customer data changes over time; the dimension has to stay correct when it does." },
    { id: "disputes_src", label: "Disputes", sub: "EN · ES · FR · DE", x: 0, y: 2, kind: "source",
      what: "8,543 free-text dispute messages, with amounts written in local styles.",
      why: "In fraud operations, labels arrive late and through customers." },
    { id: "landing", label: "Landing volume", sub: "hourly replay", x: 1, y: 0.5, kind: "store",
      what: "A replay job moves N simulated hours per run into a Unity Catalog volume.",
      why: "Turns a static CSV into data that arrives over time, as a real feed does." },
    { id: "bronze", label: "Bronze", sub: "Auto Loader", x: 2, y: 1, kind: "compute",
      what: "Incremental ingestion of each new file, with the source file and ingest time on every row.",
      why: "Exactly the files that arrived, once each: a rerun picks up nothing twice.",
      proof: "Bronze matches the source manifest row for row." },
    { id: "silver", label: "Silver", sub: "rules + dedup", x: 2, y: 0, kind: "compute",
      what: "Typed, deduplicated transactions. Hard rules quarantine a row with the names of the rules it broke; soft rules only measure.",
      why: "Bad rows are kept and explained, never silently dropped.",
      proof: "Silver 6,362,604 + quarantine 16 = bronze; 0 duplicate ids." },
    { id: "dim", label: "dim_customer", sub: "SCD2 · AUTO CDC", x: 2, y: 2, kind: "compute",
      what: "Customer history from the CDC feed, deletes and out-of-order events included.",
      why: "Each transaction must see the customer as they were at that moment." },
    { id: "features", label: "Features", sub: "point in time", x: 3, y: 0, kind: "compute",
      what: "Behaviour features per transaction; every window ends one hour before it.",
      why: "No feature may use information from the future.",
      proof: "Re-computed with an independent query: identical values." },
    { id: "model", label: "Model scoring", sub: "LightGBM @champion", x: 3, y: 1, kind: "ai",
      what: "The pipeline loads the champion from Unity Catalog and scores every transaction, with its top three SHAP reasons.",
      why: "Promoting a better model changes the next run with no code change.",
      proof: "Precision, recall and alerts re-computed in SQL equal the training metrics exactly." },
    { id: "triage", label: "LLM triage", sub: "ai_query · JSON schema", x: 4, y: 1, kind: "ai",
      what: "Each new alert gets a risk level, a pattern, an action and the evidence it relied on.",
      why: "An analyst needs to know what to do and why, not only a score.",
      proof: "0 of 2,600 answers cite evidence the LLM was not given." },
    { id: "extract", label: "Dispute extraction", sub: "ai_query", x: 4, y: 2, kind: "ai",
      what: "Free text in four languages becomes a claim type, an amount, a date and a language.",
      why: "Turns customer messages into labels the platform can use.",
      proof: "Amounts 99.99% correct; 8,235 disputes matched, all to the right transaction." },
    { id: "gate", label: "Eval gate", sub: "CI · frozen sample", x: 4, y: 0, kind: "compute",
      what: "Every prompt change answers the same 200 alerts; the job fails if a metric gets worse.",
      why: "A prompt is code: it needs a regression test." },
    { id: "gold", label: "Gold", sub: "alerts · PII masks", x: 5, y: 1, kind: "store",
      what: "Alerts, triage, disputes and a curated view; 33 columns classified, 12 masked.",
      why: "One governed layer for the report and for natural-language questions." },
    { id: "report", label: "Report · Genie", sub: "consumers", x: 5, y: 2, kind: "serve",
      what: "The Risk Intelligence report and a Genie space over the curated view.",
      why: "The last step, not the product: it shows numbers that were already proven." },
  ],
  edges: [
    { from: "paysim", to: "landing", t: -9 },
    { from: "cdc", to: "landing", t: 9 },
    { from: "landing", to: "bronze" },
    { from: "disputes_src", to: "bronze", k: "lane", y: 2, g: 0, t: 16 },
    { from: "bronze", to: "silver", k: "v" },
    { from: "bronze", to: "dim", k: "v" },
    { from: "silver", to: "features", s: -10, t: -10 },
    { from: "dim", to: "features", g: -12, t: 14 },
    { from: "features", to: "model", k: "v" },
    { from: "model", to: "triage" },
    { from: "bronze", to: "extract", k: "lane", y: 2, g: 10, g2: 0 },
    { from: "gate", to: "triage", dashed: true, k: "v" },
    { from: "triage", to: "gold" },
    { from: "extract", to: "gold", g: 10, t: 20 },
    { from: "model", to: "gold", k: "lane", y: 1.5, g: -6, g2: -10, s: 18, t: 20 },
    { from: "gold", to: "report", k: "v" },
  ],
  steps: [
    { name: "Ingest", text: "Hourly files land in a volume; Auto Loader picks up each new file once.", proof: "Bronze = source, 6,362,620 rows" },
    { name: "Validate", text: "Six hard rules quarantine rows with the rule names; two soft rules only measure.", proof: "16 quarantined, each explained" },
    { name: "History", text: "Customer dimension as SCD Type 2 from a CDC feed, with deletes and late events.", proof: "AUTO CDC, out of order handled" },
    { name: "Features", text: "Point-in-time behaviour features: every window closes an hour before the transaction.", proof: "Independent recompute: identical" },
    { name: "Score", text: "The champion model scores every transaction inside the pipeline, with SHAP reasons.", proof: "SQL recompute = MLflow metrics" },
    { name: "Govern", text: "PII classified and masked in Unity Catalog as code; nothing personal reaches the LLM.", proof: "33 columns tagged, 12 masked" },
  ],
  ai: [
    { title: "A model that scores inside the pipeline", node: "model",
      decides: "Whether a transaction becomes an alert, and the three features that pushed its score up.",
      guard: "The champion uses no balance feature: those encode the simulator, not fraud. The threshold is the lowest cost within a 3% alert budget.",
      metric: "Fraud value caught on the out-of-time test window",
      bars: [
        { label: "Champion model", value: 93.5, display: "93.5%", ours: true },
        { label: "Rule: amount = full balance", value: 81.7, display: "81.7%" },
      ],
      note: "The rule finds more fraud cases but misses the largest ones, so it costs far more." },
    { title: "An LLM that triages the alert queue", node: "triage",
      decides: "Risk level, fraud pattern and action for each alert, with the evidence it relied on.",
      guard: "JSON schema with enums, the same inputs as the model, a grounding check in SQL, prompt versions on every row.",
      metric: "Frauds let through when releasing 16% of the queue", lowerIsBetter: true, dots: true,
      bars: [
        { label: "LLM triage", value: 18, display: "18 frauds", ours: true },
        { label: "Cut the lowest scores", value: 98, display: "98 frauds" },
      ],
      note: "To escalate it ties with the score; to release it is far better, 24× less fraud value let through." },
    { title: "An LLM that reads disputes in four languages", node: "extract",
      decides: "Claim type, amount, date and language of each customer message.",
      guard: "The LLM copies the amount verbatim and a unit-tested parser converts it: the LLM finds, code computes.",
      metric: "Amounts extracted wrongly, by prompt version", lowerIsBetter: true,
      bars: [
        { label: "v3: copied verbatim, then parsed", value: 0.01, display: "0.01%", ours: true },
        { label: "v2: converted by the LLM", value: 4.3, display: "4.3%" },
      ],
      note: "v2 misread European separators and dropped multipliers; the fix moved the arithmetic out of the LLM." },
  ],
  findings: [
    { title: "A perfect model is a broken model", before: "1.000", after: "0.664",
      cap: "PR-AUC, from memorising the simulator to learning behaviour",
      found: "The first model scored PR-AUC 1.000 on the out-of-time test.",
      proved: "97.8% of frauds move exactly the full balance, and 0.0% of legit transactions do: the simulator's signature.",
      fixed: "The champion uses behaviour only (PR-AUC 0.664), a model that learns fraud rather than the simulator." },
    { title: "The cheapest threshold flagged 81% of transactions", before: "81%", after: "3%",
      cap: "of transactions flagged: now an alert budget a team can review",
      found: "Minimising expected cost alone pushed the threshold to 0.0003.",
      proved: "No analyst team can review 81% of the traffic.",
      fixed: "The threshold is the lowest cost within a 3% alert budget, chosen on the validation window." },
    { title: "51 bad answers, one cause", before: "51", after: "0",
      cap: "ungrounded answers from the LLM",
      found: "Prompt v2 cited evidence it was not given in 51 of 2,500 answers.",
      proved: "All 51 cited the same field: a data representation problem, not a prompt problem.",
      fixed: "A missing value is sent as \"missing: no history\". Ungrounded answers fell to 0 of 2,520." },
    { title: "An uncalibrated judge measures the judge", before: "37", after: "3",
      cap: "answers the judge rejected, against real problems found by hand",
      found: "The LLM judge rejected 37 of 200 explanations.",
      proved: "A manual review found 3 real problems; the judge punished rounding.",
      fixed: "A deterministic scorer gates; the judge stays advisory until it agrees with it over 90% of the time." },
  ],
};

export const RETAIL: Case = {
  slug: "retail-ai-lakehouse",
  name: "Retail AI Lakehouse",
  kicker: "Case study · Microsoft Fabric + Snowflake",
  pitch:
    "2.1 million order lines land in Snowflake, the last 111 days as daily batches, dbt builds SCD Type 2 history that stays correct when changes arrive late or twice, two Cortex AI steps run inside the pipeline, and the governed tables are mirrored into Fabric for forecasting and Power BI.",
  tags: ["Snowflake", "dbt", "Cortex AI", "Microsoft Fabric", "Direct Lake", "Power BI", "fabric-cicd"],
  repo: "https://github.com/farias-thiago/retail-ai-lakehouse",
  report: "/reports/retail-ai-lakehouse.html",
  proof: [
    { value: "0", label: "differences over 673 files and 3,184,487 rows reconciled" },
    { value: "0", label: "mismatches between the SCD2 history and the generated truth" },
    { value: "98.9%", label: "of loyalty sign-ups resolved to the right customer, 0 wrong links" },
    { value: "53%", label: "less forecast error than a seasonal naive: 12.5% WAPE against 26.8%" },
  ],
  hero: {
    kicker: "26-week holdout · 8-week horizon",
    big: "53%",
    title: "Less demand forecast error.",
    label: "LightGBM vs. seasonal naive · WAPE, lower is better",
    bars: [
      { label: "Seasonal naive", value: 26.8, display: "26.8%" },
      { label: "4-week moving average", value: 26.3, display: "26.3%" },
      { label: "LightGBM", value: 12.5, display: "12.5%", ours: true },
    ],
    foot: "32 region/category series; beats seasonal naive in 28.",
  },
  archTitle: "From raw files to Power BI, across two platforms",
  aiTitle: "Three AI steps, each measured against something simpler",
  findingsTitle: "Four problems I only found by measuring",
  start: "core",
  shots: [
    { light: "/img/retail-sales-light.png?v=2", dark: "/img/retail-sales.png?v=5", label: "Sales", page: "sales" },
    { light: "/img/retail-forecast-light.png?v=2", dark: "/img/retail-forecast.png?v=5", label: "Forecast", page: "forecast" },
    { light: "/img/retail-reviews-light.png?v=2", dark: "/img/retail-reviews.png?v=5", label: "Reviews", page: "reviews" },
    { light: "/img/retail-loyalty-light.png?v=2", dark: "/img/retail-loyalty.png?v=5", label: "Loyalty", page: "loyalty" },
    { light: "/img/retail-health-light.png", dark: "/img/retail-health.png", label: "Pipeline health", page: "health" },
    { light: "/img/retail-guide-light.png", dark: "/img/retail-guide.png", label: "Information and rules", page: "guide" },
  ],
  lateChangeDemo: true,
  columns: ["Sources", "Snowflake raw", "dbt core", "Cortex AI", "Publish", "Microsoft Fabric"],
  nodes: [
    { id: "contoso", label: "Contoso V2", sub: "2.1M order lines", x: 0, y: 0.5, kind: "source",
      what: "Public retail dataset: orders, customers, products and stores.",
      why: "Realistic volume and shape; the seed up to 2023, then 111 days as daily batches." },
    { id: "gen", label: "Generators", sub: "with ground truth", x: 0, y: 1.5, kind: "source",
      what: "CDC feeds, messy loyalty sign-ups and reviews in four languages, each with a truth file the pipeline never reads.",
      why: "Contoso has no change history and no free text; these make every step measurable." },
    { id: "raw", label: "RAW", sub: "COPY INTO · manifest", x: 1, y: 1, kind: "store",
      what: "Each batch is loaded by column name; every file is recorded and its rows reconciled.",
      why: "A rerun is a no-op, and a new column fails the load instead of being lost.",
      proof: "673 files, 3,184,487 rows, 0 differences." },
    { id: "staging", label: "Staging", sub: "dbt · dedup", x: 2, y: 1, kind: "compute",
      what: "Typed views; duplicate change events removed.",
      why: "Feeds deliver the same change twice." },
    { id: "core", label: "Core", sub: "SCD2 · fact_sales", x: 2, y: 2, kind: "compute",
      what: "Dimensions rebuilt per changed key in event time; each order line joined to the versions valid on its date.",
      why: "A MERGE cannot place an event that happened before the current version.",
      proof: "0 mismatches vs the truth; the incremental build equals a rebuild from scratch." },
    { id: "er", label: "Entity resolution", sub: "AI_EMBED + LLM judge", x: 3, y: 0, kind: "ai",
      what: "Each sign-up is matched to a customer, to an earlier sign-up, or declared a new person.",
      why: "Loyalty sign-ups have no customer key and are typed by hand.",
      proof: "98.9% correct on the test months, 0 wrong links." },
    { id: "reviews", label: "Review extraction", sub: "AI_COMPLETE · grounded", x: 3, y: 1, kind: "ai",
      what: "Language, order number, product and each aspect's sentiment, with verbatim evidence.",
      why: "Free text becomes facts that can be joined to sales.",
      proof: "Every kept value found in the text; 0 reviews put on the wrong product." },
    { id: "marts", label: "Publish tables", sub: "no PII", x: 4, y: 1, kind: "store",
      what: "The six tables Fabric receives, with no personal column at all.",
      why: "Governance by construction: what is never sent cannot leak." },
    { id: "secure", label: "Secure views", sub: "masked by role", x: 4, y: 2, kind: "store",
      what: "Analyst views that mask PII by role and filter rows by region.",
      why: "Standard edition has no masking policies; tags and secure views do the job.",
      proof: "Verified by querying as every role." },
    { id: "mirror", label: "Mirroring", sub: "OneLake · key-pair", x: 5, y: 1, kind: "store",
      what: "Fabric mirrors the publish tables into OneLake as Delta.",
      why: "No copy jobs to maintain; changes arrive in one to two minutes.",
      proof: "All six tables match Snowflake row for row." },
    { id: "forecast", label: "Forecast", sub: "LightGBM notebook", x: 5, y: 0, kind: "ai",
      what: "Weekly units per region and category, eight weeks ahead, in a Spark notebook.",
      why: "Fabric does the ML and the reporting on data that is already governed.",
      proof: "WAPE 12.5% on a 26-week out-of-time holdout." },
    { id: "pbi", label: "Power BI", sub: "Direct Lake", x: 5, y: 2, kind: "serve",
      what: "A Direct Lake semantic model and a report, both as code.",
      why: "The last step: every measure was checked against Snowflake.",
      proof: "Measures equal to Snowflake." },
  ],
  edges: [
    { from: "contoso", to: "raw", t: -10 },
    { from: "gen", to: "raw", t: 10 },
    { from: "raw", to: "staging" },
    { from: "staging", to: "core", k: "v" },
    { from: "staging", to: "er", g: -10, s: -14, t: -12 },
    { from: "staging", to: "reviews" },
    { from: "er", to: "core", k: "back", g: 8, s: 14, t: -16 },
    { from: "reviews", to: "marts", s: -8, t: -8 },
    { from: "core", to: "marts", k: "lane", y: 2, g: 0, g2: -6, s: 0, t: 14 },
    { from: "core", to: "secure" },
    { from: "marts", to: "mirror" },
    { from: "mirror", to: "forecast", k: "v" },
    { from: "mirror", to: "pbi", k: "v" },
    { from: "forecast", to: "pbi", k: "loop" },
  ],
  steps: [
    { name: "Load", text: "COPY INTO by column name, a manifest per file and a row reconciliation.", proof: "3,184,487 rows, 0 differences" },
    { name: "History", text: "SCD Type 2 rebuilt per changed key, so late, out-of-order and duplicate events land right.", proof: "0 mismatches vs truth" },
    { name: "Facts", text: "Each order line joins the versions valid on its date, re-resolved when history changes.", proof: "28,025 lines checked, 0 wrong" },
    { name: "Govern", text: "PII tagged from one YAML, masked by role, filtered by region; Fabric gets no PII.", proof: "Checked as every role" },
    { name: "Mirror", text: "Publish tables mirrored into OneLake; a Direct Lake model reads them.", proof: "Row for row equal" },
    { name: "Guard cost", text: "Every dbt run checks the account's AI credits first and refuses above a budget.", proof: "Found 7.5 AI credits the monitors missed" },
  ],
  ai: [
    { title: "Entity resolution with embeddings and an LLM judge", node: "er",
      decides: "Which customer a hand-typed loyalty sign-up belongs to, or that it is a new person.",
      guard: "Blocking finds candidates, a fuzzy score decides the clear cases, and the LLM judges only the ambiguous band; answers are cached by prompt version.",
      metric: "Sign-ups resolved correctly, February to April (thresholds set on January)",
      bars: [
        { label: "Fuzzy score + LLM judge", value: 98.9, display: "98.9%", ours: true },
        { label: "Fuzzy score, no LLM", value: 97.9, display: "97.9%" },
        { label: "Embedding similarity only", value: 90.5, display: "90.5%" },
        { label: "Exact keys", value: 65.4, display: "65.4%" },
      ],
      note: "0 wrong links: merging two different people is worse than a duplicate, so the judge is cautious on purpose." },
    { title: "Reviews turned into grounded facts", node: "reviews",
      decides: "Language, order number, product mention and the sentiment of each aspect, with verbatim evidence.",
      guard: "Every value must appear in the text, checked in SQL; a review without evidence stays unmatched rather than guessed.",
      metric: "Aspect F1 in four languages, February to April",
      bars: [
        { label: "AI_COMPLETE + grounding", value: 99.4, display: "99.4%", ours: true },
        { label: "Cortex AI_SENTIMENT", value: 61.9, display: "61.9%" },
      ],
      note: "AI_SENTIMENT scores every aspect it is given, including ones the review never mentions." },
    { title: "A demand forecast in Fabric", node: "forecast",
      decides: "Weekly units per store region and category (32 series), eight weeks ahead.",
      guard: "Every feature is known eight weeks before the week it predicts, and a unit test proves it. Scored on the last 26 weeks, held out.",
      metric: "WAPE on the holdout", lowerIsBetter: true,
      bars: [
        { label: "LightGBM, one global model", value: 12.5, display: "12.5%", ours: true },
        { label: "Moving average, 4 weeks", value: 26.3, display: "26.3%" },
        { label: "Seasonal naive", value: 26.8, display: "26.8%" },
      ],
      series: { wins: 28, total: 32 },
      note: "Better than the seasonal naive in 28 of 32 series; the Fabric run reproduces the local backtest to the fourth decimal." },
  ],
  findings: [
    { title: "A NULL that cost 16 points of recall", before: "84%", after: "99.9%",
      cap: "blocking recall: 1,879 of 1,881 sign-ups now find their true match",
      found: "Blocking recall fell to 84%.",
      proved: "CONCAT_WS returns NULL when any part is NULL: every sign-up without a middle initial lost its text and embedding.",
      fixed: "Missing parts are now skipped: blocking finds the true match for 1,879 of 1,881 sign-ups. Recall is measured apart from accuracy, so it cannot hide." },
    { title: "AI credits the monitors never saw", before: "3.4", after: "+7.5",
      cap: "AI credits: what the monitors showed, and what Cortex had also used",
      found: "Resource monitors showed 3.4 credits.",
      proved: "Reconciling the metering history showed Cortex had used 7.5 more.",
      fixed: "Every dbt run sums the account's AI credits first and refuses to run above a budget." },
    { title: "Late changes a MERGE cannot place", before: "10%", after: "0",
      cap: "of change events arrive late, and no history mismatches remain",
      found: "10% of change events arrive late, 5% twice, some out of order.",
      proved: "A MERGE only closes the current version, so an earlier event has nowhere to go.",
      fixed: "Each changed key's history is rebuilt in event time: 0 mismatches, incremental = full rebuild." },
    { title: "Tables the mirror would have skipped", before: "0", after: "6",
      cap: "publish tables Fabric could mirror, before and after the fix",
      found: "Fabric mirroring does not replicate transient tables.",
      proved: "dbt-snowflake builds transient tables by default, so the publish tables would never reach Fabric.",
      fixed: "Publish tables are built as permanent tables; the mirror matches Snowflake row for row." },
  ],
};

export const MOBILITY: Case = {
  slug: "mobility-streaming-lakehouse",
  name: "Mobility Streaming Lakehouse",
  kicker: "Case study · Apache Flink + Iceberg on AWS",
  pitch:
    "1.58 million trip events from real NYC taxi data are replayed with known faults: duplicates, late events, contract violations and demand anomalies. Flink writes them exactly once into Iceberg through crashes and savepoints, a second Flink job scores every zone's demand inside the stream, Airflow proves and maintains the tables, and Terraform runs the same jobs on S3, Glue and Athena.",
  tags: ["Apache Flink", "Apache Iceberg", "Redpanda", "Airflow", "Trino", "Athena", "Terraform", "Grafana"],
  repo: "https://github.com/farias-thiago/mobility-streaming-lakehouse",
  report: "/reports/mobility-stream-reliability.html",
  proof: [
    { value: "0", label: "events lost or duplicated through two TaskManager kills and a savepoint mid-stream" },
    { value: "1.9×", label: "the best baseline's anomaly F1 on the October holdout: 58.6% against 30.3%" },
    { value: "20k/s", label: "sustained, with p95 freshness of 28 s from Kafka to queryable in Iceberg" },
    { value: "9 of 9", label: "checks equal in Athena and Trino over the same files on S3" },
  ],
  hero: {
    kicker: "October holdout · 300 injected anomalies",
    big: "1.9×",
    title: "The best baseline's anomaly F1.",
    label: "Seasonal z-score vs. static band · F1, higher is better",
    bars: [
      { label: "Rolling z-score, 24 h", value: 23.0, display: "23.0%" },
      { label: "Static band per zone", value: 30.3, display: "30.3%" },
      { label: "Seasonal z-score", value: 58.6, display: "58.6%", ours: true },
    ],
    foot: "Thresholds tuned on September only; October is the holdout.",
  },
  archTitle: "From a replayed stream to two query engines",
  aiTitle: "Anomaly detection inside the stream, measured against something simpler",
  findingsTitle: "Four things the tests caught, and the fix for each",
  start: "score",
  shots: [
    { light: "/img/mobility-anomalies-light.png", dark: "/img/mobility-anomalies-dark.png", label: "Anomalies", page: "anomalies" },
    { light: "/img/mobility-correctness-light.png", dark: "/img/mobility-correctness-dark.png", label: "Correctness", page: "correctness" },
    { light: "/img/mobility-performance-light.png", dark: "/img/mobility-performance-dark.png", label: "Performance", page: "performance" },
    { light: "/img/mobility-guide-light.png", dark: "/img/mobility-guide-dark.png", label: "Information and rules", page: "guide" },
  ],
  columns: ["Replay", "Redpanda", "Flink", "Iceberg · Postgres", "Airflow", "Serve"],
  nodes: [
    { id: "tlc", label: "NYC TLC trips", sub: "Sep + Oct 2026", x: 0, y: 0, kind: "source",
      what: "Real yellow taxi trips, the first three days of two months: 777,248 trips, two events each.",
      why: "Real demand patterns, so the anomaly detector meets real noise." },
    { id: "inject", label: "Fault injection", sub: "with ground truth", x: 0, y: 1, kind: "source",
      what: "Duplicates, late events, contract violations and 300 demand anomalies, seeded and labelled.",
      why: "Every check downstream compares against this list, which the pipeline never reads." },
    { id: "topic", label: "trip-events", sub: "Avro · registry", x: 1, y: 0, kind: "store",
      what: "The event topic, with the contract's Avro schema in the Schema Registry (backward compatible).",
      why: "A schema change that breaks consumers is refused before it reaches the stream." },
    { id: "dlq", label: "Dead-letter topic", sub: "contract breaks", x: 1, y: 1, kind: "store",
      what: "Events that break a contract rule, written exactly once.",
      why: "Bad events are kept and counted, never silently dropped.",
      proof: "1,185 + 382 events, exactly the injected violations." },
    { id: "windows", label: "zone-windows", sub: "1 h / 15 min", x: 1, y: 2, kind: "store",
      what: "Pickups per zone in 1-hour windows sliding every 15 minutes, with the zone's previous 24 hours.",
      why: "Decouples scoring from ingestion: a model change restarts only the scoring job." },
    { id: "ingest", label: "Ingest job", sub: "exactly once", x: 2, y: 0, kind: "compute",
      what: "Validates the contract, deduplicates on event_id and decides lateness from checkpointed state.",
      why: "Kafka offsets and Iceberg commits share one checkpoint, so a crash never loses or repeats an event.",
      proof: "Bronze 1,565,104 = expected, through two crashes and a savepoint." },
    { id: "score", label: "Scoring job", sub: "seasonal z-score", x: 2, y: 2, kind: "ai",
      what: "Scores every zone window against the baseline in force and publishes spikes and drops.",
      why: "Anomalies are flagged as the data arrives, not in tomorrow's batch.",
      proof: "The same code in Python gives exactly the stream's alerts: 0 mismatches." },
    { id: "lake", label: "Bronze · Silver", sub: "Iceberg v2", x: 3, y: 0, kind: "store",
      what: "Every valid event once, and 5-minute zone windows written as upserts so late events correct them.",
      why: "One table format locally (REST catalog) and on AWS (Glue), with the same job SQL.",
      proof: "0 of 173,608 silver windows differ from the ground truth." },
    { id: "gold", label: "Gold + alerts", sub: "scored windows", x: 3, y: 2, kind: "store",
      what: "Every scored window with its expected value and z-score; alerts also go to a Kafka topic.",
      why: "The evaluation reads the same windows the stream scored." },
    { id: "airflow", label: "Airflow", sub: "reconcile · DQ · backfill", x: 4, y: 0, kind: "compute",
      what: "Five DAGs: reconciliation, contract-driven data quality, Iceberg maintenance, backfill and the retrain.",
      why: "The stream proves itself every hour, and a bad day can be rebuilt from bronze.",
      proof: "A corrupted day was caught (5,288 windows) and rebuilt to 0 differences." },
    { id: "retrain", label: "Baseline", sub: "Postgres · monthly", x: 3, y: 1, kind: "ai",
      what: "Median and spread per zone, day and 15-minute slot from the 13 weeks before each month.",
      why: "Demand shifts with the season; a summer baseline scored 12% precision in October.",
      proof: "The retrain rebuilt October's baseline identical to the one in use." },
    { id: "query", label: "Trino · Athena", sub: "S3 + Glue", x: 5, y: 1, kind: "serve",
      what: "Two engines over the same Iceberg files, and the Stream Reliability report.",
      why: "An independent engine is the strongest check that the files are right.",
      proof: "Athena and Trino agree on all 9 checks." },
    { id: "grafana", label: "Grafana", sub: "dashboards as code", x: 5, y: 2, kind: "serve",
      what: "Throughput, backlog, checkpoints, restarts and the anomaly alerts, provisioned from code.",
      why: "The live view while the report is the proven snapshot." },
  ],
  edges: [
    { from: "tlc", to: "topic" },
    { from: "inject", to: "topic", t: 12 },
    { from: "topic", to: "ingest" },
    { from: "ingest", to: "dlq", k: "back", g: -6, s: 14 },
    { from: "ingest", to: "windows", k: "back", g: 6, s: 28, t: -14 },
    { from: "ingest", to: "lake" },
    { from: "windows", to: "score", s: 12, t: 12 },
    { from: "retrain", to: "score", dashed: true, k: "back", t: -14 },
    { from: "score", to: "gold", s: 12, t: 12 },
    { from: "lake", to: "airflow" },
    { from: "airflow", to: "retrain", k: "back", g: -12, s: 16 },
    { from: "lake", to: "query", g: 8, s: 14, t: -10 },
    { from: "gold", to: "query", g: 8, t: 10 },
    { from: "gold", to: "grafana", s: 12, t: 12 },
  ],
  steps: [
    { name: "Replay", text: "Real trips become a stream with known faults and a ground truth the pipeline never reads.", proof: "1,582,338 messages sent" },
    { name: "Contract", text: "Avro schema in the registry; rule-breaking events go to a dead-letter topic.", proof: "Dead letters = injected" },
    { name: "Exactly once", text: "Two TaskManager kills and a savepoint mid-stream, every event once.", proof: "Bronze 1,565,104 = expected" },
    { name: "Late data", text: "Late events correct their window; more than an hour late, they are counted apart.", proof: "9,391 = the injected ids" },
    { name: "Reconcile", text: "Every hour a batch recompute from bronze must equal what the stream wrote.", proof: "0 windows differ" },
    { name: "Run on AWS", text: "Terraform for S3, Glue, Athena and a budget; the same jobs write there.", proof: "Athena = Trino, 9 of 9" },
  ],
  ai: [
    { title: "A seasonal detector that scores inside the stream", node: "score",
      decides: "Whether each 1-hour zone window is a spike, a drop or normal, as the windows close.",
      guard: "Thresholds tuned on September only, reported on October; parity with the Python evaluation; a CI gate that fails if F1 drops or the detector stops beating both baselines.",
      metric: "F1 on the October holdout (300 injected anomalies)",
      bars: [
        { label: "Seasonal z-score (stream)", value: 58.6, display: "58.6%", ours: true },
        { label: "Static band per zone", value: 30.3, display: "30.3%" },
        { label: "Rolling z-score, 24 h", value: 23.0, display: "23.0%" },
      ],
      note: "Precision is a lower bound: real oddities in the data count as false because they were not injected." },
    { title: "Every large anomaly caught", node: "score",
      decides: "Which anomalies get an alert, and how fast: a median of 45 minutes into the anomaly.",
      guard: "Recall is measured by size and by kind against the injected list, so a weak spot cannot hide in an average.",
      metric: "Recall on anomalies of +100% or more of the zone-hour (October)",
      bars: [
        { label: "Seasonal z-score (stream)", value: 100, display: "100%", ours: true },
        { label: "Static band per zone", value: 72, display: "72%" },
        { label: "Rolling z-score, 24 h", value: 62, display: "62%" },
      ],
      note: "Drops are the hard case: the detector catches a third of them, the baselines none." },
  ],
  findings: [
    { title: "Watermarks are not checkpointed", before: "3,853", after: "0",
      cap: "too-late events that slipped into silver after a restore",
      found: "After each restore, 3,853 too-late events slipped into silver.",
      proved: "Lateness used the watermark, which Flink rebuilds from zero after a crash: replayed events met an empty one.",
      fixed: "Lateness uses a running maximum kept in checkpointed state; the chaos test now passes with 0 cells off." },
    { title: "A planner that never finished", before: "Hung", after: "9–15 s",
      cap: "to plan both jobs, 10 times out of 10",
      found: "Submitting the job hung for hours, sometimes.",
      proved: "A thread dump showed Flink's planner simplifying the scoring expressions, over and over.",
      fixed: "Scoring became its own job: both plan in 9–15 s, 10 times out of 10, and a model change no longer restarts ingestion." },
    { title: "A summer baseline in October", before: "12%", after: "59.7%",
      cap: "precision on the October holdout, once each month has its own baseline",
      found: "The first detector scored 12% precision on October.",
      proved: "October demand ran 22% above the June–August baseline: 156 of 178 alerts were false.",
      fixed: "A baseline per month from the 13 weeks before it, times the zone's recent level; a regression test keeps it fixed." },
    { title: "A ground truth that asked the impossible", before: "19", after: "0",
      cap: "events labelled late that no job could ever flag",
      found: "19 events labelled late were never flagged.",
      proved: "All sat at the end of a replay block, where no later event arrives to show they are late.",
      fixed: "The injector keeps late events where traffic follows them; a test fails on the old version." },
  ],
};

/** The section links in the nav on a case study page. */
export const CASE_SECTIONS = [
  ["architecture", "Architecture"],
  ["pipeline", "Pipeline"],
  ["ai", "AI"],
  ["findings", "Findings"],
  ["report", "Report"],
] as const;

export const CASES = [RETAIL, FRAUD, MOBILITY];
