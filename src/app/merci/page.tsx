import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TreeGlyph } from "@/components/illustrations";
import { readCheckoutSession } from "@/lib/donations";
import { formatEuros, getProject, unitLabel } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Merci",
  robots: { index: false },
};

export default function ThanksPage({ searchParams }: PageProps<"/merci">) {
  return (
    <div className="mx-auto max-w-2xl px-5 pb-10 pt-14 text-center">
      <Suspense fallback={<p className="text-muted">Vérification du paiement…</p>}>
        <ThanksContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

type Summary = {
  project: string;
  quantity: number;
  amountCents: number;
  engraving: string | null;
  paid: boolean;
  demo: boolean;
};

async function ThanksContent({ searchParams }: { searchParams: PageProps<"/merci">["searchParams"] }) {
  const params = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

  let summary: Summary | null = null;
  const sessionId = one(params.session_id);
  if (sessionId) {
    const s = await readCheckoutSession(sessionId);
    if (s) summary = { ...s, demo: false };
  } else if (one(params.demo) === "1") {
    summary = {
      project: one(params.projet) ?? "general",
      quantity: Number(one(params.quantite) ?? 1),
      amountCents: Number(one(params.montant) ?? 0),
      engraving: one(params.gravure) ?? null,
      paid: true,
      demo: true,
    };
  }

  const project = getProject(summary?.project);
  const isTree = project?.slug === "arbres";

  return (
    <>
      {summary?.demo ? (
        <p className="mb-6 rounded-2xl bg-sun/15 px-4 py-3 text-sm text-forest">
          Mode démo : Stripe n&apos;est pas encore configuré, aucun paiement n&apos;a eu lieu.
        </p>
      ) : null}

      <div className="flex justify-center">
        <div className="relative">
          <TreeGlyph className="sway h-44 w-32" hue={1} />
          {isTree && summary?.engraving ? (
            <span className="font-display absolute left-1/2 top-[62%] w-max max-w-[11rem] -translate-x-1/2 -translate-y-1/2 rounded bg-[#f4e4c8] px-2 py-1 text-sm font-semibold text-[#5a3d22] shadow ring-1 ring-[#c9a978]">
              {summary.engraving}
            </span>
          ) : null}
        </div>
      </div>

      <h1 className="font-display mt-6 text-4xl font-semibold text-forest sm:text-5xl">Merci.</h1>

      {summary && project ? (
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Votre don de{" "}
          <strong className="text-forest">{formatEuros(summary.amountCents)}</strong>
          {isTree ? <> finance {unitLabel(project, summary.quantity)}</> : <> va au projet « {project.title} »</>}
          {summary.paid ? "." : ", en attente de confirmation par votre banque."}
        </p>
      ) : (
        <p className="mt-4 text-lg text-muted">Votre don a bien été transmis à la Gawah Bonga Foundation.</p>
      )}

      {isTree ? (
        <p className="mt-3 text-muted">
          {summary?.demo
            ? "Une fois les paiements activés, chaque arbre financé apparaîtra dans la forêt des donateurs."
            : "Votre arbre apparaîtra dans la forêt des donateurs dès que le paiement est confirmé."}
        </p>
      ) : null}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/foret" className="rounded-full bg-forest px-6 py-3 font-semibold text-paper hover:bg-forest-2">
          Voir la forêt
        </Link>
        <Link href="/" className="rounded-full border border-forest/25 px-6 py-3 font-semibold text-forest hover:bg-sand">
          Retour à l&apos;accueil
        </Link>
      </div>
    </>
  );
}
