import { NextResponse, type NextRequest } from "next/server";
import { donationInput, resolveDonation } from "@/lib/validation";
import { getStripe } from "@/lib/stripe";
import { getSupabase } from "@/lib/supabase";
import { treeLabel } from "@/lib/projects";
import { dictionaryFor } from "@/i18n/dict";
import { fmt } from "@/i18n/config";

function siteUrl(request: NextRequest) {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? new URL(request.url).origin;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }

  const parsed = donationInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "invalid" },
      { status: 400 },
    );
  }

  const donation = resolveDonation(parsed.data);
  if ("error" in donation) {
    return NextResponse.json({ error: donation.error }, { status: 400 });
  }

  const base = siteUrl(request);
  const { project, quantity, amountCents, engraving, lang } = donation;
  const dict = dictionaryFor(lang);

  // 1. Enregistrer le don « en attente » (si Supabase est configuré).
  const supabase = getSupabase();
  let donationId: string | null = null;
  if (supabase) {
    const { data, error } = await supabase
      .from("donations")
      .insert({
        project: project.slug,
        quantity,
        amount_cents: amountCents,
        currency: "eur",
        donor_name: donation.donorName,
        engraving,
        message: donation.message,
        is_public: donation.isPublic,
        status: "pending",
      })
      .select("id")
      .single();
    if (error) {
      console.error("[checkout] insert", error.message);
      return NextResponse.json({ error: "save_failed" }, { status: 500 });
    }
    donationId = data.id;
  }

  // 2. Sans Stripe : mode démo, on va directement à la page de remerciement.
  const stripe = getStripe();
  if (!stripe) {
    const params = new URLSearchParams({
      demo: "1",
      projet: project.slug,
      montant: String(amountCents),
      quantite: String(quantity),
      ...(engraving ? { gravure: engraving } : {}),
    });
    return NextResponse.json({ url: `${base}/${lang}/merci?${params}` });
  }

  // 3. Créer la session Stripe Checkout. Le montant est calculé côté serveur.
  const title = dict.projects[project.slug].title;
  const productName = project.unit ? `${title} (${treeLabel(dict.units, quantity)})` : title;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: lang,
      submit_type: "donate",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: amountCents,
            product_data: {
              name: productName,
              ...(engraving ? { description: fmt(dict.stripe.engraving, { text: engraving }) } : {}),
            },
          },
        },
      ],
      client_reference_id: donationId ?? undefined,
      metadata: {
        donation_id: donationId ?? "",
        project: project.slug,
        quantity: String(quantity),
        engraving: engraving ?? "",
        lang,
      },
      success_url: `${base}/api/checkout/confirm?session_id={CHECKOUT_SESSION_ID}&lang=${lang}`,
      cancel_url: `${base}/${lang}/donner?projet=${project.slug}&annule=1`,
    });

    if (supabase && donationId) {
      await supabase
        .from("donations")
        .update({ stripe_session_id: session.id })
        .eq("id", donationId);
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] stripe", err);
    return NextResponse.json({ error: "payment_failed" }, { status: 502 });
  }
}
