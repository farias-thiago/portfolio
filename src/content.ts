export const links = {
  email: "hello@thiagofarias.dev",
  linkedin: "https://www.linkedin.com/in/fariasthiago/",
  github: "https://github.com/farias-thiago",
  fraudRepo: "https://github.com/farias-thiago/fraud-ai-lakehouse",
  retailRepo: "https://github.com/farias-thiago/retail-ai-lakehouse",
  mobilityRepo: "https://github.com/farias-thiago/mobility-streaming-lakehouse",
  cv: "/cv/thiago-farias-cv.pdf?v=20261229",
};

type Job = {
  period: string;
  company: string;
  role: string;
  summary: string;
  current?: boolean;
  tags: string[];
};

type Edu = { period: string; title: string; school: string };

const jobsTags = {
  radiance: ["Microsoft Fabric", "Azure Data Factory", "Snowflake", "T-SQL", "PySpark", "Power BI"],
  edenred: ["GCP", "Databricks", "Delta Lake", "Unity Catalog", "dbt"],
  dbc: ["Microsoft Fabric", "Azure Data Factory", "SQL Server", "MongoDB", "Azure DevOps"],
  microsoft: ["Azure Data Factory", "Synapse", "SQL Server", "Power BI"],
  bv: ["Snowflake", "dbt", "AWS", "Python"],
  caixa: ["SQL Server", "Power BI"],
  bb: ["SQL Server"],
};

