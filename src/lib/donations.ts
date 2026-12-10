import "server-only";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import type Stripe from "stripe";
import { getSupabase } from "./supabase";
import { getStripe } from "./stripe";
import { PROJECTS, type ProjectSlug } from "./projects";

export const DONATIONS_TAG = "donations";

export type DonationStats = {
  configured: boolean;
  donors: number;
  totalCents: number;
  treesFunded: number;
  byProject: Record<ProjectSlug, { count: number; totalCents: number }>;
};

function emptyByProject() {
  return Object.fromEntries(
    PROJECTS.map((p) => [p.slug, { count: 0, totalCents: 0 }]),
  ) as DonationStats["byProject"];
}

/** Totaux des dons payés, mis en cache et invalidés à chaque paiement confirmé. */
export async function getDonationStats(): Promise<DonationStats> {
  "use cache";
  cacheLife("hours");
  cacheTag(DONATIONS_TAG);

  const stats: DonationStats = {
    configured: false,
    donors: 0,
    totalCents: 0,
    treesFunded: 0,
    byProject: emptyByProject(),
  };

  const supabase = getSupabase();
  if (!supabase) return stats;
  stats.configured = true;

  const { data, error } = await supabase
    .from("donations")
    .select("project, quantity, amount_cents")
    .eq("status", "paid");
  if (error) {
    console.error("[stats]", error.message);
    return stats;
  }

  for (const row of data ?? []) {
    stats.donors += 1;
    stats.totalCents += row.amount_cents;
    const bucket = stats.byProject[row.project as ProjectSlug];
    if (bucket) {
      bucket.count += 1;
      bucket.totalCents += row.amount_cents;
    }
    if (row.project === "arbres") stats.treesFunded += row.quantity;
  }
  return stats;
}

export type PublicTree = {
  id: string;
  engraving: string | null;
  donorName: string | null;
  quantity: number;
  paidAt: string;
};

/** Arbres gravés affichés dans la forêt des donateurs. */
export async function getPublicTrees(limit = 300): Promise<PublicTree[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(DONATIONS_TAG);

  const supabase = getSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("donations")
    .select("id, engraving, donor_name, quantity, paid_at, is_public")
    .eq("status", "paid")
    .eq("project", "arbres")
    .eq("hidden", false)
    .order("paid_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("[trees]", error.message);
    return [];
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    engraving: row.engraving,
    donorName: row.is_public ? row.donor_name : null,
    quantity: row.quantity,
    paidAt: row.paid_at,
  }));
}

export type ConfirmedDonation = {
  project: string;
  quantity: number;
  amountCents: number;
  engraving: string | null;
  paid: boolean;
};

/**
 * Marque un don comme payé à partir d'une session Stripe Checkout.
 * Appelé par le webhook et par /api/checkout/confirm (retour du donateur).
 * L'opération est idempotente : le premier des deux fait le travail.
 * À n'appeler que depuis un Route Handler ou une Server Action.
 */
export async function recordCheckoutSession(session: Stripe.Checkout.Session) {
  const donationId = session.metadata?.donation_id ?? session.client_reference_id;
  const supabase = getSupabase();
  if (!supabase || !donationId || session.payment_status !== "paid") return;

  const paymentIntent =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : (session.payment_intent?.id ?? null);

  const { data: updated, error } = await supabase
    .from("donations")
    .update({
      status: "paid",
      paid_at: new Date().toISOString(),
      donor_email: session.customer_details?.email ?? null,
      stripe_payment_intent: paymentIntent,
      ...(session.amount_total ? { amount_cents: session.amount_total } : {}),
    })
    .eq("id", donationId)
    .neq("status", "paid")
    .select("id");
  if (error) console.error("[confirm]", error.message);
  if (updated && updated.length > 0) revalidateTag(DONATIONS_TAG, "max");
}

/** Lecture seule d'une session Checkout, pour la page de remerciement. */
export async function readCheckoutSession(
  sessionId: string,
): Promise<ConfirmedDonation | null> {
  const stripe = getStripe();
  if (!stripe || !sessionId.startsWith("cs_")) return null;
  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return {
      project: session.metadata?.project ?? "general",
      quantity: Number(session.metadata?.quantity ?? 1),
      amountCents: session.amount_total ?? 0,
      engraving: session.metadata?.engraving || null,
      paid: session.payment_status === "paid",
    };
  } catch (err) {
    console.error("[read-session]", err);
    return null;
  }
}

/** Paiement échoué ou session expirée : ne touche jamais un don déjà payé. */
export async function markDonationFailed(donationId: string) {
  const supabase = getSupabase();
  if (!supabase) return;
  const { error } = await supabase
    .from("donations")
    .update({ status: "failed" })
    .eq("id", donationId)
    .eq("status", "pending");
  if (error) console.error("[failed]", error.message);
}

/** Remboursement intégral : le don sort des totaux et de la forêt. */
export async function markDonationRefunded(paymentIntentId: string) {
  const supabase = getSupabase();
  if (!supabase) return;
  const { error } = await supabase
    .from("donations")
    .update({ status: "refunded" })
    .eq("stripe_payment_intent", paymentIntentId);
  if (error) console.error("[refund]", error.message);
  else revalidateTag(DONATIONS_TAG, "max");
}
