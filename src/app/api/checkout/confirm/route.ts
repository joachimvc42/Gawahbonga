import { NextResponse, type NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";
import { recordCheckoutSession } from "@/lib/donations";
import { FALLBACK_LOCALE, isLocale } from "@/i18n/config";

// Retour du donateur après paiement : on confirme le don tout de suite
// (sans attendre le webhook), puis on affiche la page de remerciement.
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id") ?? "";
  const langParam = request.nextUrl.searchParams.get("lang");
  const lang = isLocale(langParam) ? langParam : FALLBACK_LOCALE;
  const target = new URL(`/${lang}/merci`, request.url);

  const stripe = getStripe();
  if (stripe && sessionId.startsWith("cs_")) {
    try {
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      await recordCheckoutSession(session);
      target.searchParams.set("session_id", sessionId);
    } catch (err) {
      console.error("[confirm]", err);
    }
  }

  return NextResponse.redirect(target, 303);
}
