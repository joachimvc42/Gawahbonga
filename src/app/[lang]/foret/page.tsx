import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TreeGlyph } from "@/components/illustrations";
import { getDonationStats, getPublicTrees } from "@/lib/donations";
import { treeLabel } from "@/lib/projects";
import { INTL_LOCALE, fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionaries";
import { alternates, href } from "@/i18n/links";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getI18n();
  return {
    title: dict.forest.metaTitle,
    description: dict.forest.metaDescription,
    alternates: alternates(locale, "/foret"),
  };
}

export default async function ForestPage() {
  const { dict } = await getI18n();
  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-10 sm:pt-14">
      <h1 className="font-display text-4xl font-semibold text-forest sm:text-5xl">{dict.forest.title}</h1>
      <p className="mt-3 max-w-2xl text-muted">{dict.forest.intro}</p>
      <Suspense fallback={<div className="mt-10 h-72 animate-pulse rounded-3xl bg-sand/60" />}>
        <Forest />
      </Suspense>
    </div>
  );
}

async function Forest() {
  const { locale, dict } = await getI18n();
  const t = dict.forest;
  const nf = new Intl.NumberFormat(INTL_LOCALE[locale]);
  const df = new Intl.DateTimeFormat(INTL_LOCALE[locale], { month: "long", year: "numeric" });
  const [trees, stats] = await Promise.all([getPublicTrees(), getDonationStats()]);

  if (trees.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-16 text-center">
        <div className="flex items-end gap-1 opacity-60">
          <TreeGlyph className="h-16 w-12" hue={0} />
          <TreeGlyph className="h-24 w-16" hue={2} />
          <TreeGlyph className="h-16 w-12" hue={1} />
        </div>
        <p className="font-display mt-6 text-2xl font-semibold text-forest">{t.emptyTitle}</p>
        <p className="mt-2 text-muted">
          {stats.configured ? t.emptyNone : t.emptyNoDb}
        </p>
        <Link href={href(locale, "/donner?projet=arbres")} className="mt-6 rounded-full bg-forest px-6 py-3 font-semibold text-paper">
          {t.cta}
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mt-8 text-sm font-semibold text-leaf">
        {fmt(t.summary, { trees: nf.format(stats.treesFunded), donations: nf.format(trees.length) })}
      </p>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {trees.map((tree, i) => (
          <li
            key={tree.id}
            className="flex flex-col items-center rounded-3xl bg-white p-4 text-center shadow-sm ring-1 ring-line"
          >
            <TreeGlyph hue={i} className="h-16 w-12" />
            <p className="font-display mt-2 break-words text-lg font-semibold leading-tight text-forest">
              {tree.engraving ?? t.noEngraving}
            </p>
            {tree.donorName ? <p className="mt-1 text-xs text-muted">{fmt(t.offeredBy, { name: tree.donorName })}</p> : null}
            <p className="mt-1 text-xs text-muted">
              {tree.quantity > 1 ? `${treeLabel(dict.units, tree.quantity)} · ` : ""}
              {tree.paidAt ? df.format(new Date(tree.paidAt)) : ""}
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
