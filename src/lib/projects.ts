import { INTL_LOCALE, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/fr";

// Catalogue des projets proposés au don.
//
// Arbres, école et enseignants reprennent les catégories de don du site de la
// fondation (Tree Adoption, School Construction & Equipment, Teacher Support).
// L'école construit en ce moment sa bibliothèque. L'aquaponie est un projet récent.
// « Jeunes filles » vient du brief et ne figure pas sur gawahbongafoundation.org.
//
// Les montants marqués « À VALIDER » sont des valeurs de départ.

export type ProjectSlug = "arbres" | "enseignants" | "ecole" | "filles" | "aquaponie" | "general";

export type Project = {
  slug: ProjectSlug;
  /** Couleur d'accent (variable CSS définie dans globals.css). */
  accent: "leaf" | "earth" | "rose" | "lagoon" | "sun";
  /**
   * Don à l'unité (ex. un arbre à 10 €). Si absent, le donateur choisit
   * un montant libre parmi `presetsCents`.
   */
  unit?: {
    priceCents: number;
    presets: number[];
  };
  presetsCents?: number[];
  /** Le donateur peut faire graver un nom ou un mot. */
  engraving?: boolean;
  /** Affiche un badge « Nouveau ». */
  isNew?: boolean;
};

// Les textes (titre, résumé, description) sont dans src/i18n/fr.ts et en.ts.
export const PROJECTS: Project[] = [
  {
    slug: "arbres",
    accent: "leaf",
    unit: {
      priceCents: 1000, // 10 € par arbre (proposé par le porteur du projet)
      presets: [1, 3, 5, 10],
    },
    engraving: true,
  },
  { slug: "ecole", accent: "sun", presetsCents: [2000, 5000, 10000, 25000] }, // bibliothèque en construction, À VALIDER
  { slug: "enseignants", accent: "earth", presetsCents: [2000, 5000, 10000, 25000] }, // À VALIDER
  { slug: "filles", accent: "rose", presetsCents: [2500, 5000, 10000, 20000] }, // À VALIDER
  { slug: "aquaponie", accent: "lagoon", presetsCents: [2000, 5000, 10000, 25000], isNew: true }, // À VALIDER
  { slug: "general", accent: "sun", presetsCents: [2000, 5000, 10000, 25000] },
];

export const MIN_AMOUNT_CENTS = 500;
export const MAX_AMOUNT_CENTS = 1_000_000;
export const MAX_TREES = 500;
export const ENGRAVING_MAX = 30;

export function getProject(slug: string | undefined | null): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function formatEuros(cents: number, locale: Locale = "fr"): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

/** « 3 arbres » / « 3 trees ». */
export function treeLabel(units: Dictionary["units"], quantity: number): string {
  return `${quantity} ${quantity > 1 ? units.tree.other : units.tree.one}`;
}
