import "server-only";
import Stripe from "stripe";

let client: Stripe | null | undefined;

/** Client Stripe, ou null si STRIPE_SECRET_KEY est absente (mode démo). */
export function getStripe(): Stripe | null {
  if (client !== undefined) return client;
  const key = process.env.STRIPE_SECRET_KEY;
  client = key ? new Stripe(key) : null;
  return client;
}
