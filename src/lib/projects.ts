import { INTL_LOCALE, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/fr";

// Catalogue des projets proposés au don.
//
// L'école de la fondation construit en ce moment sa bibliothèque.
// L'éducation des enfants donne aux filles les mêmes chances qu'aux garçons.
// L'aquaponie est le projet le plus récent.
//
// Les montants marqués « À VALIDER » sont des valeurs de départ.

export type ProjectSlug = "arbres" | "ecole" | "education" | "aquaponie" | "general";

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
  { slug: "education", accent: "earth", presetsCents: [2500, 5000, 10000, 20000] }, // À VALIDER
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
