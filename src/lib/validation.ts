import { z } from "zod";
import {
  ENGRAVING_MAX,
  MAX_AMOUNT_CENTS,
  MAX_TREES,
  MIN_AMOUNT_CENTS,
  getProject,
  type Project,
} from "./projects";

// Lettres (accents compris), chiffres, espaces et ponctuation simple.
const SAFE_TEXT = /^[\p{L}\p{M}\p{N} '’.,&!?♥+-]*$/u;

const clean = (value: string) => value.replace(/\s+/g, " ").trim();

export const donationInput = z.object({
  project: z.string(),
  quantity: z.coerce
    .number()
    .int()
    .min(1, "Au moins un arbre.")
    .max(MAX_TREES, `${MAX_TREES} arbres au plus par don.`)
    .optional(),
  amountCents: z.coerce
    .number()
    .int()
    .min(MIN_AMOUNT_CENTS, `Montant minimum : ${MIN_AMOUNT_CENTS / 100} €.`)
    .max(MAX_AMOUNT_CENTS, `Montant maximum : ${MAX_AMOUNT_CENTS / 100} €.`)
    .optional(),
  engraving: z
    .string()
    .transform(clean)
    .pipe(
      z
        .string()
        .max(ENGRAVING_MAX, `La gravure fait ${ENGRAVING_MAX} caractères au plus.`)
        .regex(SAFE_TEXT, "La gravure contient des caractères non autorisés."),
    )
    .optional(),
  donorName: z
    .string()
    .transform(clean)
    .pipe(z.string().max(60, "Nom trop long.").regex(SAFE_TEXT, "Le nom contient des caractères non autorisés."))
    .optional(),
  message: z.string().transform(clean).pipe(z.string().max(280, "Message trop long (280 caractères).")).optional(),
  isPublic: z.boolean().default(true),
});

export type DonationInput = z.infer<typeof donationInput>;

export type ResolvedDonation = {
  project: Project;
  quantity: number;
  amountCents: number;
  engraving: string | null;
  donorName: string | null;
  message: string | null;
  isPublic: boolean;
};

/** Calcule le montant côté serveur : le prix envoyé par le navigateur n'est jamais repris tel quel. */
export function resolveDonation(input: DonationInput): ResolvedDonation | { error: string } {
  const project = getProject(input.project);
  if (!project) return { error: "Projet inconnu." };

  let quantity = 1;
  let amountCents: number;
  if (project.unit) {
    quantity = input.quantity ?? 1;
    amountCents = quantity * project.unit.priceCents;
  } else {
    if (!input.amountCents) return { error: "Indiquez un montant." };
    amountCents = input.amountCents;
  }

  return {
    project,
    quantity,
    amountCents,
    engraving: project.engraving && input.engraving ? input.engraving : null,
    donorName: input.donorName || null,
    message: input.message || null,
    isPublic: input.isPublic,
  };
}
