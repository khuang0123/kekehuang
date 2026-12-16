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
  // Not shown on the landing page at the moment; kept here for later use.
  companies: ["QYRO", "The Brattle Group", "J.P. Morgan", "Deloitte Consulting"],
  schools: ["The University of Chicago", "Vanderbilt University"]
};

window.FACETS = [
  {
    id: "marketing",
    lens: "tr", // position in the lens: tl, tr, bl, br
    label: "Growth Marketing",
    short: "Growth Marketing",
    lines: ["Growth", "Marketing"], // how the name breaks inside the lens
    tiny: "Marketing",
    blurb: "Positioning, launches, campaign ROI",
    color: "#5e2f2d",
    status: "live"
  },
  {
    id: "finance",
    lens: "br", // position in the lens: tl, tr, bl, br
    label: "Finance",
    short: "Finance",
    blurb: "Markets, valuation, deal research",
    color: "#36230c",
    status: "soon"
  },
  {
    id: "consulting",
    lens: "bl", // position in the lens: tl, tr, bl, br
    label: "Consulting",
    short: "Consulting",
    blurb: "Strategy, economics, client impact",
    color: "#7684a2",
    status: "soon"
  },
  {
    id: "data",
    lens: "tl", // position in the lens: tl, tr, bl, br
    label: "Analytics & Data Science",
    short: "Analytics & Data Science",
    lines: ["Analytics &", "Data Science"], // how the name breaks inside the lens
    blurb: "Models, LLM workflows, analytics",
    color: "#fdf5d0",
    status: "soon"
  }
];

window.ATELIER = {
  id: "fashion",
  label: "Fashion Design",
  color: "#ffffff"
};
