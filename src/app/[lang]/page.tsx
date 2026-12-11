import Link from "next/link";
import { Suspense } from "react";
import { HeroLandscape, ProjectIcon, TreeGlyph } from "@/components/illustrations";
import { FOUNDATION } from "@/lib/foundation";
import { PROJECTS, formatEuros, treeLabel } from "@/lib/projects";
import { getDonationStats, getPublicTrees } from "@/lib/donations";
import { INTL_LOCALE, fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionaries";
import { href } from "@/i18n/links";

export default async function Home() {
  const { locale, dict } = await getI18n();
  const t = dict.home;
  const nf = new Intl.NumberFormat(INTL_LOCALE[locale]);
  const [trees, ...others] = PROJECTS;

  return (
    <>
      {/* Accueil */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-10 md:grid-cols-[1.05fr_1fr] md:pt-16">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-leaf">
            {fmt(t.eyebrow, { name: FOUNDATION.name })}
          </p>
          <h1 className="font-display mt-4 text-4xl font-semibold leading-[1.08] text-forest sm:text-5xl lg:text-6xl">
            {t.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            {fmt(t.intro, {
              since: FOUNDATION.since,
              trees: nf.format(FOUNDATION.treesPlanted),
              students: FOUNDATION.scholarshipStudents,
            })}
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-leaf/10 px-4 py-2 text-sm font-semibold text-leaf">
            <span className="h-2 w-2 rounded-full bg-leaf" aria-hidden="true" />
            {fmt(t.news, { trees: nf.format(FOUNDATION.latestPlanting.trees) })}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={href(locale, "/donner?projet=arbres")}
              className="rounded-full bg-forest px-6 py-3.5 font-semibold text-paper shadow-sm hover:bg-forest-2"
            >
              {t.ctaTree}
            </Link>
            <Link
              href="#projets"
              className="rounded-full border border-forest/25 px-6 py-3.5 font-semibold text-forest hover:bg-sand"
            >
              {t.ctaProjects}
            </Link>
          </div>
        </div>
        <HeroLandscape className="w-full drop-shadow-sm" />
      </section>

      {/* Chiffres */}
      <section className="border-y border-line bg-sand/60">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-5 md:grid-cols-4">
          <Stat value={`${nf.format(FOUNDATION.treesPlanted)}+`} label={fmt(t.stats.trees, { since: FOUNDATION.since })} />
          <Stat value={`${FOUNDATION.hectaresRestored} ha`} label={t.stats.hectares} />
          <Stat value={`${FOUNDATION.scholarshipStudents}+`} label={t.stats.scholarships} />
          <Suspense fallback={<Stat value="…" label={t.stats.funded} />}>
            <LiveTrees labels={t.stats} nf={nf} />
          </Suspense>
        </dl>
      </section>

      {/* Projets */}
      <section id="projets" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-20">
        <h2 className="font-display text-3xl font-semibold text-forest sm:text-4xl">{t.projectsTitle}</h2>
        <p className="mt-3 max-w-2xl text-muted">
          {t.projectsIntro}
        </p>

        <Link
          href={href(locale, `/donner?projet=${trees.slug}`)}
          className="accent-leaf group mt-10 grid grid-cols-1 overflow-hidden rounded-3xl bg-forest text-paper md:grid-cols-[1.2fr_1fr]"
        >
          <div className="p-8 sm:p-10">
            <span className="inline-flex items-center gap-2 rounded-full bg-paper/10 px-3 py-1 text-sm">
              <ProjectIcon slug="arbres" className="h-4 w-4" /> {t.flagship}
            </span>
            <h3 className="font-display mt-5 text-3xl font-semibold">{dict.projects.arbres.title}</h3>
            <p className="mt-3 max-w-md leading-relaxed text-paper/80">{dict.projects.arbres.description}</p>
            <p className="mt-6 inline-flex items-center gap-2 font-semibold text-moss group-hover:underline">
              {fmt(t.treePrice, { price: formatEuros(trees.unit!.priceCents, locale) })}
              <span aria-hidden="true">→</span>
            </p>
          </div>
          <div className="relative flex items-end justify-center gap-1 bg-forest-2 px-6 pt-10">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col items-center" style={{ marginBottom: i % 2 ? 6 : 0 }}>
                <TreeGlyph hue={i} className={i === 2 ? "h-40 w-28" : "h-28 w-20"} />
                {i === 2 ? (
                  <span className="-mt-14 mb-16 rounded bg-sand px-2 py-0.5 text-xs font-semibold text-forest shadow">
                    {t.yourName}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </Link>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((p) => (
            <Link
              key={p.slug}
              href={href(locale, `/donner?projet=${p.slug}`)}
              className={`accent-${p.accent} group flex flex-col rounded-3xl border border-line bg-white p-7 transition hover:-translate-y-0.5 hover:shadow-md`}
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-2xl"
                style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
              >
                <ProjectIcon slug={p.slug} className="h-6 w-6" />
              </span>
              <h3 className="font-display mt-5 text-2xl font-semibold text-forest">
                {dict.projects[p.slug].title}
                {p.isNew ? (
                  <span
                    className="ml-2 inline-block -translate-y-1 rounded-full px-2 py-0.5 align-middle font-sans text-xs font-semibold"
                    style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
                  >
                    {t.isNew}
                  </span>
                ) : null}
              </h3>
              <p className="mt-2 flex-1 leading-relaxed text-muted">{dict.projects[p.slug].short}</p>
              <p className="mt-5 font-semibold group-hover:underline" style={{ color: "var(--accent)" }}>
                {t.donateToProject} <span aria-hidden="true">→</span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Déroulé */}
      <section className="mx-auto max-w-6xl px-5 pt-24">
        <h2 className="font-display text-3xl font-semibold text-forest sm:text-4xl">{t.stepsTitle}</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-4">
          {t.steps.map(([title, text], i) => (
            <li key={title} className="rounded-3xl bg-sand/70 p-6">
              <span className="font-display text-4xl font-semibold text-leaf">{i + 1}</span>
              <p className="mt-3 font-semibold text-forest">{title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Aperçu de la forêt */}
      <section className="mx-auto max-w-6xl px-5 pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold text-forest sm:text-4xl">{t.forestTitle}</h2>
            <p className="mt-3 max-w-xl text-muted">{t.forestIntro}</p>
          </div>
          <Link href={href(locale, "/foret")} className="font-semibold text-leaf hover:underline">
            {t.forestAll} →
          </Link>
        </div>
        <Suspense fallback={<div className="mt-8 h-40 animate-pulse rounded-3xl bg-sand/70" />}>
          <ForestPreview />
        </Suspense>
      </section>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="px-2 py-8 text-center sm:px-6">
      <dt className="sr-only">{label}</dt>
      <dd className="font-display text-4xl font-semibold text-forest sm:text-5xl">{value}</dd>
      <dd className="mt-2 text-sm text-muted">{label}</dd>
    </div>
  );
}

async function LiveTrees({ labels, nf }: { labels: { youth: string; funded: string }; nf: Intl.NumberFormat }) {
  const stats = await getDonationStats();
  // Tant qu'aucun arbre n'est financé ici, on montre un chiffre de la fondation plutôt qu'un « 0 ».
  if (stats.treesFunded === 0) {
    return <Stat value={`${FOUNDATION.youthEducated}+`} label={labels.youth} />;
  }
  return <Stat value={nf.format(stats.treesFunded)} label={labels.funded} />;
}

async function ForestPreview() {
  const { locale, dict } = await getI18n();
  const trees = (await getPublicTrees(12)).filter((t) => t.engraving || t.donorName);
  if (trees.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-12 text-center">
        <TreeGlyph className="h-20 w-14" />
        <p className="mt-4 font-semibold text-forest">{dict.home.forestEmptyTitle}</p>
        <p className="mt-1 text-sm text-muted">{dict.home.forestEmptyText}</p>
        <Link href={href(locale, "/donner?projet=arbres")} className="mt-5 rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-paper">
          {dict.home.forestEmptyCta}
        </Link>
      </div>
    );
  }
  return (
    <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {trees.map((t, i) => (
        <li key={t.id} className="flex flex-col items-center rounded-3xl bg-white p-4 text-center shadow-sm ring-1 ring-line">
          <TreeGlyph hue={i} className="h-16 w-12" />
          <p className="font-display mt-2 break-words text-lg font-semibold leading-tight text-forest">
            {t.engraving ?? t.donorName}
          </p>
          {t.quantity > 1 ? <p className="mt-1 text-xs text-muted">{treeLabel(dict.units, t.quantity)}</p> : null}
        </li>
      ))}
    </ul>
  );
}
