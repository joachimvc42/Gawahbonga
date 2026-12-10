import type { Metadata } from "next";
import { Suspense } from "react";
import { DonationForm } from "@/components/donation-form";

export const metadata: Metadata = {
  title: "Faire un don",
  description: "Adoptez un arbre à 10 € avec votre nom gravé, ou soutenez les enseignants, l'école, les jeunes filles et l'aquaponie à Lombok.",
};

export default function DonatePage({ searchParams }: PageProps<"/donner">) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-10 sm:pt-14">
      <h1 className="font-display text-4xl font-semibold text-forest sm:text-5xl">Faire un don</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Choisissez un projet, puis vous passez au paiement sécurisé. Tout le montant est affecté au projet choisi,
        hors frais de transaction.
      </p>
      <div className="mt-10">
        <Suspense fallback={<div className="h-[36rem] animate-pulse rounded-3xl bg-sand/60" />}>
          <FormWithParams searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function FormWithParams({ searchParams }: { searchParams: PageProps<"/donner">["searchParams"] }) {
  const params = await searchParams;
  const projet = typeof params.projet === "string" ? params.projet : undefined;
  return <DonationForm key={projet ?? "default"} initialProject={projet} cancelled={params.annule === "1"} />;
}