export const content = {
  en: {
    nav: { home: "Home", work: "Work", experience: "Experience", stack: "Stack", contact: "Contact" },
    themeLight: "Switch to light theme",
    themeDark: "Switch to dark theme",
    hero: {
      eyebrow: "Lead Data Engineer · Vitória, Brazil · Remote",
      hello: "Hi, I'm Thiago.",
      build: "I build",
      words: ["lakehouses.", "data pipelines.", "data platforms.", "AI into pipelines."],
      sub: "10+ years designing cloud data platforms on Microsoft Fabric, Azure, Databricks and Snowflake, from ingestion to the numbers finance relies on.",
      talk: "Get in touch",
      seeWork: "See my work",
      cv: "Download résumé",
    },
    stats: [
      { value: "10+", label: "years working with data" },
      { value: "400M+", label: "records migrated with zero data loss" },
      { value: "<100 ms", label: "real-time fraud detection in production" },
      { value: "40–50%", label: "shorter ETL runtimes on Databricks and Snowflake/dbt" },
    ],
    bio: "I lead the data platform of a US franchisor on Microsoft Fabric and own the daily production chain, from source ingestion to the warehouse, Power BI and finance reporting. I care about numbers people can trust: every load is checked, every failure raises an alert, and nothing goes in front of the business before it matches the source.",
    work: {
      title: "Selected work",
      intro: "Three end-to-end platforms. Built to be measured, not just demonstrated.",
      p1: {
        kicker: "Databricks",
        name: "Fraud AI Lakehouse",
        desc: "A governed Databricks platform that scores 6.3 million transactions and uses auditable LLM decisions to triage fraud.",
        facts: [
          { value: "93.5%", label: "of fraud value flagged on an out-of-time month" },
          { value: "5×", label: "fewer frauds released by LLM triage than a score cut" },
          { value: "99.99%", label: "dispute amounts extracted correctly" },
        ],
        tags: ["Lakeflow", "Unity Catalog", "SCD2", "MLflow", "LightGBM", "ai_query", "Asset Bundles"],
        card: {
          kicker: "Out-of-time evaluation",
          big: "64%",
          result: "Lower expected fraud cost",
          bars: [
            { label: "Full-balance rule", value: 488, display: "488 M" },
            { label: "Champion model", value: 173, display: "173 M", ours: true },
          ],
          foot: "Expected cost · missed fraud + reviews",
        },
        repo: "GitHub",
        live: { label: "Report", href: "/reports/fraud-risk-intelligence.html" },
      },
      p2: {
        kicker: "Microsoft Fabric · Snowflake",
        name: "Retail AI Lakehouse",
        desc: "A Snowflake and Fabric platform that preserves late-arriving history, resolves customer identity and forecasts demand across 32 series.",
        facts: [
          { value: "98.9%", label: "of loyalty sign-ups resolved, with 0 wrong links" },
          { value: "99.4%", label: "review aspect F1, vs 61.9% for Cortex AI_SENTIMENT" },
          { value: "53%", label: "less forecast error 8 weeks ahead than a seasonal naive (12.5% vs 26.8%)" },
        ],
        tags: ["Snowflake Cortex", "dbt", "SCD2", "Fabric Mirroring", "Direct Lake", "Power BI", "LightGBM", "fabric-cicd"],
        card: {
          kicker: "26-week holdout",
          big: "53%",
          result: "Less demand forecast error",
          bars: [
            { label: "Seasonal naive", value: 26.8, display: "26.8%" },
            { label: "LightGBM", value: 12.5, display: "12.5%", ours: true },
          ],
          foot: "WAPE, 8-week horizon · lower is better",
        },
        repo: "GitHub",
        live: { label: "Report", href: "/reports/retail-ai-lakehouse.html" },
      },
      p3: {
        kicker: "Open-source stack · AWS",
        name: "Mobility Streaming Lakehouse",
        desc: "A Flink and Iceberg platform that streams real NYC taxi trips exactly once through crashes, scores zone demand for anomalies inside the stream and runs the same jobs on AWS.",
        facts: [
          { value: "0", label: "events lost or duplicated through two crashes" },
          { value: "1.9×", label: "the best baseline's anomaly F1, scored in the stream (58.6% vs 30.3%)" },
          { value: "20k/s", label: "sustained, with p95 freshness of 28 s" },
        ],
        tags: ["Apache Flink", "Apache Iceberg", "Redpanda", "Airflow", "Trino", "Athena", "Terraform", "Grafana"],
        card: {
          kicker: "October holdout",
          big: "1.9×",
          result: "The best baseline's anomaly F1",
          bars: [
            { label: "Best baseline", value: 30.3, display: "30.3%" },
            { label: "Seasonal z-score", value: 58.6, display: "58.6%", ours: true },
          ],
          foot: "300 injected anomalies · higher is better",
        },
        repo: "GitHub",
        live: { label: "Report", href: "/reports/mobility-stream-reliability.html" },
      },
    },
    exp: {
      title: "Experience & education",
      now: "current",
      jobs: [
        { period: "Jul 2026 → now", company: "Radiance Holdings", role: "Lead Data Engineer", current: true, summary: "Consolidating the data platform of a US franchisor (Sola Salon Studios, Woodhouse Day Spa) on Microsoft Fabric. Migrated ADF to Fabric, retired 5 legacy databases, moving the POS feed to a Snowflake data share with shadow pipelines, and built the data quality and alerting framework.", tags: jobsTags.radiance },
        { period: "May 2025 → Jul 2026", company: "Edenred", role: "Senior Data Engineer", summary: "Led the modernization of a lakehouse on GCP and Databricks: 400M+ records migrated with zero loss, a real-time fraud detection flow under 100 ms, and PII masking with Unity Catalog.", tags: jobsTags.edenred },
        { period: "Mar 2022 → May 2025", company: "DBC Company", role: "Senior Data Engineer", summary: "Built incremental ELT pipelines in Azure Data Factory and Microsoft Fabric, tuned SQL Server and MongoDB workloads, and cut cloud cost by right-sizing and off-peak scheduling.", tags: jobsTags.dbc },
        { period: "Jul 2019 → Mar 2022", company: "Microsoft", role: "Data Engineering Lead", summary: "Led the data engineering workstream of a cloud analytics platform: medallion lakehouse, metadata-driven ADF pipelines, SCD Type 2 star schemas and a data quality framework.", tags: jobsTags.microsoft },
        { period: "Jan 2018 → Jul 2019", company: "Banco BV", role: "Senior Data Engineer", summary: "Designed Snowflake warehousing for banking data marts and built ETL with dbt and Python on AWS.", tags: jobsTags.bv },
        { period: "Feb 2017 → Jan 2018", company: "Caixa Seguradora", role: "Business Intelligence Analyst", summary: "Database compliance audits, data modeling and KPI dashboards.", tags: jobsTags.caixa },
        { period: "Jul 2014 → Feb 2017", company: "Banco do Brasil", role: "Data Analyst", summary: "Automated fund management data processing and delivered management reports.", tags: jobsTags.bb },
      ] as Job[],
      eduTitle: "Education",
      edu: [
        { period: "2024 → 2025", title: "MBA in Data Engineering", school: "FIAP" },
        { period: "2021 → 2023", title: "Executive MBA in Business Intelligence", school: "Faculdade Única de Ipatinga" },
        { period: "2020 → 2021", title: "Postgraduate in Big Data and Data Science", school: "Faculdade Única de Ipatinga" },
        { period: "2006 → 2011", title: "Bachelor of Laws (LL.B.)", school: "Universidade Católica de Brasília" },
      ] as Edu[],
    },
    stack: {
      title: "What I work with",
      groups: [
        { label: "Platforms", items: "Microsoft Fabric, Databricks, Snowflake, Azure, GCP, AWS" },
        { label: "Pipelines", items: "Fabric Data Pipelines, Azure Data Factory, Lakeflow, dbt, Databricks Jobs" },
        { label: "Processing", items: "Python, PySpark, SQL / T-SQL, Pandas" },
        { label: "Modeling", items: "Medallion, star schema, SCD Type 2, Delta Lake, semantic models" },
        { label: "Governance", items: "Unity Catalog, PII masking, RBAC, data quality, monitoring" },
        { label: "AI / ML", items: "MLflow, LightGBM, Snowflake Cortex, ai_query, LLM evaluation" },
        { label: "DevOps", items: "Git, GitHub Actions, Azure DevOps, CI/CD, Asset Bundles, fabric-cicd" },
        { label: "BI", items: "Power BI (DAX, RLS), Tableau" },
      ],
      certsTitle: "Certifications",
      certs: ["Databricks Fundamentals", "Business Intelligence Foundation (BIFPC)", "Scrum Foundation (SFPC)"],
    },
    contact: {
      title: "Let's talk.",
      sub: "Open to Lead / Senior Data Engineering roles, remote.",
      linkedin: "LinkedIn",
      github: "GitHub",
      copy: "Copy",
      copied: "Copied",
    },
    footer: "Built with React, Tailwind and Motion.",
  },
};

export type Content = (typeof content)["en"];
