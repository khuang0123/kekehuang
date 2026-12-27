/*
 * Facet 01: Product Growth & Marketing
 * Source: Keke_Huang_Resume_mkt.pdf
 *
 * Text wrapped in *asterisks* is rendered in the accent italic.
 */
window.SiteContent = window.SiteContent || {};
window.SiteContent.marketing = {
  pageTitle: "Product Growth & MKT",
  // The headline is this facet's line under the lens ("A hidden path that kept whispering."), from assets/js/facets.js
  summary:
    "This path kept showing up in my work: a customer-journey playbook at Deloitte, a robotics market report at " +
    "J.P. Morgan, social sentiment at Brattle. At QYRO I finally followed it, sizing a new category for investors, " +
    "shaping messaging for a first product launch, and ranking campaigns by ROI. I bring the quantitative rigor of " +
    "three years in economic consulting, and I'm now pursuing an M.S. in Applied Data Science at UChicago.",

  hideStats: true, // the numbers row is kept here but not shown for now
  stats: [
    { value: "30+", label: "page investor-facing industry report on personal humanoid robots" },
    { value: "~30", label: "marketing campaigns ranked by simulated ROI to guide budget reallocation" },
    { value: "30M+", label: "social posts classified for sentiment and themes with a local LLM workflow" },
    { value: "25%", label: "of tracked leads converted into consulting engagements" }
  ],

  pillarsTitle: "What I bring to *growth teams*",
  pillars: [
    {
      title: "Market & customer insight",
      text: "TAM sizing, segmentation, and competitive analysis that tell a team where to play.",
      proof: "QYRO · Brattle · J.P. Morgan"
    },
    {
      title: "Positioning & go-to-market",
      text: "Messaging and value propositions aligned across leadership, product, and engineering.",
      proof: "QYRO · Deloitte"
    },
    {
      title: "Growth analytics",
      text: "Campaign ROI ranking, channel attribution, lead-conversion tracking, and leadership dashboards.",
      proof: "QYRO · Brattle · Deloitte"
    },
    {
      title: "AI-native workflows",
      text: "From a firm-first local LLM pipeline to Claude-assisted decks, I use AI to move faster at scale.",
      proof: "Brattle · QYRO"
    }
  ],

  experience: [
    {
      company: "UChicago Polsky Center for Entrepreneurship and Innovation",
      url: "https://polsky.uchicago.edu/",
      subtitle: "Small Business Growth Program",
      descriptor: "The Polsky Center is the University of Chicago's hub for entrepreneurship and innovation. Its Small Business Growth Program is a 30-week program in which teams of UChicago graduate students consult for small businesses on Chicago’s South and West Sides, helping owners grow from six figures toward $1M+ in revenue and position themselves for capital and larger contracts.",
      location: "Chicago, IL",
      roles: [{
        title: "Business Development Consultant",
        // shows "Starting Jan 2027" until Jan 15, 2027, then "Jan 2027 – Present" (checked in the visitor's browser)
        dates: "Jan 2027 – Present",
        before: { until: "2027-01-15", dates: "Starting Jan 2027" }
      }],
      bullets: [],
      note: "Description coming soon."
    },
    {
      company: "QYRO",
      descriptor: "QYRO is a humanoid robotics startup and a subsidiary of Swancor Advanced Materials.",
      location: "Remote",
      roles: [{ title: "Marketing Insight Intern", dates: "Jul 2026 – Sep 2026" }],
      focus: ["Positioning", "Go-to-market", "Campaign ROI", "Attribution", "Market sizing"],
      bullets: [
        "Designed a 30+ page investor-facing industry report on personal humanoid robots with JazzYear Think Tank, spanning TAM sizing, demand drivers, and competitive analysis, with PrimeBot as a key case study; decks generated and optimized with Claude",
        "Supported the development of positioning, messaging, and value propositions for the first commercial product launch, aligning leadership and product teams and validating claims with engineering",
        "Ranked ~30 marketing campaigns by simulated ROI, recommending a budget reallocation plan prioritizing partnership on product-market fit and customer acquisition performance",
        "Proposed sales page features to capture insights on marketing channel attribution, acquisition pain points and customer needs"
      ]
    },
    {
      company: "The Brattle Group",
      descriptor: "The Brattle Group is an economic consulting firm whose experts bring economic, financial and regulatory analysis to litigation, regulatory proceedings and policy questions for corporations, law firms and governments.",
      location: "San Francisco, CA",
      roles: [
        { title: "Senior Research Analyst", dates: "Jul 2025 – Jul 2026" },
        { title: "Research Analyst", dates: "Jul 2023 – Jul 2025" }
      ],
      focus: ["Segmentation", "Pricing", "Social sentiment", "LLM workflows", "Lead tracking"],
      bullets: [
        "Conducted industry research and quantitative analysis across 20 consulting engagements, translating technical results as recommendations for clients and firm leadership; managed lead tracking with 25% of tracked leads converting to engagements",
        "Segmented the U.S. grocery retail market into retailer categories to assess grocer differentiation and presented comparison matrix to team, supporting industry experts in the review of the Kroger and Albertsons merger",
        "Evaluated an oil pipeline company’s pricing changes per downstream customer requests, analyzing pipeline cost and revenue trends, accounting for drivers in product volumes demand; designed pricing negotiation model for clients",
        "Measured how promotional tweets and social sentiment drove crypto trading demand per investor requests, separating direct effects from those through sentiment and ruling out market-wide trends; results supported investors’ manipulation claims",
        "Deployed the firm’s first local LLM workflow, using AI models to classify sentiment and themes in 30M+ social media posts; saved hundreds of review hours and 2 weeks of delivery"
      ]
    },
    {
      company: "J.P. Morgan",
      descriptor: "J.P. Morgan is the global investment bank of JPMorgan Chase, advising companies on mergers, acquisitions and raising capital.",
      location: "Shanghai, China",
      roles: [{ title: "Investment Banking Summer Analyst (TMT & Healthcare)", dates: "Jun 2022 – Aug 2022" }],
      focus: ["Market research", "Competitive landscape", "Client marketing"],
      bullets: [
        "Co-authored an industry report on mainland China’s robotics market from public market data and deal databases, sizing the market share by product category and profiling major players, CAGR, and deal activity",
        "Researched and pitched the nonopioid painkiller market and presented to the full China Healthcare team, mapping the innovation landscape, investment activity, and case studies based on broker reports",
        "Created client marketing materials for a ~$200M wearable tech sale, backed by comparable company analysis"
      ]
    },
    {
      company: "Deloitte Digital",
      descriptor: "Deloitte Digital is the creative and technology consultancy of Deloitte that helps brands rethink how they reach customers, from customer experience and marketing to e-commerce and digital products.",
      location: "Shanghai, China",
      roles: [{ title: "Product Marketing Intern", dates: "Dec 2020 – Jan 2021 & May 2021 – Jul 2021" }],
      focus: ["Customer journey", "Sales enablement", "Customer insights", "Dashboards"],
      bullets: [
        "Produced a 30-page e-commerce user journey playbook from research on digital marketing trends, consumer behavior, and product case studies, adopted as sales enablement content for a consumer retailer’s global marketing transformation strategy",
        "Designed a weighted scoring model for a client’s market expansion, analyzing opportunities and risks of 8 city options",
        "Synthesized customer insights from client interviews and public data to identify business opportunities for Fortune 500 clients",
        "Delivered a Tableau dashboard tracking key-client revenue (2018–20) for leadership; template reused in later years"
      ]
    }
  ],

  education: [
    {
      school: "The University of Chicago",
      logo: "assets/img/logos/uchicago.webp",
      degree: "M.S. Applied Data Science",
      location: "Chicago, IL",
      dates: "Sep 2026 – Dec 2027 (Expected)",
      courses: ["Algorithmic Marketing (upcoming)", "Statistical Models", "Time-Series Forecasting (upcoming)"]
    },
    {
      school: "Vanderbilt University",
      logo: "assets/img/logos/vanderbilt.webp",
      degree: "B.A. Economics, Minors in Business & Japanese",
      location: "Nashville, TN",
      dates: "Aug 2019 – May 2023",
      courses: ["Applied Econometrics", "Corporate Strategy", "Financial Management", "Managing Operations", "Negotiation"]
    }
  ],

  skills: [
    {
      group: "Business & Data Tools",
      items: ["Bloomberg Terminal", "Capital IQ", "FactSet", "Excel", "PowerPoint", "SharePoint", "Tableau", "SQL", "Python"]
    },
    {
      group: "AI Tools",
      items: ["Claude Code", "GitHub Copilot", "LLMs", "Transformers (FinBERT, RoBERTa)"]
    },
    {
      group: "Languages",
      items: ["English", "Mandarin", "Cantonese (conversational)"]
    }
  ],

  cta: {
    title: "Building something people should *hear about?*",
    text: "I'm exploring product marketing and growth roles. Let's talk."
  },

  // Optional: drop a PDF in /assets/resumes/ and point to it, e.g. "../assets/resumes/keke-huang-marketing.pdf"
  resume: null
};
