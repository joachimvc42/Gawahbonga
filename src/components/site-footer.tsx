import Link from "next/link";
import { FOUNDATION } from "@/lib/foundation";
import { PROJECTS } from "@/lib/projects";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-forest text-paper/85">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3 text-paper">
            <Logo className="h-11 w-11" />
            <span className="font-display text-2xl font-semibold">{FOUNDATION.name}</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            <em>Gawah</em> veut dire forêt : celle du {FOUNDATION.mountain}, que les habitants de{" "}
            {FOUNDATION.hamlet} reboisent depuis {FOUNDATION.since}. Fondation créée par {FOUNDATION.founder}.
          </p>
          <p className="mt-4 text-sm">{FOUNDATION.address}</p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-paper">Donner</p>
          <ul className="mt-3 space-y-2">
            {PROJECTS.filter((p) => p.slug !== "general").map((p) => (
              <li key={p.slug}>
                <Link className="hover:text-paper" href={`/donner?projet=${p.slug}`}>
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-paper">La fondation</p>
          <ul className="mt-3 space-y-2">
            <li><a className="hover:text-paper" href={FOUNDATION.website}>gawahbongafoundation.org</a></li>
            <li><a className="hover:text-paper" href={`mailto:${FOUNDATION.contactEmail}`}>{FOUNDATION.contactEmail}</a></li>
            <li><a className="hover:text-paper" href={FOUNDATION.instagram}>Instagram</a></li>
            <li><a className="hover:text-paper" href={FOUNDATION.facebook}>Facebook</a></li>
            <li><a className="hover:text-paper" href={FOUNDATION.tiktok}>TikTok</a></li>
            <li><Link className="hover:text-paper" href="/foret">La forêt des donateurs</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/15">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-paper/60">
          Paiements sécurisés par Stripe. Le site n&apos;enregistre aucune donnée bancaire.
        </p>
      </div>
    </footer>
  );
}
