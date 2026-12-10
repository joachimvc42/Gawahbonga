import type { Metadata } from "next";
import { Suspense } from "react";
import { DonationForm } from "@/components/donation-form";
import { getI18n } from "@/i18n/dictionaries";
import { alternates } from "@/i18n/links";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getI18n();
  return {
    title: dict.donate.metaTitle,
    description: dict.donate.metaDescription,
    alternates: alternates(locale, "/donner"),
  };
}

export default async function DonatePage({ searchParams }: PageProps<"/[lang]/donner">) {
  const { dict } = await getI18n();
  return (
    <div className="mx-auto max-w-6xl px-5 pb-10 pt-10 sm:pt-14">
      <h1 className="font-display text-4xl font-semibold text-forest sm:text-5xl">{dict.donate.title}</h1>
      <p className="mt-3 max-w-2xl text-muted">{dict.donate.intro}</p>
      <div className="mt-10">
        <Suspense fallback={<div className="h-[36rem] animate-pulse rounded-3xl bg-sand/60" />}>
          <FormWithParams searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function FormWithParams({ searchParams }: { searchParams: PageProps<"/[lang]/donner">["searchParams"] }) {
  const { locale, dict } = await getI18n();
  const params = await searchParams;
  const projet = typeof params.projet === "string" ? params.projet : undefined;
  return (
    <DonationForm
      key={projet ?? "default"}
      locale={locale}
      t={{ form: dict.form, errors: dict.errors, units: dict.units, projects: dict.projects }}
      initialProject={projet}
      cancelled={params.annule === "1"}
    />
  );
}
