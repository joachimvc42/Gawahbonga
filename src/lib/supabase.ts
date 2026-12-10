import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

/**
 * Client Supabase côté serveur (clé service_role).
 * Retourne null si les variables d'environnement manquent : le site
 * fonctionne alors sans base, en mode démo.
 */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}

export type DonationStatus = "pending" | "paid" | "failed" | "refunded";

export type DonationRow = {
  id: string;
  created_at: string;
  project: string;
  quantity: number;
  amount_cents: number;
  currency: string;
  donor_name: string | null;
  donor_email: string | null;
  engraving: string | null;
  message: string | null;
  is_public: boolean;
  status: DonationStatus;
  stripe_session_id: string | null;
  stripe_payment_intent: string | null;
  paid_at: string | null;
  engraved_at: string | null;
  hidden: boolean;
};
