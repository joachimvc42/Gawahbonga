// Catalogue des projets proposés au don.
//
// Les trois premiers reprennent les catégories de don du site de la fondation
// (Tree Adoption, Teacher Support, School Construction & Equipment).
// « Jeunes filles » et « Aquaponie » viennent du brief : ils ne figurent pas
// encore sur gawahbongafoundation.org, à confirmer avec la fondation.
//
// Les montants marqués « À VALIDER » sont des valeurs de départ.
// Le champ `impact` reste vide tant que la fondation n'a pas donné
// le chiffre exact (par exemple ce que couvre 50 € pour un enseignant).

export type ProjectSlug = "arbres" | "enseignants" | "ecole" | "filles" | "aquaponie" | "general";

export type Project = {
  slug: ProjectSlug;
  title: string;
  short: string;
  description: string;
  /** Couleur d'accent (variable CSS définie dans globals.css). */
  accent: "leaf" | "earth" | "rose" | "lagoon" | "sun";
  /**
   * Don à l'unité (ex. un arbre à 10 €). Si absent, le donateur choisit
   * un montant libre parmi `presetsCents`.
   */
  unit?: {
    priceCents: number;
    singular: string;
    plural: string;
    presets: number[];
  };
  presetsCents?: number[];
  /** Le donateur peut faire graver un nom ou un mot. */
  engraving?: boolean;
  /** Phrase concrète d'impact, à fournir par la fondation. */
  impact?: string;
};

export const PROJECTS: Project[] = [
  {
    slug: "arbres",
    title: "Adopter un arbre",
    short: "10\u00a0€ pour un arbre sur le mont Bonga, avec le nom ou le mot de votre choix gravé dessus.",
    description:
      "Depuis 2021, les familles du village plantent des arbres indigènes en agroforesterie sur le mont Bonga : plus de 75\u00a0000 arbres et 96\u00a0hectares restaurés. Chaque don de 10\u00a0€ finance un arbre. Vous pouvez y faire graver un prénom, un nom ou un mot, qui apparaîtra aussi dans la forêt des donateurs sur ce site.",
    accent: "leaf",
    unit: {
      priceCents: 1000, // 10 € par arbre (proposé par le porteur du projet)
      singular: "arbre",
      plural: "arbres",
      presets: [1, 3, 5, 10],
    },
    engraving: true,
  },
  {
    slug: "enseignants",
    title: "Soutenir un enseignant",
    short: "Pour les enseignants locaux qui font cours aux enfants des villages autour de Gawah Bonga.",
    description:
      "Votre don soutient les enseignants locaux et améliore l'accès à l'éducation pour les enfants et les familles autour de Gawah Bonga.",
    accent: "earth",
    presetsCents: [2000, 5000, 10000, 25000], // À VALIDER
  },
  {
    slug: "ecole",
    title: "Construire et équiper l'école",
    short: "Des salles de classe plus sûres et mieux équipées pour les enfants.",
    description:
      "Votre don finance la construction, la rénovation et l'équipement des salles de classe, pour que les enfants apprennent dans des locaux sûrs.",
    accent: "sun",
    presetsCents: [2000, 5000, 10000, 25000], // À VALIDER
  },
  {
    slug: "filles",
    title: "Éducation des jeunes filles",
    short: "Aider les jeunes filles du village à poursuivre leur scolarité.",
    description:
      "La fondation fait de l'éducation des jeunes filles une priorité. Ce fonds leur est réservé.",
    accent: "rose",
    presetsCents: [2500, 5000, 10000, 20000], // À VALIDER
  },
  {
    slug: "aquaponie",
    title: "Poissons et salades",
    short: "Un circuit d'aquaponie : les poissons nourrissent les salades, les salades filtrent l'eau des poissons.",
    description:
      "Dans le bassin, les déjections des poissons fertilisent les salades, et les racines des salades nettoient l'eau qui retourne aux poissons. Votre don finance les bassins, les alevins et les semences.",
    accent: "lagoon",
    presetsCents: [2000, 5000, 10000, 25000], // À VALIDER
  },
  {
    slug: "general",
    title: "Là où c'est le plus utile",
    short: "La fondation affecte votre don au projet qui en a le plus besoin.",
    description:
      "Vous laissez la fondation décider : arbres, enseignants, école ou cultures, selon les besoins du moment.",
    accent: "sun",
    presetsCents: [2000, 5000, 10000, 25000],
  },
];

export const MIN_AMOUNT_CENTS = 500;
export const MAX_AMOUNT_CENTS = 1_000_000;
export const MAX_TREES = 500;
export const ENGRAVING_MAX = 30;

export function getProject(slug: string | undefined | null): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function formatEuros(cents: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function unitLabel(project: Project, quantity: number): string {
  if (!project.unit) return "";
  return `${quantity} ${quantity > 1 ? project.unit.plural : project.unit.singular}`;
}
