/*
 * Site-wide registry: who you are + the facets of the kaleidoscope.
 * To take a placeholder facet live, fill in its file in /content and
 * flip its `status` here from "soon" to "live".
 * `lens` sets which quarter of the landing-page lens the facet sits in.
 */
window.PROFILE = {
  name: "Keke Huang",
  email: "ikhuang6@outlook.com",
  linkedin: "https://www.linkedin.com/in/kekehuang",
  linkedinLabel: "linkedin.com/in/kekehuang",
  tagline: "One career, seen through many facets.",
  // My story on the landing page: one passage per scroll, four scrolls
  // (index.html has one scroll stop per passage).
  // Each passage is a list of paragraphs ("\n" starts a new line); long ones are
  // set smaller so they fit inside the circle of light.
  story: [
    [
      "Hi!\nThis is Keke (“KEE-kee”). Thanks for picking up my kaleidoscope to see my world.",
      "In both my professional and personal life, I sense and craft the world through empty spaces."
    ],
    [
      "I have been in love with origami and poetry writing since I was 12. The very sight of empty paper always excites me: it holds a void yet screams possibilities. So I never plan a draft; instead, I let my hand touch and shape the paper, word by word, fold by fold, until a form emerges."
    ],
    [
      "Every fold or word swayed between staying with and breaking off from the pattern or semantics. Those that stayed were reassuring, and the ones that strayed were enlightening—it always felt like turning a kaleidoscope."
    ],
    [
      "Now, turn this kaleidoscope to explore my career journey so far.",
      "See how I’ve been traversing empty spaces to design my own patterns."
    ]
  ],

  // Not shown on the landing page at the moment; kept here for later use.
  companies: ["QYRO", "The Brattle Group", "J.P. Morgan", "Deloitte Digital"],
  schools: ["The University of Chicago", "Vanderbilt University"]
};

// The timeline strip at the top of every sector page, left to right.
// `match` is the company or school name exactly as written in content/<facet>.js:
// a stop is highlighted on the pages that list it (a page can also set `journey: [names]`).
window.JOURNEY = [
  { label: "Vanderbilt", years: "2019 – 2023", match: "Vanderbilt University" },
  { label: "Deloitte Digital", years: "2020 – 2021", match: "Deloitte Digital" },
  { label: "J.P. Morgan", years: "2022", match: "J.P. Morgan" },
  { label: "Brattle", years: "2023 – 2026", match: "The Brattle Group" },
  { label: "QYRO", years: "2026", match: "QYRO" },
  { label: "UChicago", years: "2026 – 2027", match: "The University of Chicago" },
  { label: "Polsky Center", years: "2027", match: "UChicago Polsky Center for Entrepreneurship and Innovation" }
];

// Listed in the order the header tabs show them; each facet's place in the
// kaleidoscope is set by its own `lens`, not by this order.
window.FACETS = [
  {
    id: "consulting",
    lens: "bl", // position in the lens: tl, tr, bl, br
    label: "Strategy & Consulting",
    short: "Strategy & Consulting",
    lines: ["Strategy &", "Consulting"], // how the name breaks inside the lens
    note: "Where everything started. My core.", // first line of the caption under the lens
    blurb: "Strategy, economics, client impact", // second line: areas involved
    color: "#7684a2",
    sig: "#5d74b8", // signature colour on the white facet page: handwriting and the current tab
    ink: "#bfc8de", // the name on the lens: light slate inside...
    outline: "#28304a", // ...dark navy outline
    status: "soon"
  },
  {
    id: "finance",
    lens: "br", // position in the lens: tl, tr, bl, br
    label: "Finance & Risk",
    short: "Finance & Risk",
    lines: ["Finance &", "Risk"], // how the name breaks inside the lens
    note: "Found the guardrail for growth.", // first line of the caption under the lens
    blurb: "Markets, valuation, deal research", // second line: areas involved
    color: "#36230c",
    sig: "#84563c", // signature colour on the white facet page: handwriting and the current tab (milk chocolate)
    ink: "#c08a4a", // the name on the lens: warm caramel inside...
    outline: "#36230c", // ...espresso outline
    status: "live"
  },
  {
    id: "data",
    lens: "tl", // position in the lens: tl, tr, bl, br
    label: "Analytics & Data Science",
    short: "Analytics & Data Science",
    lines: ["Analytics &", "Data Science"], // how the name breaks inside the lens
    note: "An unexpected turn, then a deep dive I couldn’t resist.", // first line of the caption under the lens
    blurb: "Models, LLM workflows, analytics", // second line: areas involved
    color: "#fdf5d0",
    sig: "#c4920f", // signature colour on the white facet page: handwriting and the current tab
    outline: "#8f6c12", // outline of the name on the lens: deep honey
    lip: "#ecc541", // the name on the lens, in lipstick: a deeper butter (sig reads brown there)
    status: "live"
  },
  {
    id: "marketing",
    lens: "tr", // position in the lens: tl, tr, bl, br
    label: "Product MKT & Growth",
    short: "Product MKT & Growth",
    lines: ["Product MKT", "& Growth"], // how the name breaks inside the lens
    tiny: "Marketing",
    note: "A hidden path that kept whispering.", // first line of the caption under the lens
    blurb: "Positioning, launches, campaign ROI", // second line: areas involved
    color: "#5e2f2d",
    sig: "#c25a5e", // signature colour on the white facet page: handwriting and the current tab
    ink: "#d0898a", // the name on the lens: dusty rose inside...
    outline: "#5e2f2d", // ...maroon outline
    status: "live"
  }
];

window.ATELIER = {
  id: "fashion",
  label: "Fashion Design",
  color: "#ffffff"
};
