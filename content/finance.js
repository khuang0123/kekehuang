/*
 * Facet 02: Finance & Risk
 * Source: FINANCE_RISK_FULL.docx (phone number and GitHub left off on purpose)
 *
 * Page order: the facet's top line + intro, experience (with cases), projects,
 * toolkit, then education with relevant coursework.
 * Text wrapped in *asterisks* is rendered in the accent italic.
 */
window.SiteContent = window.SiteContent || {};
window.SiteContent.finance = {
  pageTitle: "Finance & Risk",
  // The headline is this facet's line under the lens ("Found the guardrail for growth."), from assets/js/facets.js
  summary:
    "Growth only lasts if someone measures the risk underneath it. At J.P. Morgan I valued companies heading into a " +
    "sale and an IPO. At Brattle I spent three years quantifying what went wrong: fraud in stock returns, $500M+ in " +
    "servicer losses across 10M loans, an $80M pipeline overcharge. Now, in UChicago's M.S. in Applied Data Science, " +
    "I'm bringing the same rigor to credit risk and market surveillance.",

  experience: [
    {
      company: "The Brattle Group",
      descriptor: "The Brattle Group is an economic consulting firm whose experts bring economic, financial and regulatory analysis to litigation, regulatory proceedings and policy questions for corporations, law firms and governments.",
      location: "San Francisco, CA",
      roles: [
        { title: "Senior Research Analyst", dates: "Jul 2025 – Jul 2026" },
        { title: "Research Analyst", dates: "Jul 2023 – Jul 2025" }
      ],
      focus: ["Securities fraud", "Loss quantification", "Event studies", "Matching", "Ratemaking"],
      bullets: [], // Brattle is shown through its projects only
      projects: [
        {
          title: "Securities Fraud Impact on Stock Returns",
          tools: "Stata · Excel",
          bullets: [
            "Detected significant abnormal returns on 90% of fraud days (5% level) by predicting counterfactual returns with event studies and t-testing residuals, using market-cap-weighted indices built from 1M price records",
            "Validated counterfactual models via R-squared (0.10–0.46) and RMSE across index combinations, and tested for a structural break between pre- and post-fraud returns with an F-test on period interactions"
          ]
        },
        {
          title: "Mortgage Servicer Imprudence and Liquidation Losses",
          tools: "SQL · R",
          bullets: [
            "Quantified losses from alleged servicer imprudence across 10M delinquent loans, using exact and caliper matching in SQL and R to pair ~70% of at-issue loans with comparable benchmark-servicer loans",
            "Bias-corrected each matched pair via regression on residual feature gaps, finding at-issue loans liquidated at a ~25% higher rate in all 20 loan segments, totaling $500M+ in attributable losses"
          ]
        },
        {
          title: "Overcharge Detection in Pipeline Ratemaking",
          tools: "SQL · R",
          bullets: [
            "Consolidated 10+ relational tables (60M expense records) into a single database in SQL (CTEs, joins, CASE WHEN), reconciling inconsistent cost-category labels into a redesigned categorization scheme",
            "Flagged a 6x surge in 5-year average maintenance cost through trend analysis in R (dplyr, ggplot2), then excluded non-recurring costs from ratemaking to uncover a 25% ($80M) overcharge"
          ]
        },
        {
          title: "Promotional Tweeting Impact on Crypto Trading",
          tools: "Python · NLP · LLMs",
          bullets: [
            "Classified sentiment and themes across 30M+ social media posts using transformers (RoBERTa, FinBERT) and an LLM (gpt-oss), mapping promotional tweet categories to sentiment outcomes to sharpen attribution",
            "Measured within- and next-hour effects of promotional tweeting on crypto returns across 40M API-pulled records via OLS with HAC standard errors; effects held at 1%/5% levels under alternative assumptions"
          ]
        }
      ]
    },
    {
      company: "J.P. Morgan",
      descriptor: "J.P. Morgan is the global investment bank of JPMorgan Chase, advising companies on mergers, acquisitions and raising capital. I was on its Technology, Media & Telecom (TMT) and Healthcare team.",
      location: "Shanghai, China",
      roles: [{ title: "Investment Banking Summer Analyst", dates: "Jun 2022 – Aug 2022" }],
      focus: ["Valuation", "DCF", "Comparable companies", "IPO due diligence"],
      bullets: [
        "Performed valuation for a ~$200M sale of a wearable tech company through DCF and comparable company analysis in Excel",
        "Supported a ~$400M IPO of a pharmaceutical company, conducting due diligence on key financial and operating metrics",
        "Researched the non-opioid painkiller market and presented it to the full China Healthcare team, mapping the innovation landscape, investment activity, and case studies based on broker reports",
        "Co-authored an industry report on mainland China’s robotics market from public market data and deal databases, sizing the market by product category, estimating its CAGR, and profiling major players and deal activity"
      ]
    }
  ],

  projectsLabel: "Academic projects",
  projectsTitle: "Risk, *in the classroom*",
  projects: [
    {
      title: "Verizon Device Financing Risk Review EDA",
      dates: "Sep 2026 – Dec 2026",
      tools: ["Python", "pandas"],
      bullets: [
        "Traced a 4-point default rise (6.7% to 10.7%) to an external shock by pinpointing two policy breaks across 300K applications and comparing defaults within risk-score quintiles with cohort analysis",
        "Identified headroom to expand approvals with a ~42% break-even default probability, nearly 3x the riskiest funded quintile's ~15% default rate, by deriving break-even from plan-level profit and flagging 34,940 unlabeled denials as selection bias"
      ]
    },
    {
      title: "NFL Prediction Market Intelligence Platform",
      context: "Team of 4",
      dates: "Sep 2026 – Dec 2026",
      tools: ["Python", "SQL", "AWS", "Streamlit"],
      link: "https://github.com/khuang0123/nfl-prediction-market",
      bullets: [
        "Profiled 306K trades from 20,740 wallets ($210M notional) for automation signals, finding 11% of repeat trades fell in the same second and one likely bot placed 5.4% of trades; set cohort rules with sensitivity checks",
        "Modeled wallet co-participation in a Neo4j graph to flag wallets repeatedly trading the same markets, surfaced in a six-view Streamlit dashboard on AWS ECS Fargate tracking market accuracy and likely bots"
      ]
    }
  ],

  skills: [
    { group: "Programming", items: ["SQL (CTEs, Window Functions)", "Python (pandas, scikit-learn, statsmodels)", "R (dplyr, ggplot2)", "Stata"] },
    { group: "Statistics & ML", items: ["Exact/Caliper Matching", "Event Studies", "Diff-in-Diff", "OLS (HAC SEs)", "t-/F-Tests", "A/B Testing"] },
    { group: "AI & NLP", items: ["LLMs (gpt-oss)", "Transformers (RoBERTa, FinBERT)", "Claude Code"] },
    { group: "Cloud & Tools", items: ["AWS (S3, RDS, ECS)", "BigQuery", "Azure (Blob, VM)", "Streamlit", "Docker", "MySQL", "Neo4j", "Tableau", "Excel"] }
  ],

  education: [
    {
      school: "The University of Chicago",
      logo: "assets/img/logos/uchicago.webp",
      degree: "M.S. Applied Data Science",
      location: "Chicago, IL",
      dates: "Sep 2026 – Dec 2027 (Expected)",
      courses: ["Machine Learning", "Statistical Models", "Time-Series Analysis & Forecasting", "Cloud-Native Data Engineering"]
    },
    {
      school: "Vanderbilt University",
      logo: "assets/img/logos/vanderbilt.webp",
      degree: "B.A. Economics",
      location: "Nashville, TN",
      dates: "Aug 2019 – May 2023",
      courses: ["Applied Econometrics", "Economics of Risk", "Financial Management", "Linear Algebra", "Corporate Strategy"]
    }
  ],

  cta: {
    title: "Need someone to *measure the risk?*",
    text: "I'm exploring finance and risk roles. Let's talk."
  },

  resume: null
};
