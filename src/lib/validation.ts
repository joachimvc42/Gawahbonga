import { z } from "zod";
import { LOCALES, type Locale } from "@/i18n/config";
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
    .min(1, "quantity_min")
    .max(MAX_TREES, "quantity_max")
    .optional(),
  amountCents: z.coerce
    .number()
    .int()
    .min(MIN_AMOUNT_CENTS, "amount_min")
    .max(MAX_AMOUNT_CENTS, "amount_max")
    .optional(),
  engraving: z
    .string()
    .transform(clean)
    .pipe(
      z
        .string()
        .max(ENGRAVING_MAX, "engraving_long")
        .regex(SAFE_TEXT, "engraving_chars"),
    )
    .optional(),
  donorName: z
    .string()
    .transform(clean)
    .pipe(z.string().max(60, "name_long").regex(SAFE_TEXT, "name_chars"))
    .optional(),
  message: z.string().transform(clean).pipe(z.string().max(280, "message_long")).optional(),
  isPublic: z.boolean().default(true),
  lang: z.enum(LOCALES).default("fr"),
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
  lang: Locale;
};

/** Calcule le montant côté serveur : le prix envoyé par le navigateur n'est jamais repris tel quel. */
export type ErrorCode =
  | "invalid"
  | "unknown_project"
  | "amount_missing"
  | "amount_min"
  | "amount_max"
  | "quantity_min"
  | "quantity_max"
  | "engraving_long"
  | "engraving_chars"
  | "name_long"
  | "name_chars"
  | "message_long"
  | "save_failed"
  | "payment_failed";

export function resolveDonation(input: DonationInput): ResolvedDonation | { error: ErrorCode } {
  const project = getProject(input.project);
  if (!project) return { error: "unknown_project" };

  let quantity = 1;
  let amountCents: number;
  if (project.unit) {
    quantity = input.quantity ?? 1;
    amountCents = quantity * project.unit.priceCents;
  } else {
    if (!input.amountCents) return { error: "amount_missing" };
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
    lang: input.lang,
  };
}
