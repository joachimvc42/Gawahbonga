import Link from "next/link";
import { getI18n } from "@/i18n/dictionaries";
import { href } from "@/i18n/links";
import { Logo } from "./logo";
import { LangSwitch } from "./lang-switch";

export async function SiteHeader() {
  const { locale, dict } = await getI18n();
  const other = locale === "fr" ? "en" : "fr";

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
        <Link href={href(locale, "/")} className="flex shrink-0 items-center gap-2 text-forest" aria-label={dict.nav.home}>
          <Logo className="h-9 w-9" preload />
          <span className="font-display hidden whitespace-nowrap text-lg font-semibold min-[400px]:inline sm:text-xl">
            Gawah Bonga
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium sm:gap-2">
          <Link
            href={href(locale, "/#projets")}
            className="hidden whitespace-nowrap rounded-full px-3 py-2 text-ink/80 hover:bg-sand sm:inline-block"
          >
            {dict.nav.projects}
          </Link>
          <Link href={href(locale, "/foret")} className="whitespace-nowrap rounded-full px-3 py-2 text-ink/80 hover:bg-sand">
            {dict.nav.forest}
          </Link>
          <LangSwitch target={other} label={other.toUpperCase()} title={dict.nav.switchLabel} />
          <Link
            href={href(locale, "/donner")}
            className="whitespace-nowrap rounded-full bg-forest px-4 py-2 text-paper shadow-sm hover:bg-forest-2"
          >
            {dict.nav.donate}
          </Link>
        </nav>
      </div>
    </header>
  );
}
