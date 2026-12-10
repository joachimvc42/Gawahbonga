import Link from "next/link";
import { FOUNDATION } from "@/lib/foundation";
import { PROJECTS } from "@/lib/projects";
import { fmt } from "@/i18n/config";
import { getI18n } from "@/i18n/dictionaries";
import { href } from "@/i18n/links";
import { Logo } from "./logo";

export async function SiteFooter() {
  const { locale, dict } = await getI18n();

  return (
    <footer className="mt-24 bg-forest text-paper/85">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3 text-paper">
            <Logo className="h-11 w-11" />
            <span className="font-display text-2xl font-semibold">{FOUNDATION.name}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            {fmt(dict.footer.about, { since: FOUNDATION.since, founder: FOUNDATION.founder })}
          </p>
          <p className="mt-4 text-sm">{FOUNDATION.address}</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-paper">{dict.footer.donate}</p>
          <ul className="mt-3 space-y-2">
            {PROJECTS.filter((p) => p.slug !== "general").map((p) => (
              <li key={p.slug}>
                <Link className="hover:text-paper" href={href(locale, `/donner?projet=${p.slug}`)}>
                  {dict.projects[p.slug].title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-paper">{dict.footer.foundation}</p>
          <ul className="mt-3 space-y-2">
            <li><a className="hover:text-paper" href={FOUNDATION.website}>gawahbongafoundation.org</a></li>
            <li><a className="hover:text-paper" href={`mailto:${FOUNDATION.contactEmail}`}>{FOUNDATION.contactEmail}</a></li>
            <li><a className="hover:text-paper" href={FOUNDATION.instagram}>Instagram</a></li>
            <li><a className="hover:text-paper" href={FOUNDATION.facebook}>Facebook</a></li>
            <li><a className="hover:text-paper" href={FOUNDATION.tiktok}>TikTok</a></li>
            <li><Link className="hover:text-paper" href={href(locale, "/foret")}>{dict.footer.forest}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/15">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-paper/60">{dict.footer.secure}</p>
      </div>
    </footer>
  );
}
