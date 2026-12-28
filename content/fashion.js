/*
 * Her Triplets: every series is three looks, all folded from one kind of paper.
 *
 * To add a series, put its six images in assets/fashion/ and add an entry
 * below. Images are named <slug>-01.webp (the look on the figure) and
 * <slug>-01-origami.webp (the origami on its own), then -02 and -03.
 * Frame each image first, so the model lines up with every other look:
 *   python3 tools/frame_fashion.py figure  <source> assets/fashion/<slug>-01.webp
 *   python3 tools/frame_fashion.py origami <source> assets/fashion/<slug>-01-origami.webp
 * A note (optional) shows under the title, e.g. "(“Omen” 2023 reimagined)".
 * The statement is optional too: leave it out until there is one.
 * For each look give a short description of both images for screen readers.
 * Series show in the order listed.
 */
window.HER_TRIPLETS = [
  {
    slug: "snow-stains",
    title: "Snow Stains",
    year: "2026",
    medium: "Origami, digital illustration",
    statement:
      "In Mandarin Chinese, blood is often mispronounced as snow. There seems to be a gothic instinct in " +
      "treating the two mediums of life motions as one.",
    looks: [
      {
        figureAlt: "a dress of folded white paper spiralling diagonally around the body, with dark red hair and red strapped boots.",
        origamiAlt: "the folded paper piece on its own: a tall column that turns into a fan of pleats at the middle and tapers to a point."
      },
      {
        figureAlt: "a white origami dress with a high folded collar and a wide, angular skirt flaring to one side, with red ribbon-tied shoes.",
        origamiAlt: "the folded paper piece on its own: a folded collar above broad, crumpled panels that fan out to one side."
      },
      {
        figureAlt: "a white origami shift with fan pleats across the chest and a folded panel at the hip, with red knee-high boots.",
        origamiAlt: "the folded paper piece on its own: fan pleats under two folded points at the top, with a textured band wrapping round the bottom."
      }
    ]
  },
  {
    slug: "earthlings",
    title: "Earthlings",
    year: "2026",
    medium: "Origami, digital illustration",
    statement:
      "They name themselves Earthlings. Highly intelligent species with high genetic resemblance. Coded by " +
      "the same source of life. Hard wired by each other’s presence. Cohabitation and codependency are the " +
      "premise of their evolution. Same defiance towards homogeneity. Even so for pride in their collusive " +
      "illusionary supremacy. Too supreme to be the norm. Too proud to be the alien. And so born their true " +
      "spirit. A natural rebel, an artificial conformist.",
    looks: [
      {
        figureAlt: "a one-shoulder dress of red paper veined with gold, folded into sharp diagonal panels that open at the hip to show the pale reverse, with lime-green hair, cuff and shoes.",
        origamiAlt: "the folded red-and-gold paper on its own: a tall angular piece with a folded strap at the top and pale folds tucked inside near the bottom."
      },
      {
        figureAlt: "a red-and-gold halter mini dress with diamond-shaped openings down the front and folded points jutting out at the hips, with lime-green hair, cuff and shoes.",
        origamiAlt: "the folded paper on its own: a slim column with stacked diamond openings showing the pale reverse, flaring into folded points at the bottom."
      },
      {
        figureAlt: "a red-and-gold column dress with a folded collar at one shoulder and a zigzag strip of the pale reverse running down the front, with lime-green hair, cuff and shoes.",
        origamiAlt: "the folded paper on its own: a tall narrow column with a folded collar at the top and a pale zigzag fold down its length."
      }
    ]
  },
  {
    slug: "blooming",
    title: "Blooming",
    year: "2026",
    medium: "Origami, digital illustration",
    statement:
      "To bloom is to tip toe into revealing and exposing. To feel the cure and lure from reflected lights. " +
      "To be nourished, to be blinded. To wait for an exclamatory harvest, to hope for an elegant goodbye. " +
      "The climax of a finite, a grain of the infinite. A cruel realization. A beautiful actualization.",
    looks: [
      {
        figureAlt: "a long pale-pink paper dress with a boxy bodice and a skirt of fanned diagonal pleats swinging out to one side, with red hair, earrings and strappy shoes.",
        origamiAlt: "the folded pink paper on its own: a V-necked top falling into a wide fan of pleats that sweeps out to one side."
      },
      {
        figureAlt: "a pale-pink one-shoulder dress with a folded collar and fine pleats gathered at the waist, falling to an angular, layered hem, with red hair, earrings and knotted shoes.",
        origamiAlt: "the folded pink paper on its own: a slim column with a folded collar, fine pleats gathering at the waist and pointed folds at the hem."
      },
      {
        figureAlt: "a pale-pink strapless dress with sculpted folds standing out at the bust and a long panel trailing out to one side at the hem, with braided red hair and red strappy shoes.",
        origamiAlt: "the folded pink paper on its own: a tall piece with fanned folds at the top and a folded panel kicking out at the bottom."
      }
    ]
  },
  {
    slug: "persona-maze",
    title: "Persona Maze",
    year: "2025",
    note: "(“Omen” 2023 reimagined)",
    medium: "Origami, digital illustration",
    statement:
      "A series inspired by Dune. Reimagining the “cross-breed” of Bene Gesserit and the Harkonnens.",
    looks: [
      {
        figureAlt: "a long black paper dress with a full, sharply pleated skirt and a cream band wrapping the shoulders and crossing the chest, under a grey halo of looping lines.",
        origamiAlt: "the folded black-and-cream paper on its own: a cream collar crossing over a black bodice that falls into a long, flared column of pleats."
      },
      {
        figureAlt: "a short black paper dress with a wide cream collar folding down one side and an angular black panel jutting out at the hip, with a grey horned headpiece and looped bracelets.",
        origamiAlt: "the folded black-and-cream paper on its own: a cream hooded collar over a slim black column, with a folded black panel stepping out at one side."
      },
      {
        figureAlt: "a long black-and-cream paper robe with a cream front panel folding diagonally across the body and long black pleats below, with a tall grey geometric headdress and hair falling in long loops to the floor.",
        origamiAlt: "the folded black-and-cream paper on its own: a cream wrap folding diagonally over a black robe, with long black pleats to the hem."
      }
    ]
  },
  {
    slug: "samsara",
    title: "Samsara",
    year: "2025",
    medium: "Origami, digital illustration",
    looks: [
      {
        figureAlt: "a short cream-and-white paper dress folded diagonally from one shoulder, with a white lapel at the chest and folded points at the hem, with a beaded rust-red headpiece, cuff and anklets.",
        origamiAlt: "the folded cream-and-white paper on its own: a tall wrapped column with a white lapel near the top and folded points at the bottom."
      },
      {
        figureAlt: "a long cream paper gown with a folded cape at one shoulder, a fan of pleats at the waist and a high split opening onto the white reverse, with a beaded rust-red headpiece, cuffs, thigh band and laced boots.",
        origamiAlt: "the folded cream paper on its own: a folded cape at the top, fanned pleats at the waist and a long column falling to a white hem."
      },
      {
        figureAlt: "a cream paper dress with a folded collar and a white tie at the chest, wrapping into a full, angular drape at one hip, with rust-red beaded headpiece and armbands and dotted lines traced down the body.",
        origamiAlt: "the folded cream paper on its own: a folded collar with a white tie, above a wrapped body that swells into an angular drape at one side."
      }
    ]
  },
  {
    slug: "sinking-in-dawn",
    title: "Sinking in Dawn",
    year: "2025",
    medium: "Origami, digital illustration",
    looks: [
      {
        figureAlt: "a long slate-blue paper dress with a folded collar at the neck and angular panels layered down the body to a pointed, asymmetric hem, with blue slicked-back hair, earrings and strapped shoes.",
        origamiAlt: "the folded blue paper on its own: a slim column with a folded collar, layered panels and a pointed hem."
      },
      {
        figureAlt: "a short slate-blue paper dress with a ruffle of folded triangles down the front and a flared, pleated skirt kicking out to one side, with blue curled hair and ribbon-laced shoes.",
        origamiAlt: "the folded blue paper on its own: stacked triangular folds down the front of a bodice that flares into a fanned, pleated skirt."
      },
      {
        figureAlt: "a long slate-blue paper halter gown with a tall folded neck and a wide panel wrapping diagonally around the body to the floor, with blue patterned hair, earrings and beaded anklets.",
        origamiAlt: "the folded blue paper on its own: a tall column with a high folded neck and a broad panel twisting diagonally down to the hem."
      }
    ]
  },
  {
    slug: "abandoned-lake",
    title: "What Happens to an Abandoned Lake?",
    year: "2025",
    medium: "Origami, digital illustration",
    looks: [
      {
        figureAlt: "a short lilac paper dress folded in one long column from a high collar, gathering into an angular, boxy fold at one hip, with a violet scribbled halo and ribbon-tied shoes.",
        origamiAlt: "the folded lilac paper on its own: a tall narrow column with a folded collar, turning into a boxy fold at the bottom."
      },
      {
        figureAlt: "a long lilac paper dress with a folded panel at one shoulder and fine pleats fanning down to a long, diagonal hem, with violet tied-up hair, drop earrings and looped sandals.",
        origamiAlt: "the folded lilac paper on its own: a column with a folded flap at the top and long pleats fanning out towards the hem."
      },
      {
        figureAlt: "a short one-shoulder lilac paper dress cut by one long diagonal fold, with a pointed flap at the hem, with violet handwritten loops for a headpiece and loops tied around the legs.",
        origamiAlt: "the folded lilac paper on its own: a long column crossed by a diagonal fold, with a folded point at the shoulder and a flap at the bottom."
      }
    ]
  },
  {
    slug: "midas-of-the-forest",
    title: "Midas of the Forest",
    year: "2025",
    medium: "Origami, digital illustration",
    looks: [
      {
        figureAlt: "a moss-green paper midi dress flecked with gold leaf, with a fan of pleats across the neckline, a folded cuff on one arm and pleats gathered at the waist that flare into a wide skirt, with rust swept-up hair, drop earrings and wavy laced sandals.",
        origamiAlt: "the folded green paper on its own: a column with a fanned, pleated top, a small folded tab at one side and gold flecks down the front."
      },
      {
        figureAlt: "a long moss-green paper gown in deep vertical pleats with a panel draping from one shoulder, flecked with gold leaf, with a huge scribbled rust hat, a tied choker and strapped sandals.",
        origamiAlt: "the folded green paper on its own: a column of deep pleats under a folded neckline, with a panel draped off to one side."
      },
      {
        figureAlt: "a short asymmetric moss-green paper dress with a folded collar, an envelope fold at the chest marked with a patch of gold leaf and a hem sweeping out diagonally to one side, with a looped rust headpiece, an armband and lace-up sandals.",
        origamiAlt: "the folded green paper on its own: a column with a folded collar, an envelope fold holding a patch of gold leaf and a long flap sweeping out at the bottom."
      }
    ]
  },
  {
    slug: "petal-shell",
    title: "Petal Shell",
    year: "2024",
    medium: "Origami, digital illustration",
    looks: [
      {
        figureAlt: "a long one-shoulder peach paper dress with a boxy folded panel across the chest and a skirt split into two pointed, overlapping hems, with oxblood swept-up hair, drop earrings and strapped shoes.",
        origamiAlt: "the folded peach paper on its own: a column with a square flap folded over the chest and two long pointed panels crossing at the bottom."
      },
      {
        figureAlt: "a short peach paper dress with a folded collar at one shoulder, an oxblood panel down the bodice and an oxblood flare kicking out at one hip, with oxblood slicked-back hair and lace-up gladiator sandals.",
        origamiAlt: "the folded peach-and-oxblood paper on its own: a tall column with a folded point at the top, an oxblood panel inside and an oxblood triangle flaring out at the side."
      },
      {
        figureAlt: "a peach paper dress with a folded flap at one shoulder and soft pleats draping diagonally across the body to a pointed hem, with oxblood curls and strapped heels.",
        origamiAlt: "the folded peach paper on its own: a column with a folded flap at the top and long pleats falling diagonally to a point."
      }
    ]
  }
];
