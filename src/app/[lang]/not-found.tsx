import Link from "next/link";
import { getI18n } from "@/i18n/dictionaries";
import { href } from "@/i18n/links";

export default async function NotFound() {
  const { locale, dict } = await getI18n();
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="font-display text-4xl font-semibold text-forest">{dict.notFound.title}</h1>
      <p className="mt-3 text-muted">{dict.notFound.text}</p>
      <Link href={href(locale, "/")} className="mt-8 inline-block rounded-full bg-forest px-6 py-3 font-semibold text-paper">
        {dict.notFound.home}
      </Link>
    </div>
  );
}
