import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { TreeGlyph } from "@/components/illustrations";
import { readCheckoutSession } from "@/lib/donations";
import { formatEuros, getProject, treeLabel } from "@/lib/projects";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionaries";
import { href } from "@/i18n/links";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getI18n();
  return { title: dict.thanks.metaTitle, robots: { index: false } };
}

export default async function ThanksPage({ searchParams }: PageProps<"/[lang]/merci">) {
  const { dict } = await getI18n();
  return (
    <div className="mx-auto max-w-2xl px-5 pb-10 pt-14 text-center">
      <Suspense fallback={<p className="text-muted">{dict.thanks.checking}</p>}>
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

async function ThanksContent({ searchParams }: { searchParams: PageProps<"/[lang]/merci">["searchParams"] }) {
  const { locale, dict } = await getI18n();
  const t = dict.thanks;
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
          {t.demo}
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

      <h1 className="font-display mt-6 text-4xl font-semibold text-forest sm:text-5xl">{t.title}</h1>

      {summary && project ? (
        <p className="mt-4 text-lg leading-relaxed text-muted">
          {t.yourDonation} <strong className="text-forest">{formatEuros(summary.amountCents, locale)}</strong>{" "}
          {isTree
            ? fmt(t.funds, { trees: treeLabel(dict.units, summary.quantity) })
            : fmt(t.goesTo, { project: dict.projects[project.slug].title })}
          {summary.paid ? "." : t.pending}
        </p>
      ) : (
        <p className="mt-4 text-lg text-muted">{t.fallback}</p>
      )}

      {isTree ? (
        <p className="mt-3 text-muted">
          {summary?.demo ? t.treeDemo : t.treeLive}
        </p>
      ) : null}

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href={href(locale, "/foret")} className="rounded-full bg-forest px-6 py-3 font-semibold text-paper hover:bg-forest-2">
          {t.seeForest}
        </Link>
        <Link href={href(locale, "/")} className="rounded-full border border-forest/25 px-6 py-3 font-semibold text-forest hover:bg-sand">
          {t.home}
        </Link>
      </div>
    </>
  );
}
