import Link from "next/link";
import { FOUNDATION } from "@/lib/foundation";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-forest text-paper/85">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5 text-paper">
            <Logo className="h-9 w-9" />
            <span className="font-display text-2xl font-semibold">Gawahbonga</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            <em>Gawah</em> veut dire forêt. Bonga est le village de {FOUNDATION.island} où la
            fondation plante, enseigne et cultive.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-paper">Donner</p>
          <ul className="mt-3 space-y-2">
            <li><Link className="hover:text-paper" href="/donner?projet=arbres">Planter un arbre</Link></li>
            <li><Link className="hover:text-paper" href="/donner?projet=ecole">Soutenir l&apos;école</Link></li>
            <li><Link className="hover:text-paper" href="/donner?projet=filles">Éducation des jeunes filles</Link></li>
            <li><Link className="hover:text-paper" href="/donner?projet=aquaponie">Poissons et salades</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-paper">Fondation</p>
          <ul className="mt-3 space-y-2">
            <li>{FOUNDATION.village}, {FOUNDATION.island}, {FOUNDATION.country}</li>
            <li><Link className="hover:text-paper" href="/foret">La forêt des donateurs</Link></li>
            {FOUNDATION.contactEmail ? (
              <li>
                <a className="hover:text-paper" href={`mailto:${FOUNDATION.contactEmail}`}>
                  {FOUNDATION.contactEmail}
                </a>
              </li>
            ) : null}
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
