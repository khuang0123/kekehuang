/*
 * Site-wide registry: who you are + the facets of the kaleidoscope.
 * To take a placeholder facet live, fill in its file in /content and
 * flip its `status` here from "soon" to "live".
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
    num: "01",
    label: "Product Marketing & Growth",
    short: "Marketing & Growth",
    tiny: "Marketing",
    blurb: "Positioning, launches, campaign ROI",
    color: "#ff4f7b",
    status: "live"
  },
  {
    id: "finance",
    num: "02",
    label: "Finance",
    short: "Finance",
    blurb: "Markets, valuation, deal research",
    color: "#1fb98a",
    status: "soon"
  },
  {
    id: "consulting",
    num: "03",
    label: "Consulting",
    short: "Consulting",
    blurb: "Strategy, economics, client impact",
    color: "#6c7bff",
    status: "soon"
  },
  {
    id: "data",
    num: "04",
    label: "Data",
    short: "Data",
    blurb: "Models, LLM workflows, analytics",
    color: "#ffb020",
    status: "soon"
  }
];

window.ATELIER = {
  id: "fashion",
  label: "Fashion Design",
  color: "#b98cff"
};
