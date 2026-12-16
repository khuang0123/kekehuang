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
  linkedinLabel: "linkedin.com/in/kekehuang"
};

window.FACETS = [
  {
    id: "marketing",
    lens: "tr", // position in the lens: tl, tr, bl, br
    label: "Product Marketing & Growth",
    short: "Marketing & Growth",
    tiny: "Marketing",
    blurb: "Positioning, launches, campaign ROI",
    color: "#eb94b2",
    status: "live"
  },
  {
    id: "finance",
    lens: "br", // position in the lens: tl, tr, bl, br
    label: "Finance",
    short: "Finance",
    blurb: "Markets, valuation, deal research",
    color: "#69c9ab",
    status: "soon"
  },
  {
    id: "consulting",
    lens: "bl", // position in the lens: tl, tr, bl, br
    label: "Consulting",
    short: "Consulting",
    blurb: "Strategy, economics, client impact",
    color: "#98a4eb",
    status: "soon"
  },
  {
    id: "data",
    lens: "tl", // position in the lens: tl, tr, bl, br
    label: "Data",
    short: "Data",
    blurb: "Models, LLM workflows, analytics",
    color: "#e5bf6c",
    status: "soon"
  }
];

window.ATELIER = {
  id: "fashion",
  label: "Fashion Design",
  color: "#c2a5ee"
};
