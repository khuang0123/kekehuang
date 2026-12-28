/*
 * Facet 04: Analytics & Data Science
 * Source: DS_FULL.pdf (phone number and GitHub left off on purpose)
 *
 * Page order: the facet's top line + intro, experience (with cases), projects,
 * toolkit, then education with relevant coursework.
 * Text wrapped in *asterisks* is rendered in the accent italic.
 */
window.SiteContent = window.SiteContent || {};
window.SiteContent.data = {
  pageTitle: "Analytics & Data Science",
  // The headline is this facet's line under the lens ("An unexpected turn, then a deep dive I couldn’t resist."), from assets/js/facets.js
  summary:
    "At Brattle, the questions were economic, but the answers kept hiding in the data: matching 10M delinquent loans, " +
    "auditing a wildfire's effect on 373K home sales, turning 40M tweets and trades into hourly time series. Along the " +
    "way I built 30+ metrics for hypothesis testing and worked with data engineers to standardize ETL/ELT and " +
    "AI-assisted workflows, cutting 500+ hours from delivery. Now I'm diving all the way in, with an M.S. in Applied " +
    "Data Science at UChicago.",

  experience: [
    {
      company: "The Brattle Group",
      descriptor: "The Brattle Group is an economic consulting firm whose experts bring economic, financial and regulatory analysis to litigation, regulatory proceedings and policy questions for corporations, law firms and governments.",
      location: "San Francisco, CA",
      roles: [
        { title: "Senior Research Analyst", dates: "Jul 2025 – Jul 2026" },
        { title: "Research Analyst", dates: "Jul 2023 – Jul 2025" }
      ],
      focus: ["Causal inference", "Matching", "Diff-in-Diff", "Time series", "NLP", "ETL/ELT"],
      bullets: [], // Brattle is shown through its projects only (the two overview bullets are in the summary)
      projects: [
        {
          title: "Matching Analysis of Loan Servicer Imprudence",
          tools: "SQL · R",
          bullets: [
            "Estimated a mortgage servicer’s causal impact on loan liquidations across 10M delinquent loans, using matching to build a benchmark-servicer counterfactual since loans were not randomly assigned",
            "Partnered with industry experts to select liquidation drivers, then used exact and caliper matching in SQL and R to pair ~70% of at-issue loans with similar benchmark loans",
            "Bias-corrected each loan pair’s treatment effect by using regression to estimate how residual differences in caliper-matched features affected outcomes, then subtracting their influence from the unadjusted effect",
            "Found at-issue loans liquidated at a ~25% higher rate than matched benchmarks, with positive effects in all 20 loan groups, totaling $500M+ in attributable losses on matched loans alone"
          ]
        },
        {
          title: "Difference-in-Differences Robustness Testing for Wildfire Impact on Home Values",
          tools: "Stata",
          bullets: [
            "Audited another team’s difference-in-differences estimate of a 2020 California wildfire’s impact on home values for an insurance coverage claim, where an inflated estimate would overstate damages",
            "Replicated the baseline model on 373K property sales, using out-of-fire homes in an adjacent area to net out market-wide price trends and converting the log-price interaction coefficient into a percent impact",
            "Refined the model incrementally by removing pooled non-CA fire data, keeping residential sales only, adding census-tract, sale-year, and bed/bath controls, and excluding outliers; tracked the effect at each step",
            "Showed the post-fire sale price drop fell from 37.6% to 11% for in-fire homes, indicating the baseline overstated fire damage"
          ]
        },
        {
          title: "Time-Series Analysis of Promotional Tweeting Impact on Crypto Trading",
          tools: "Python · NLP",
          bullets: [
            "Modeled the effect size of crypto-specific promotional tweeting by designing success metrics (e.g., hourly share of bullish social media posts, crypto price returns) and candidate diagnostic metrics (e.g., hourly tweet virality, last-hour price returns)",
            "Collected samples of 40M social media and crypto trading records (50+ fields) via API pull, aggregating tweet- and transaction-level records into hourly series with pandas; engineered features for key metrics and temporal fixed-effects dummies",
            "Estimated the within- and next-hour effects of promotional tweeting on social media sentiment and crypto trading using multiple linear regression with robust (HAC) standard errors; results remained significant at 1%/5% levels under alternative assumptions",
            "Leveraged transformers (RoBERTa, FinBERT) and an LLM (gpt-oss) to classify sentiment and themes in 30M+ social media posts, aiming to improve attribution precision by mapping social media sentiment outcomes to tweet categories"
          ]
        },
        {
          title: "Corporate Misrepresentation Impact on Stock Returns",
          tools: "Stata · Excel",
          bullets: [
            "Measured the impact of misrepresentation on a company’s stock returns by predicting counterfactual returns with event studies and t-testing regression residuals during the fraud period, finding significant abnormal returns on 90% of fraud days (5% level)",
            "Built market-cap-weighted stock indices from 1M stock price records as market controls in prediction models, excluding the at-issue company from indices to avoid confounding bias",
            "Evaluated model fit via R-squared (0.10–0.46) and RMSE across index combinations; tested for a structural break in pre- vs. post-fraud returns using an F-test on joint significance of a period dummy and its interactions with market returns"
          ]
        },
        {
          title: "Oil Pipeline Cost Impact on Pricing",
          tools: "SQL · R · Excel",
          bullets: [
            "Assessed whether pipeline rates reflected true costs via cost trend analysis in R (dplyr, ggplot2), revealing a 6x surge in 5-year average maintenance cost; excluded non-recurring costs from ratemaking, uncovering a 25% ($80M) overcharge",
            "Reconciled inconsistent cost-bucket labels and redesigned categorical codes, consolidating 10+ relational tables (60M records) into a single expense database in SQL (CTEs, joins, CASE WHEN, aggregates); loaded outputs into R for modeling"
          ]
        }
      ]
    },
    {
      company: "Deloitte Digital",
      descriptor: "Deloitte Digital is the creative and technology consultancy of Deloitte that helps brands rethink how they reach customers, from customer experience and marketing to e-commerce and digital products.",
      location: "Shanghai, China",
      roles: [{ title: "Product Marketing Intern", dates: "Dec 2020 – Jan 2021 & May 2021 – Jul 2021" }],
      focus: ["A/B testing", "Success metrics", "Funnel analysis"],
      bullets: [
        "Defined success metrics and hypotheses for A/B tests of a digital health app feature, including sign-up-to-first-data-entry conversion and monthly share of users logging health data",
        "Designed a referral-driven marketing program for a consumer retail company’s e-commerce channel, mapping the viewer-to-buyer-to-member funnel and setting incentives to lift conversion at each stage"
      ]
    }
  ],

  projectsLabel: "Academic projects",
  projectsTitle: "Data, *in the classroom*",
  projects: [
    {
      title: "eCommerce Customer Retention Analysis",
      dates: "Sep 2026 – Dec 2026",
      tools: ["Python"],
      bullets: [
        "Built a reproducible survival-analysis pipeline on 100K+ orders joined from 9 relational tables, validating the team’s data merge and constructing an 89K-customer cohort with right-censoring to model time to repeat purchase",
        "Fit Cox proportional hazards models with seller-clustered standard errors, finding that first-order category predicts return (p = 0.006, Food & pet buyers at 1.7× the rate of Electronics) through nested-model comparison (Log-rank tests, AIC/BIC)"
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
    { group: "Programming", items: ["SQL (Window Functions, Subqueries)", "Python (pandas, NumPy, statsmodels, matplotlib)", "R (dplyr, ggplot2)"] },
    { group: "Data & Modeling", items: ["A/B Testing", "Causal Inference (Matching, DiD, Event Studies)", "ETL/ELT", "Hypothesis Testing", "Regression", "Transformers (FinBERT, RoBERTa)"] },
    { group: "Cloud & Tools", items: ["AWS (S3, RDS, ECS)", "BigQuery", "Azure (Blob, VM)", "Docker", "Tableau", "Streamlit", "Neo4j", "Excel", "Git", "GitHub"] }
  ],

  education: [
    {
      school: "The University of Chicago",
      logo: "assets/img/logos/uchicago.webp",
      degree: "M.S. Applied Data Science",
      location: "Chicago, IL",
      dates: "Sep 2026 – Dec 2027 (Expected)",
      courses: ["Statistical Models", "Cloud-Native Data Engineering", "Machine Learning", "Time-Series Analysis & Forecasting"]
    },
    {
      school: "Vanderbilt University",
      logo: "assets/img/logos/vanderbilt.webp",
      degree: "B.A. Economics, Minors in Business & Japanese",
      location: "Nashville, TN",
      dates: "Aug 2019 – May 2023",
      courses: ["Applied Econometrics", "Linear Algebra", "Financial Management", "Corporate Strategy"]
    }
  ],

  cta: {
    title: "Need someone to *find the signal?*",
    text: "I'm exploring analytics and data science roles. Let's talk."
  },

  resume: null
};
