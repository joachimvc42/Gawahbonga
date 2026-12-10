import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TreeGlyph } from "@/components/illustrations";
import { getDonationStats, getPublicTrees } from "@/lib/donations";

export const metadata: Metadata = {
  title: "La forêt des donateurs",
  description: "Chaque arbre financé sur ce site, avec le nom ou le mot gravé par son donateur.",
};

const nf = new Intl.NumberFormat("fr-FR");
const df = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });

export default function ForestPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-10 sm:pt-14">
      <h1 className="font-display text-4xl font-semibold text-forest sm:text-5xl">La forêt des donateurs</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Chaque arbre financé sur ce site, avec le texte gravé. Les donateurs qui l&apos;ont demandé
        n&apos;apparaissent qu&apos;avec leur gravure, sans leur nom.
      </p>
      <Suspense fallback={<div className="mt-10 h-72 animate-pulse rounded-3xl bg-sand/60" />}>
        <Forest />
      </Suspense>
    </div>
  );
}

async function Forest() {
  const [trees, stats] = await Promise.all([getPublicTrees(), getDonationStats()]);

  if (trees.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-16 text-center">
        <div className="flex items-end gap-1 opacity-60">
          <TreeGlyph className="h-16 w-12" hue={0} />
          <TreeGlyph className="h-24 w-16" hue={2} />
          <TreeGlyph className="h-16 w-12" hue={1} />
        </div>
        <p className="font-display mt-6 text-2xl font-semibold text-forest">La forêt attend son premier arbre.</p>
        <p className="mt-2 text-muted">
          {stats.configured ? "Aucun arbre financé pour l'instant." : "La base de données n'est pas encore branchée."}
        </p>
        <Link href="/donner?projet=arbres" className="mt-6 rounded-full bg-forest px-6 py-3 font-semibold text-paper">
          Planter un arbre · 10 €
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mt-8 text-sm font-semibold text-leaf">
        {nf.format(stats.treesFunded)} arbres financés par {nf.format(trees.length)} dons
      </p>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {trees.map((t, i) => (
          <li
            key={t.id}
            className="flex flex-col items-center rounded-3xl bg-white p-4 text-center shadow-sm ring-1 ring-line"
          >
            <TreeGlyph hue={i} className="h-16 w-12" />
            <p className="font-display mt-2 break-words text-lg font-semibold leading-tight text-forest">
              {t.engraving ?? "Arbre sans gravure"}
            </p>
            {t.donorName ? <p className="mt-1 text-xs text-muted">offert par {t.donorName}</p> : null}
            <p className="mt-1 text-xs text-muted">
              {t.quantity > 1 ? `${t.quantity} arbres · ` : ""}
              {t.paidAt ? df.format(new Date(t.paidAt)) : ""}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
