/*
 * Her Triplets: every series is three looks, all folded from one kind of paper.
 *
 * To add a series, put its six images in assets/fashion/ and add an entry
 * below. Images are named <slug>-01.webp (the look on the figure) and
 * <slug>-01-origami.webp (the origami on its own), then -02 and -03.
 * For each look give both images' pixel sizes (width, height) and a short
 * description of each for screen readers. Series show in the order listed.
 */
window.HER_TRIPLETS = [
  {
    slug: "snow-stains",
    title: "Snow Stains",
    year: "2026",
    medium: "Origami",
    statement:
      "In Mandarin Chinese, blood is often mispronounced as snow. There seem to be a gothic instinct in " +
      "treating the two motions of life as one.",
    looks: [
      {
        figure: [1094, 1766], origami: [962, 1738],
        figureAlt: "a dress of folded white paper spiralling diagonally around the body, with dark red hair and red strapped boots.",
        origamiAlt: "the folded paper piece on its own: a tall column that turns into a fan of pleats at the middle and tapers to a point."
      },
      {
        figure: [906, 1780], origami: [1180, 1690],
        figureAlt: "a white origami dress with a high folded collar and a wide, angular skirt flaring to one side, with red ribbon-tied shoes.",
        origamiAlt: "the folded paper piece on its own: a folded collar above broad, crumpled panels that fan out to one side."
      },
      {
        figure: [744, 1742], origami: [1060, 1690],
        figureAlt: "a white origami shift with fan pleats across the chest and a folded panel at the hip, with red knee-high boots.",
        origamiAlt: "the folded paper piece on its own: fan pleats under two folded points at the top, with a textured band wrapping round the bottom."
      }
    ]
  },
  {
    slug: "earthlings",
    title: "Earthlings",
    year: "2026",
    medium: "Origami",
    statement:
      "They name themselves Earthlings. Highly intelligent species with high genetic resemblance. Coded by " +
      "the same source of life. Hard wired by each other’s presence. Cohabitation and codependency are the " +
      "premise of their evolution. Same defiance towards homogeneity. Even so for pride in their collusive " +
      "illusionary supremacy. Too supreme to be the norm. Too proud to be the alien. And so born their true " +
      "spirit. A natural rebel, an artificial conformist.",
    looks: [
      {
        figure: [1176, 1772], origami: [810, 1668],
        figureAlt: "a one-shoulder dress of red paper veined with gold, folded into sharp diagonal panels that open at the hip to show the pale reverse, with lime-green hair, cuff and shoes.",
        origamiAlt: "the folded red-and-gold paper on its own: a tall angular piece with a folded strap at the top and pale folds tucked inside near the bottom."
      },
      {
        figure: [768, 1744], origami: [850, 1612],
        figureAlt: "a red-and-gold halter mini dress with diamond-shaped openings down the front and folded points jutting out at the hips, with lime-green hair, cuff and shoes.",
        origamiAlt: "the folded paper on its own: a slim column with stacked diamond openings showing the pale reverse, flaring into folded points at the bottom."
      },
      {
        figure: [792, 1726], origami: [818, 1632],
        figureAlt: "a red-and-gold column dress with a folded collar at one shoulder and a zigzag strip of the pale reverse running down the front, with lime-green hair, cuff and shoes.",
        origamiAlt: "the folded paper on its own: a tall narrow column with a folded collar at the top and a pale zigzag fold down its length."
      }
    ]
  }
];
